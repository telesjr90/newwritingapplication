import { cacheService } from '../../cache/CacheService';
import { encryptionService } from '../../security/EncryptionService';
import { webSocketService } from '../../websocket/WebSocketService';
import AnalysisService, { AnalysisResult } from '../AnalysisService';

// Mock dependencies
jest.mock('../../cache/CacheService');
jest.mock('../../security/EncryptionService');
jest.mock('../../websocket/WebSocketService');

describe('AnalysisService', () => {
  let service: AnalysisService;
  const mockContent = 'Test content for analysis';
  const mockDocumentId = 'test-doc-1';

  const mockAnalysisResult: AnalysisResult = {
    characters: {
      nodes: [
        { id: '1', label: 'Character 1', type: 'protagonist' },
        { id: '2', label: 'Character 2', type: 'antagonist' },
      ],
      relationships: [{ source: '1', target: '2', type: 'conflict', strength: 0.8 }],
    },
    themes: {
      themes: {
        theme1: {
          strength: 0.7,
          occurrences: [{ position: 0, context: 'context' }],
          relatedThemes: ['theme2'],
        },
      },
      progression: [{ position: 0, themes: { theme1: 0.7 } }],
    },
    relationships: {
      matrix: [
        [0, 0.8],
        [0.8, 0],
      ],
      types: { '1-2': 'conflict' },
      strength: { '1-2': 0.8 },
    },
    metrics: {
      readability: 80,
      complexity: 60,
      coherence: 75,
      engagement: 85,
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AnalysisService();
  });

  describe('initialization', () => {
    it('should initialize with default config', () => {
      expect(service['config']).toBeDefined();
      expect(service['config'].features).toHaveLength(5);
      expect(service['config'].timeouts).toBeDefined();
    });

    it('should accept custom config', () => {
      const customConfig = {
        maxMemoryUsage: 50 * 1024 * 1024,
        batchSize: 3,
        timeouts: { initial: 500, standard: 1000, deep: 5000 },
      };
      service = new AnalysisService(customConfig);
      expect(service['config'].maxMemoryUsage).toBe(customConfig.maxMemoryUsage);
      expect(service['config'].batchSize).toBe(customConfig.batchSize);
      expect(service['config'].timeouts).toEqual(customConfig.timeouts);
    });
  });

  describe('analysis pipeline', () => {
    beforeEach(() => {
      // Mock feature implementations
      jest.spyOn(service as any, 'detectCharacters').mockResolvedValue({
        characters: mockAnalysisResult.characters,
      });
      jest.spyOn(service as any, 'analyzeRelationships').mockResolvedValue({
        relationships: mockAnalysisResult.relationships,
      });
      jest.spyOn(service as any, 'detectThemes').mockResolvedValue({
        themes: mockAnalysisResult.themes,
      });
      jest.spyOn(service as any, 'calculateMetrics').mockResolvedValue({
        metrics: mockAnalysisResult.metrics,
      });
    });

    it('should run complete analysis pipeline', async () => {
      const result = await service.analyze(mockDocumentId, mockContent);
      expect(result).toEqual(mockAnalysisResult);
    });

    it('should emit progress events', async () => {
      const progressCallback = jest.fn();
      service.on('progress', progressCallback);

      await service.analyze(mockDocumentId, mockContent);

      expect(progressCallback).toHaveBeenCalled();
      expect(progressCallback).toHaveBeenCalledWith(
        expect.objectContaining({
          stage: expect.any(String),
          progress: expect.any(Number),
        })
      );
    });

    it('should handle feature timeout', async () => {
      jest
        .spyOn(service as any, 'detectCharacters')
        .mockImplementation(() => new Promise(resolve => setTimeout(resolve, 2000)));

      service = new AnalysisService({
        timeouts: { initial: 100, standard: 100, deep: 100 },
      });

      await expect(service.analyze(mockDocumentId, mockContent)).rejects.toThrow(
        'Analysis timeout'
      );
    });
  });

  describe('caching', () => {
    beforeEach(() => {
      (cacheService.get as jest.Mock).mockReturnValue(null);
      (encryptionService.encrypt as jest.Mock).mockImplementation(data => JSON.stringify(data));
      (encryptionService.decrypt as jest.Mock).mockImplementation(data => JSON.parse(data));
    });

    it('should cache analysis results', async () => {
      jest.spyOn(service as any, 'runAnalysisPipeline').mockResolvedValue(mockAnalysisResult);

      await service.analyze(mockDocumentId, mockContent);

      expect(cacheService.set).toHaveBeenCalledWith(
        `analysis:${mockDocumentId}`,
        expect.any(String)
      );
    });

    it('should use cached results when available', async () => {
      (cacheService.get as jest.Mock).mockReturnValue(JSON.stringify(mockAnalysisResult));

      const result = await service.analyze(mockDocumentId, mockContent);

      expect(result).toEqual(mockAnalysisResult);
      expect(service['runAnalysisPipeline']).not.toHaveBeenCalled();
    });

    it('should handle corrupted cache', async () => {
      (cacheService.get as jest.Mock).mockReturnValue('corrupted-data');
      (encryptionService.decrypt as jest.Mock).mockImplementation(() => {
        throw new Error('Decryption failed');
      });

      jest.spyOn(service as any, 'runAnalysisPipeline').mockResolvedValue(mockAnalysisResult);

      const result = await service.analyze(mockDocumentId, mockContent);

      expect(result).toEqual(mockAnalysisResult);
      expect(cacheService.remove).toHaveBeenCalledWith(`analysis:${mockDocumentId}`);
    });
  });

  describe('collaboration', () => {
    beforeEach(() => {
      (webSocketService.isConnected as jest.Mock).mockReturnValue(true);
      jest.spyOn(service as any, 'runAnalysisPipeline').mockResolvedValue(mockAnalysisResult);
    });

    it('should notify collaborators when analysis completes', async () => {
      await service.analyze(mockDocumentId, mockContent);

      expect(webSocketService.emit).toHaveBeenCalledWith(
        'analysis:complete',
        expect.objectContaining({
          documentId: mockDocumentId,
          summary: expect.any(Object),
        })
      );
    });

    it('should not notify collaborators when disconnected', async () => {
      (webSocketService.isConnected as jest.Mock).mockReturnValue(false);

      await service.analyze(mockDocumentId, mockContent);

      expect(webSocketService.emit).not.toHaveBeenCalled();
    });
  });

  describe('error handling', () => {
    it('should handle analysis errors', async () => {
      const error = new Error('Analysis failed');
      jest.spyOn(service as any, 'runAnalysisPipeline').mockRejectedValue(error);

      await expect(service.analyze(mockDocumentId, mockContent)).rejects.toThrow('Analysis failed');
    });

    it('should clean up resources on error', async () => {
      const error = new Error('Analysis failed');
      jest.spyOn(service as any, 'runAnalysisPipeline').mockRejectedValue(error);

      try {
        await service.analyze(mockDocumentId, mockContent);
      } catch (e) {
        expect(service['currentAnalysis']).toBeNull();
      }
    });
  });
});
