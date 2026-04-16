import { useAnalysisStore } from '../../store/analysisStore';
import { DramaticaAnalysis, AnalysisProgress } from '../../types/dramatica';

// Mock logger
jest.mock('../../utils/logger', () => ({
  createLogger: () => ({
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
  }),
}));

describe('analysisStore', () => {
  beforeEach(() => {
    useAnalysisStore.setState({
      analysis: null,
      progress: null,
      isAnalyzing: false,
      error: null,
    });
  });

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

  const mockProgress: AnalysisProgress = {
    status: 'processing',
    progress: 50,
    currentStep: 'Analyzing characters',
    startTime: '2024-01-01T00:00:00Z',
  };

  it('should initialize with default values', () => {
    const state = useAnalysisStore.getState();
    expect(state.analysis).toBeNull();
    expect(state.progress).toBeNull();
    expect(state.isAnalyzing).toBeFalsy();
    expect(state.error).toBeNull();
  });

  it('should set analysis', () => {
    useAnalysisStore.getState().setAnalysis(mockAnalysis);
    expect(useAnalysisStore.getState().analysis).toEqual(mockAnalysis);
  });

  it('should set progress', () => {
    useAnalysisStore.getState().setProgress(mockProgress);
    expect(useAnalysisStore.getState().progress).toEqual(mockProgress);
  });

  it('should set isAnalyzing', () => {
    useAnalysisStore.getState().setIsAnalyzing(true);
    expect(useAnalysisStore.getState().isAnalyzing).toBeTruthy();
  });

  it('should set error', () => {
    const errorMessage = 'Test error';
    useAnalysisStore.getState().setError(errorMessage);
    expect(useAnalysisStore.getState().error).toBe(errorMessage);
  });

  it('should reset state', () => {
    // Set some values first
    useAnalysisStore.setState({
      analysis: mockAnalysis,
      progress: mockProgress,
      isAnalyzing: true,
      error: 'Test error',
    });

    // Reset the state
    useAnalysisStore.getState().reset();

    // Verify reset state
    const state = useAnalysisStore.getState();
    expect(state.analysis).toBeNull();
    expect(state.progress).toBeNull();
    expect(state.isAnalyzing).toBeFalsy();
    expect(state.error).toBeNull();
  });

  it('should handle multiple state updates', () => {
    const store = useAnalysisStore.getState();

    store.setIsAnalyzing(true);
    store.setProgress(mockProgress);
    store.setAnalysis(mockAnalysis);
    store.setError(null);

    const state = useAnalysisStore.getState();
    expect(state.isAnalyzing).toBeTruthy();
    expect(state.progress).toEqual(mockProgress);
    expect(state.analysis).toEqual(mockAnalysis);
    expect(state.error).toBeNull();
  });

  it('should maintain state immutability', () => {
    const store = useAnalysisStore.getState();
    const initialState = { ...store };

    store.setAnalysis(mockAnalysis);

    expect(useAnalysisStore.getState()).not.toBe(initialState);
    expect(useAnalysisStore.getState().analysis).toBe(mockAnalysis);
  });
}); 