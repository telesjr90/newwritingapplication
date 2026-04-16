import { graphEnricher } from '../../graph/GraphEnricher';
import type { ProcessedText } from '../../text/DramaticaProcessor';
import { validationService } from '../../validation/ValidationService';
import type { AnalyzerComponent } from '../AnalysisPipeline';
import AnalysisPipeline from '../AnalysisPipeline';

// Mock dependencies
jest.mock('../../validation/ValidationService');
jest.mock('../../graph/GraphEnricher');

describe('AnalysisPipeline', () => {
  let pipeline: AnalysisPipeline;
  let mockProcessedText: ProcessedText;

  beforeEach(() => {
    jest.clearAllMocks();
    pipeline = new AnalysisPipeline();

    mockProcessedText = {
      elements: {
        characters: [
          {
            text: 'Hero',
            start: 0,
            end: 4,
            type: 'CHARACTER',
            context: 'The Hero faces a challenge',
            confidence: 1.0,
          },
        ],
        themes: [
          {
            text: 'Redemption',
            start: 10,
            end: 20,
            type: 'THEME',
            context: 'Theme of redemption emerges',
            confidence: 0.8,
          },
        ],
        storymind: [],
        plotDynamics: [],
      },
      temporalFlow: {
        stages: [],
        progression: [],
      },
      metrics: {
        coherence: 0.8,
        tension: 0.7,
        pacing: 0.6,
      },
    };

    // Mock validation service
    (validationService.validateStoryStructure as jest.Mock).mockResolvedValue({
      isValid: true,
      missingComponents: [],
      invalidRelationships: [],
      warnings: [],
      details: {},
    });

    // Mock graph enricher
    (graphEnricher.enrichGraph as jest.Mock).mockImplementation(data => data);
  });

  describe('initialization', () => {
    it('should initialize with default config', () => {
      expect(pipeline['config'].validateBeforeAnalysis).toBe(true);
      expect(pipeline['config'].enrichGraphs).toBe(true);
      expect(pipeline['config'].trackCharacterArcs).toBe(true);
      expect(pipeline['config'].analyzeThemeProgression).toBe(true);
      expect(pipeline['config'].generateRecommendations).toBe(true);
    });

    it('should initialize with custom config', () => {
      pipeline = new AnalysisPipeline({
        validateBeforeAnalysis: false,
        enrichGraphs: false,
      });

      expect(pipeline['config'].validateBeforeAnalysis).toBe(false);
      expect(pipeline['config'].enrichGraphs).toBe(false);
    });

    it('should initialize all required analyzers', () => {
      expect(pipeline['analyzers'].has('character')).toBe(true);
      expect(pipeline['analyzers'].has('theme')).toBe(true);
      expect(pipeline['analyzers'].has('plot')).toBe(true);
      expect(pipeline['analyzers'].has('relationships')).toBe(true);
      expect(pipeline['analyzers'].has('metrics')).toBe(true);
    });
  });

  describe('story analysis', () => {
    it('should analyze story successfully', async () => {
      const result = await pipeline.analyzeStory(mockProcessedText);

      expect(result).toBeDefined();
      expect(result.metadata).toBeDefined();
      expect(result.characters).toBeDefined();
      expect(result.themes).toBeDefined();
    });

    it('should validate story before analysis when configured', async () => {
      await pipeline.analyzeStory(mockProcessedText);

      expect(validationService.validateStoryStructure).toHaveBeenCalled();
    });

    it('should skip validation when configured', async () => {
      pipeline = new AnalysisPipeline({ validateBeforeAnalysis: false });
      await pipeline.analyzeStory(mockProcessedText);

      expect(validationService.validateStoryStructure).not.toHaveBeenCalled();
    });

    it('should enrich graphs when configured', async () => {
      await pipeline.analyzeStory(mockProcessedText);

      expect(graphEnricher.enrichGraph).toHaveBeenCalled();
    });

    it('should skip graph enrichment when configured', async () => {
      pipeline = new AnalysisPipeline({ enrichGraphs: false });
      await pipeline.analyzeStory(mockProcessedText);

      expect(graphEnricher.enrichGraph).not.toHaveBeenCalled();
    });

    it('should generate recommendations when configured', async () => {
      const result = await pipeline.analyzeStory(mockProcessedText);

      expect(result.recommendations).toBeDefined();
    });

    it('should handle validation errors', async () => {
      (validationService.validateStoryStructure as jest.Mock).mockResolvedValue({
        isValid: false,
        missingComponents: ['throughlines.Overall Story'],
        invalidRelationships: [],
        warnings: [],
        details: {},
      });

      await expect(pipeline.analyzeStory(mockProcessedText)).rejects.toThrow(
        'Story validation failed'
      );
    });
  });

  describe('analyzer management', () => {
    it('should add custom analyzer', () => {
      const customAnalyzer: AnalyzerComponent = {
        id: 'custom',
        name: 'Custom Analyzer',
        analyze: async () => ({}),
        weight: 0.1,
      };

      pipeline.addAnalyzer(customAnalyzer);
      expect(pipeline.getAnalyzer('custom')).toBeDefined();
    });

    it('should remove analyzer', () => {
      pipeline.removeAnalyzer('theme');
      expect(pipeline.getAnalyzer('theme')).toBeUndefined();
    });

    it('should respect analyzer dependencies', async () => {
      const analysisOrder: string[] = [];
      const mockAnalyze = jest.fn().mockImplementation(async () => {
        analysisOrder.push('character');
        return {};
      });
      const mockThemeAnalyze = jest.fn().mockImplementation(async () => {
        analysisOrder.push('theme');
        return {};
      });

      pipeline['analyzers'].set('character', {
        id: 'character',
        name: 'Character Analysis',
        analyze: mockAnalyze,
        weight: 0.3,
      });

      pipeline['analyzers'].set('theme', {
        id: 'theme',
        name: 'Theme Analysis',
        analyze: mockThemeAnalyze,
        weight: 0.2,
        dependencies: ['character'],
      });

      await pipeline.analyzeStory(mockProcessedText);

      expect(analysisOrder[0]).toBe('character');
      expect(analysisOrder[1]).toBe('theme');
    });
  });

  describe('progress tracking', () => {
    it('should emit progress events', async () => {
      const progressEvents: any[] = [];
      pipeline.on('progress', progress => progressEvents.push(progress));

      await pipeline.analyzeStory(mockProcessedText);

      expect(progressEvents.length).toBeGreaterThan(0);
      expect(progressEvents[0]).toEqual(
        expect.objectContaining({
          stage: expect.any(String),
          progress: expect.any(Number),
        })
      );
    });

    it('should emit error progress event on failure', async () => {
      const error = new Error('Analysis failed');
      pipeline['analyzers'].get('character')!.analyze = async () => {
        throw error;
      };

      const progressEvents: any[] = [];
      pipeline.on('progress', progress => progressEvents.push(progress));

      await expect(pipeline.analyzeStory(mockProcessedText)).rejects.toThrow('Analysis failed');

      expect(progressEvents).toContainEqual(
        expect.objectContaining({
          stage: 'Error',
          error: 'Analysis failed',
        })
      );
    });
  });

  describe('metrics calculation', () => {
    it('should calculate all required metrics', async () => {
      const result = await pipeline.analyzeStory(mockProcessedText);

      expect(result.metrics).toBeDefined();
      expect(result.metrics.readability).toBeDefined();
      expect(result.metrics.complexity).toBeDefined();
      expect(result.metrics.coherence).toBeDefined();
      expect(result.metrics.engagement).toBeDefined();
      expect(result.metrics.characterDevelopment).toBeDefined();
      expect(result.metrics.thematicStrength).toBeDefined();
      expect(result.metrics.plotStructure).toBeDefined();
    });
  });

  describe('edge cases', () => {
    it('should handle empty processed text', async () => {
      const emptyText: ProcessedText = {
        elements: {
          characters: [],
          themes: [],
          storymind: [],
          plotDynamics: [],
        },
        temporalFlow: {
          stages: [],
          progression: [],
        },
        metrics: {
          coherence: 0,
          tension: 0,
          pacing: 0,
        },
      };

      const result = await pipeline.analyzeStory(emptyText);
      expect(result).toBeDefined();
      expect(result.characters.characters).toHaveLength(0);
      expect(Object.keys(result.themes.themes)).toHaveLength(0);
    });

    it('should handle missing analyzers gracefully', async () => {
      pipeline['analyzers'].clear();
      const result = await pipeline.analyzeStory(mockProcessedText);

      expect(result).toBeDefined();
      expect(result.metadata).toBeDefined();
    });

    it('should cleanup on analysis completion', async () => {
      await pipeline.analyzeStory(mockProcessedText);
      expect(pipeline['currentAnalysis']).toBeNull();
    });

    it('should cleanup on analysis failure', async () => {
      const error = new Error('Analysis failed');
      pipeline['analyzers'].get('character')!.analyze = async () => {
        throw error;
      };

      await expect(pipeline.analyzeStory(mockProcessedText)).rejects.toThrow('Analysis failed');
      expect(pipeline['currentAnalysis']).toBeNull();
    });
  });
});
