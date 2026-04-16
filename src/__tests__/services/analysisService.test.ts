import { AnalysisService } from '../../services/analysisService';
import { DramaticaAnalysis, AnalysisRequest } from '../../types/dramatica';

// Mock logger
jest.mock('../../utils/logger', () => ({
  createLogger: () => ({
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
  }),
}));

describe('AnalysisService', () => {
  let service: AnalysisService;
  let mockFetch: jest.Mock;

  const mockAnalysis: DramaticaAnalysis = {
    id: 'test-analysis',
    projectId: 1,
    timestamp: '2024-01-01T00:00:00Z',
    version: '1.0.0',
    confidence: 0.85,
    elements: [],
    relationships: [],
    metadata: {
      processingTimeMs: 1500,
      wordCount: 1000,
      characterCount: 1,
      analyzerVersion: '1.0.0',
      modelVersion: '1.0.0',
    },
    summary: {
      themes: [],
    },
  };

  beforeEach(() => {
    mockFetch = jest.fn();
    global.fetch = mockFetch;
    service = new AnalysisService();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  describe('analyzeStory', () => {
    const mockRequest: AnalysisRequest = {
      projectId: 1,
      content: 'Test story content',
    };

    it('should send analysis request successfully', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ analysis: mockAnalysis }),
      });

      const response = await service.analyzeStory(mockRequest);

      expect(mockFetch).toHaveBeenCalledWith('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(mockRequest),
      });
      expect(response.analysis).toEqual(mockAnalysis);
    });

    it('should handle analysis request failure', async () => {
      const errorMessage = 'Analysis failed';
      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: () => Promise.resolve({ message: errorMessage }),
      });

      await expect(service.analyzeStory(mockRequest)).rejects.toThrow(
        errorMessage
      );
    });

    it('should handle network errors', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      await expect(service.analyzeStory(mockRequest)).rejects.toThrow(
        'Network error'
      );
    });
  });

  describe('getAnalysisProgress', () => {
    const analysisId = 'test-analysis';

    it('should fetch progress successfully', async () => {
      const mockProgress = {
        analysis: mockAnalysis,
        progress: {
          status: 'processing',
          progress: 50,
          startTime: '2024-01-01T00:00:00Z',
        },
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockProgress),
      });

      const response = await service.getAnalysisProgress(analysisId);

      expect(mockFetch).toHaveBeenCalledWith(
        `/api/analyze/${analysisId}/progress`
      );
      expect(response).toEqual(mockProgress);
    });

    it('should handle progress fetch failure', async () => {
      const errorMessage = 'Failed to fetch progress';
      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: () => Promise.resolve({ message: errorMessage }),
      });

      await expect(service.getAnalysisProgress(analysisId)).rejects.toThrow(
        errorMessage
      );
    });
  });

  describe('getAnalysis', () => {
    const analysisId = 'test-analysis';

    it('should fetch analysis successfully', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockAnalysis),
      });

      const response = await service.getAnalysis(analysisId);

      expect(mockFetch).toHaveBeenCalledWith(`/api/analyze/${analysisId}`);
      expect(response).toEqual(mockAnalysis);
    });

    it('should handle analysis fetch failure', async () => {
      const errorMessage = 'Failed to fetch analysis';
      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: () => Promise.resolve({ message: errorMessage }),
      });

      await expect(service.getAnalysis(analysisId)).rejects.toThrow(
        errorMessage
      );
    });

    it('should handle network errors', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      await expect(service.getAnalysis(analysisId)).rejects.toThrow(
        'Network error'
      );
    });
  });

  describe('custom base URL', () => {
    const customBaseUrl = 'http://localhost:3000/api';

    beforeEach(() => {
      service = new AnalysisService(customBaseUrl);
    });

    it('should use custom base URL for requests', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockAnalysis),
      });

      await service.getAnalysis('test-analysis');

      expect(mockFetch).toHaveBeenCalledWith(
        `${customBaseUrl}/analyze/test-analysis`
      );
    });
  });
}); 