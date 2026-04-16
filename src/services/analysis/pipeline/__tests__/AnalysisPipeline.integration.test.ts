import { cacheService } from '../../../cache/CacheService';
import type { StoryAnalysisResult } from '../../../types/analysis';
import { webSocketService } from '../../../websocket/WebSocketService';
import { dramaticaModel } from '../../ml/DramaticaModel';
import { mlAnalysisService } from '../../ml/MLAnalysisService';
import type { ProcessedText } from '../../text/DramaticaProcessor';
import AnalysisPipeline from '../AnalysisPipeline';

jest.mock('../../ml/DramaticaModel');
jest.mock('../../ml/MLAnalysisService');
jest.mock('../../../cache/CacheService');
jest.mock('../../../websocket/WebSocketService');

describe('AnalysisPipeline Integration Tests', () => {
  let pipeline: AnalysisPipeline;
  let mockProcessedText: ProcessedText;

  beforeEach(() => {
    pipeline = new AnalysisPipeline({
      validateBeforeAnalysis: true,
      enrichGraphs: true,
      trackCharacterArcs: true,
      analyzeThemeProgression: true,
      generateRecommendations: true,
    });

    mockProcessedText = {
      elements: {
        characters: [
          { text: 'Hero', context: 'The main protagonist' },
          { text: 'Villain', context: 'The antagonist' },
        ],
        themes: [
          { text: 'Redemption', context: 'Theme of redemption' },
          { text: 'Justice', context: 'Theme of justice' },
        ],
        plotDynamics: [
          { text: 'Confrontation', context: 'Major conflict' },
          { text: 'Resolution', context: 'Final resolution' },
        ],
        storymind: [],
      },
      temporalFlow: {
        stages: [
          { text: 'Beginning', type: 'setup' },
          { text: 'Middle', type: 'development' },
          { text: 'End', type: 'resolution' },
        ],
      },
      metrics: {
        coherence: 0.8,
        tension: 0.7,
        pacing: 0.6,
      },
    } as ProcessedText;

    // Reset all mocks
    jest.clearAllMocks();
  });

  describe('End-to-End Analysis Flow', () => {
    it('should process text through entire pipeline successfully', async () => {
      const mockMLResult = {
        characters: [{ name: 'Hero', type: 'protagonist', confidence: 0.9 }],
        themes: [{ name: 'Redemption', strength: 0.8 }],
        metrics: {
          characterComplexity: 0.8,
          thematicDepth: 0.7,
          narrativeCoherence: 0.9,
        },
      };

      (mlAnalysisService.analyze as jest.Mock).mockResolvedValue(mockMLResult);
      (dramaticaModel.analyze as jest.Mock).mockResolvedValue({
        predictions: [{ label: 'Hero', confidence: 0.9 }],
      });

      const result = await pipeline.analyzeStory(mockProcessedText);

      expect(result).toBeDefined();
      expect(result.characters).toBeDefined();
      expect(result.themes).toBeDefined();
      expect(result.metrics).toBeDefined();

      // Verify all components were called
      expect(mlAnalysisService.analyze).toHaveBeenCalled();
      expect(dramaticaModel.analyze).toHaveBeenCalled();
    });

    it('should handle validation and enrichment correctly', async () => {
      const validationSpy = jest.spyOn(pipeline as any, 'validateStory');
      const enrichmentSpy = jest.spyOn(pipeline as any, 'enrichAnalysis');

      await pipeline.analyzeStory(mockProcessedText);

      expect(validationSpy).toHaveBeenCalled();
      expect(enrichmentSpy).toHaveBeenCalled();
    });

    it('should track progress through pipeline stages', async () => {
      const progressCallback = jest.fn();
      pipeline.on('progress', progressCallback);

      await pipeline.analyzeStory(mockProcessedText);

      expect(progressCallback).toHaveBeenCalledTimes(expect.any(Number));
      expect(progressCallback).toHaveBeenCalledWith(
        expect.objectContaining({
          stage: expect.any(String),
          progress: expect.any(Number),
        })
      );
    });
  });

  describe('Caching and Performance', () => {
    it('should use cache when available', async () => {
      const mockCachedResult: StoryAnalysisResult = {
        characters: [],
        themes: [],
        metrics: {
          readability: 0.8,
          complexity: 0.7,
          coherence: 0.9,
          engagement: 0.8,
        },
      };

      (cacheService.get as jest.Mock).mockReturnValue(mockCachedResult);

      const result = await pipeline.analyzeStory(mockProcessedText);

      expect(result).toEqual(mockCachedResult);
      expect(mlAnalysisService.analyze).not.toHaveBeenCalled();
    });

    it('should handle cache misses gracefully', async () => {
      (cacheService.get as jest.Mock).mockReturnValue(null);

      const result = await pipeline.analyzeStory(mockProcessedText);

      expect(result).toBeDefined();
      expect(mlAnalysisService.analyze).toHaveBeenCalled();
      expect(cacheService.set).toHaveBeenCalled();
    });
  });

  describe('Error Handling and Recovery', () => {
    it('should handle ML service failures', async () => {
      (mlAnalysisService.analyze as jest.Mock).mockRejectedValue(new Error('ML service failed'));

      await expect(pipeline.analyzeStory(mockProcessedText)).rejects.toThrow('ML service failed');
    });

    it('should handle validation failures', async () => {
      jest
        .spyOn(pipeline as any, 'validateStory')
        .mockRejectedValue(new Error('Validation failed'));

      await expect(pipeline.analyzeStory(mockProcessedText)).rejects.toThrow('Validation failed');
    });

    it('should cleanup resources on failure', async () => {
      const cleanupSpy = jest.spyOn(pipeline as any, 'cleanup');
      (mlAnalysisService.analyze as jest.Mock).mockRejectedValue(new Error('Analysis failed'));

      try {
        await pipeline.analyzeStory(mockProcessedText);
      } catch (e) {
        expect(cleanupSpy).toHaveBeenCalled();
      }
    });
  });

  describe('Collaboration and Real-time Updates', () => {
    it('should notify collaborators of analysis progress', async () => {
      await pipeline.analyzeStory(mockProcessedText);

      expect(webSocketService.emit).toHaveBeenCalledWith('analysis:progress', expect.any(Object));
    });

    it('should handle disconnected collaborators gracefully', async () => {
      (webSocketService.isConnected as jest.Mock).mockReturnValue(false);

      const result = await pipeline.analyzeStory(mockProcessedText);

      expect(result).toBeDefined();
      expect(webSocketService.emit).not.toHaveBeenCalled();
    });
  });

  describe('Resource Management', () => {
    it('should release resources after analysis', async () => {
      const result = await pipeline.analyzeStory(mockProcessedText);

      expect(result).toBeDefined();
      expect(dramaticaModel.dispose).toHaveBeenCalled();
    });

    it('should handle concurrent analyses correctly', async () => {
      const analyses = [
        pipeline.analyzeStory(mockProcessedText),
        pipeline.analyzeStory(mockProcessedText),
        pipeline.analyzeStory(mockProcessedText),
      ];

      const results = await Promise.all(analyses);

      expect(results).toHaveLength(3);
      results.forEach(result => {
        expect(result).toBeDefined();
      });
    });
  });
});
