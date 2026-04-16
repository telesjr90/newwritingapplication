import { act, renderHook } from '../utils/test-utils';
;
import { useAnalysis } from '../../hooks/useAnalysis';
import { AnalysisService } from '../../services/analysisService';
import { DramaticaAnalysis } from '../../types/dramatica';

// Mock logger
jest.mock('../../utils/logger', () => ({
  createLogger: () => ({
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
  }),
}));

// Mock analysis service
jest.mock('../../services/analysisService', () => {
  return {
    AnalysisService: jest.fn().mockImplementation(() => ({
      analyzeStory: jest.fn(),
      getAnalysisProgress: jest.fn(),
      getAnalysis: jest.fn(),
    })),
  };
});

describe('useAnalysis', () => {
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

  const mockAnalysisService = new AnalysisService() as jest.Mocked<AnalysisService>;
  const projectId = 1;

  beforeEach(() => {
    jest.useFakeTimers();
    (AnalysisService as jest.Mock).mockClear();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.resetAllMocks();
  });

  it('should initialize with default values', () => {
    const { result } = renderHook(() => useAnalysis(projectId));

    expect(result.current.analysis).toBeNull();
    expect(result.current.progress).toBeNull();
    expect(result.current.isAnalyzing).toBeFalsy();
    expect(result.current.error).toBeNull();
  });

  it('should handle successful analysis', async () => {
    mockAnalysisService.analyzeStory.mockResolvedValueOnce({
      analysis: mockAnalysis,
      progress: {
        status: 'completed',
        progress: 100,
        startTime: '2024-01-01T00:00:00Z',
      },
    });

    const { result } = renderHook(() => useAnalysis(projectId));

    await act(async () => {
      await result.current.analyzeStory('Test content');
    });

    expect(result.current.analysis).toEqual(mockAnalysis);
    expect(result.current.isAnalyzing).toBeFalsy();
    expect(result.current.error).toBeNull();
  });

  it('should handle analysis in progress', async () => {
    mockAnalysisService.analyzeStory.mockResolvedValueOnce({
      analysis: mockAnalysis,
      progress: {
        status: 'processing',
        progress: 50,
        startTime: '2024-01-01T00:00:00Z',
      },
    });

    mockAnalysisService.getAnalysisProgress
      .mockResolvedValueOnce({
        analysis: mockAnalysis,
        progress: {
          status: 'processing',
          progress: 75,
          startTime: '2024-01-01T00:00:00Z',
        },
      })
      .mockResolvedValueOnce({
        analysis: mockAnalysis,
        progress: {
          status: 'completed',
          progress: 100,
          startTime: '2024-01-01T00:00:00Z',
        },
      });

    const { result } = renderHook(() => useAnalysis(projectId));

    await act(async () => {
      await result.current.analyzeStory('Test content');
    });

    expect(result.current.isAnalyzing).toBeTruthy();

    await act(async () => {
      jest.advanceTimersByTime(1000);
    });

    expect(result.current.progress?.progress).toBe(75);

    await act(async () => {
      jest.advanceTimersByTime(1000);
    });

    expect(result.current.isAnalyzing).toBeFalsy();
    expect(result.current.progress?.progress).toBe(100);
  });

  it('should handle analysis failure', async () => {
    const errorMessage = 'Analysis failed';
    mockAnalysisService.analyzeStory.mockRejectedValueOnce(
      new Error(errorMessage)
    );

    const { result } = renderHook(() => useAnalysis(projectId));

    await act(async () => {
      await result.current.analyzeStory('Test content');
    });

    expect(result.current.error).toBe('Failed to analyze story');
    expect(result.current.isAnalyzing).toBeFalsy();
  });

  it('should handle progress polling failure', async () => {
    mockAnalysisService.analyzeStory.mockResolvedValueOnce({
      analysis: mockAnalysis,
      progress: {
        status: 'processing',
        progress: 50,
        startTime: '2024-01-01T00:00:00Z',
      },
    });

    mockAnalysisService.getAnalysisProgress.mockRejectedValueOnce(
      new Error('Failed to fetch progress')
    );

    const { result } = renderHook(() => useAnalysis(projectId));

    await act(async () => {
      await result.current.analyzeStory('Test content');
    });

    await act(async () => {
      jest.advanceTimersByTime(1000);
    });

    expect(result.current.error).toBe('Failed to fetch analysis progress');
    expect(result.current.isAnalyzing).toBeFalsy();
  });

  it('should clean up polling on unmount', async () => {
    mockAnalysisService.analyzeStory.mockResolvedValueOnce({
      analysis: mockAnalysis,
      progress: {
        status: 'processing',
        progress: 50,
        startTime: '2024-01-01T00:00:00Z',
      },
    });

    const { result, unmount } = renderHook(() => useAnalysis(projectId));

    await act(async () => {
      await result.current.analyzeStory('Test content');
    });

    unmount();

    await act(async () => {
      jest.advanceTimersByTime(1000);
    });

    expect(mockAnalysisService.getAnalysisProgress).not.toHaveBeenCalled();
  });

  it('should reset state', async () => {
    mockAnalysisService.analyzeStory.mockResolvedValueOnce({
      analysis: mockAnalysis,
      progress: {
        status: 'completed',
        progress: 100,
        startTime: '2024-01-01T00:00:00Z',
      },
    });

    const { result } = renderHook(() => useAnalysis(projectId));

    await act(async () => {
      await result.current.analyzeStory('Test content');
    });

    expect(result.current.analysis).toEqual(mockAnalysis);

    act(() => {
      result.current.reset();
    });

    expect(result.current.analysis).toBeNull();
    expect(result.current.progress).toBeNull();
    expect(result.current.isAnalyzing).toBeFalsy();
    expect(result.current.error).toBeNull();
  });
}); 