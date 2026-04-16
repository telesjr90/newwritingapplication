"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AnalysisFlow } from '../../services/analysis/AnalysisFlow';
import { monitoring } from '../../services/monitoring';
import { db } from '../../database';

vi.mock('../../services/monitoring');
vi.mock('../../database');

describe('Analysis Flow Integration', () => {
    let analysisFlow;
    const mockData = {
        text: 'Sample text for analysis',
        options: {
            depth: 'detailed',
            aspects: ['sentiment', 'topics', 'entities']
        }
    };

    beforeEach(() => {
        vi.clearAllMocks();
        analysisFlow = new AnalysisFlow();
    });

    it('executes complete analysis flow', async () => {
        const result = await analysisFlow.execute(mockData);

        expect(result).toEqual(expect.objectContaining({
            sentiment: expect.any(Object),
            topics: expect.arrayContaining([expect.any(String)]),
            entities: expect.arrayContaining([expect.any(Object)])
        }));
        expect(monitoring.logEvent).toHaveBeenCalledWith('analysis_completed', expect.any(Object));
    });

    it('handles analysis with progress tracking', async () => {
        const mockOnProgress = vi.fn();
        const mockOnComplete = vi.fn();

        await analysisFlow.execute(mockData, {
            onProgress: mockOnProgress,
            onComplete: mockOnComplete
        });

        expect(mockOnProgress).toHaveBeenCalledWith(expect.objectContaining({
            stage: expect.any(String),
            progress: expect.any(Number)
        }));
        expect(mockOnComplete).toHaveBeenCalledWith(expect.any(Object));
    });

    it('processes analysis stages in order', async () => {
        const stages = [];
        const mockOnProgress = ({ stage }) => stages.push(stage);

        await analysisFlow.execute(mockData, { onProgress: mockOnProgress });

        expect(stages).toEqual([
            'preprocessing',
            'sentiment_analysis',
            'topic_extraction',
            'entity_recognition'
        ]);
    });

    it('handles analysis errors gracefully', async () => {
        const invalidData = {
            text: null,
            options: {}
        };

        await expect(analysisFlow.execute(invalidData))
            .rejects.toThrow('Invalid input data');
        expect(monitoring.logEvent).toHaveBeenCalledWith('analysis_error', expect.any(Object));
    });

    it('saves analysis results to database', async () => {
        const result = await analysisFlow.execute(mockData);

        expect(db.analysisResults.insertOne).toHaveBeenCalledWith(expect.objectContaining({
            input: mockData,
            results: result,
            timestamp: expect.any(Date)
        }));
    });

    it('supports cancellation of analysis flow', async () => {
        const controller = new AbortController();
        const analysisPromise = analysisFlow.execute(mockData, {
            signal: controller.signal
        });

        controller.abort();

        await expect(analysisPromise).rejects.toThrow('Analysis cancelled');
        expect(monitoring.logEvent).toHaveBeenCalledWith('analysis_cancelled', expect.any(Object));
    });

    it('respects analysis depth settings', async () => {
        const quickAnalysis = await analysisFlow.execute({
            ...mockData,
            options: { ...mockData.options, depth: 'quick' }
        });

        const detailedAnalysis = await analysisFlow.execute(mockData);

        expect(quickAnalysis.processingTime).toBeLessThan(detailedAnalysis.processingTime);
    });

    it('handles concurrent analysis requests', async () => {
        const requests = Array(3).fill(mockData).map(data => 
            analysisFlow.execute(data)
        );

        const results = await Promise.all(requests);

        results.forEach(result => {
            expect(result).toEqual(expect.objectContaining({
                sentiment: expect.any(Object),
                topics: expect.any(Array),
                entities: expect.any(Array)
            }));
        });
    });

    it('maintains analysis history', async () => {
        await analysisFlow.execute(mockData);
        const history = await analysisFlow.getAnalysisHistory();

        expect(history).toEqual(expect.arrayContaining([
            expect.objectContaining({
                input: mockData,
                timestamp: expect.any(Date),
                status: 'completed'
            })
        ]));
    });
});
