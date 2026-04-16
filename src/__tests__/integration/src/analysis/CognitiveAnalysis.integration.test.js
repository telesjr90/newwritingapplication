"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, vi } from 'vitest';
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const AnalysisContext_1 = require("../../../contexts/AnalysisContext");
const CognitiveAnalysisView_1 = require("../../../components/analysis/CognitiveAnalysisView");
const analysisService_1 = require("../../../services/analysisService");

// Mock the analysis service
vi.mock('../../../services/analysisService');

describe('Cognitive Analysis Integration', () => {
    const mockAnalysis = {
        patterns: [
            { id: '1', name: 'Pattern 1', strength: 0.8 }
        ],
        biases: [
            { id: '1', name: 'Bias 1', impact: 0.6 }
        ],
        heuristics: [
            { id: '1', name: 'Heuristic 1', confidence: 0.7 }
        ],
        metadata: {
            confidence: 0.85,
            analysisTime: 1.2
        }
    };

    beforeEach(() => {
        analysisService_1.analysisService.analyzeCognitive.mockResolvedValue(mockAnalysis);
    });

    it('performs full cognitive analysis workflow', async () => {
        (0, react_2.render)(<AnalysisContext_1.AnalysisProvider>
            <CognitiveAnalysisView_1.CognitiveAnalysisView />
        </AnalysisContext_1.AnalysisProvider>);

        // Initial loading state
        expect(react_2.screen.getByText(/loading/i)).toBeInTheDocument();

        // Wait for analysis to complete
        await (0, react_2.waitFor)(() => {
            expect(react_2.screen.getByText('Pattern 1')).toBeInTheDocument();
        });

        // Verify all components are rendered with data
        expect(react_2.screen.getByTestId('pattern-chart')).toBeInTheDocument();
        expect(react_2.screen.getByTestId('bias-gauge')).toBeInTheDocument();
        expect(react_2.screen.getByTestId('heuristics-chart')).toBeInTheDocument();

        // Test interactions
        react_2.fireEvent.click(react_2.screen.getByText('Pattern 1'));
        await (0, react_2.waitFor)(() => {
            expect(react_2.screen.getByText(/strength: 0.8/i)).toBeInTheDocument();
        });
    });

    it('handles analysis errors gracefully', async () => {
        const error = new Error('Analysis failed');
        analysisService_1.analysisService.analyzeCognitive.mockRejectedValue(error);

        (0, react_2.render)(<AnalysisContext_1.AnalysisProvider>
            <CognitiveAnalysisView_1.CognitiveAnalysisView />
        </AnalysisContext_1.AnalysisProvider>);

        await (0, react_2.waitFor)(() => {
            expect(react_2.screen.getByText(/error/i)).toBeInTheDocument();
        });
    });
});
