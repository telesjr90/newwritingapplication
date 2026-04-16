import { AnalysisResult } from '@/types/analysis';
import { act, renderHook } from '@testing-library/react-hooks';
import { dramaticaAnalysisApi } from '../../services/dramaticaAnalysis';
import { useDramaticaAnalysis } from '../useDramaticaAnalysis';

// Mock the API service
jest.mock('../../services/dramaticaAnalysis', () => ({
  dramaticaAnalysisApi: {
    submitAnalysis: jest.fn(),
    checkAnalysisStatus: jest.fn(),
    getAnalysisResults: jest.fn(),
    cancelAnalysis: jest.fn(),
  },
}));

describe('useDramaticaAnalysis', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should initialize with default state', () => {
    const { result } = renderHook(() => useDramaticaAnalysis());

    expect(result.current.isAnalyzing).toBe(false);
    expect(result.current.progress).toBe(0);
    expect(result.current.result).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it('should submit analysis and update state accordingly', async () => {
    // Mock successful API response
    (dramaticaAnalysisApi.submitAnalysis as jest.Mock).mockResolvedValue({
      id: 'test-analysis-id',
      status: 'processing',
      progress: 10,
    });

    const { result, waitForNextUpdate } = renderHook(() => useDramaticaAnalysis());

    act(() => {
      result.current.analyzeText('Test script content');
    });

    expect(result.current.isAnalyzing).toBe(true);

    await waitForNextUpdate();

    expect(dramaticaAnalysisApi.submitAnalysis).toHaveBeenCalled();
    expect(result.current.analysisId).toBe('test-analysis-id');
  });

  it('should handle completed analysis results', async () => {
    const mockResult: AnalysisResult = {
      id: 'test-analysis-id',
      timestamp: '2023-08-01T12:00:00Z',
      characters: [
        {
          id: 'char1',
          name: 'Character 1',
          importance: 0.8,
          traits: ['brave', 'smart'],
          relationships: [],
        },
      ],
      themes: [
        {
          id: 'theme1',
          name: 'Theme 1',
          description: 'Description',
          prominence: 0.7,
          relatedThemes: [],
          occurrences: [],
        },
      ],
      beliefs: [],
      metadata: {
        contentLength: 1000,
        processedElements: 50,
        analysisTime: 5.2,
        confidence: 0.85,
        version: '1.0.0',
      },
    };

    (dramaticaAnalysisApi.submitAnalysis as jest.Mock).mockResolvedValue({
      id: 'test-analysis-id',
      status: 'completed',
      progress: 100,
    });

    (dramaticaAnalysisApi.getAnalysisResults as jest.Mock).mockResolvedValue(mockResult);

    const { result, waitForNextUpdate } = renderHook(() =>
      useDramaticaAnalysis('', {
        onComplete: jest.fn(),
        onStatusChange: jest.fn(),
      })
    );

    act(() => {
      result.current.analyzeText('Test script content');
    });

    await waitForNextUpdate();

    expect(result.current.result).not.toBeNull();
    expect(result.current.progress).toBe(100);
    expect(result.current.status).toBe('completed');
  });

  // Add more tests as needed
});
