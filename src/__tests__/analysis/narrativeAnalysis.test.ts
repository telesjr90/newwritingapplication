import { renderHook, act } from '@testing-library/react-hooks';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { useNarrativeAnalysis } from '../hooks/useNarrativeAnalysis';
import narrativeAnalysisReducer from '../features/narrativeAnalysisSlice';
import { NarrativeAnalysisProvider } from '../providers/NarrativeAnalysisProvider';
import { WebSocketProvider } from '../providers/WebSocketProvider';
import { MonitoringProvider } from '../providers/MonitoringProvider';

// Mock providers
jest.mock('../providers/WebSocketProvider', () => ({
  WebSocketProvider: ({ children }: { children: React.ReactNode }) => children,
  useWebSocket: () => ({
    sendMessage: jest.fn(),
    subscribe: jest.fn(),
  }),
}));

jest.mock('../providers/MonitoringProvider', () => ({
  MonitoringProvider: ({ children }: { children: React.ReactNode }) => children,
  useMonitoring: () => ({
    addMetric: jest.fn(),
    addError: jest.fn(),
  }),
}));

describe('Narrative Analysis', () => {
  const wrapper = ({ children }: { children: React.ReactNode }) => {
    const store = configureStore({
      reducer: {
        narrativeAnalysis: narrativeAnalysisReducer,
      },
    });

    return (
      <Provider store={store}>
        <WebSocketProvider url="ws://localhost:8080">
          <MonitoringProvider>
            <NarrativeAnalysisProvider>{children}</NarrativeAnalysisProvider>
          </MonitoringProvider>
        </WebSocketProvider>
      </Provider>
    );
  };

  describe('Element Management', () => {
    it('should create a narrative element', () => {
      const { result } = renderHook(() => useNarrativeAnalysis(), { wrapper });

      act(() => {
        result.current.createElement({
          type: 'plot',
          name: 'Main Plot',
          description: 'The main plot of the story',
          importance: 'high',
          connections: [],
          development: {
            stages: [],
            progress: 0,
          },
          metadata: {},
        });
      });

      const element = result.current.getElement('element_1');
      expect(element).toBeTruthy();
      expect(element?.type).toBe('plot');
      expect(element?.name).toBe('Main Plot');
    });

    it('should update a narrative element', () => {
      const { result } = renderHook(() => useNarrativeAnalysis(), { wrapper });

      act(() => {
        result.current.createElement({
          type: 'theme',
          name: 'Original Theme',
          description: 'Original description',
          importance: 'medium',
          connections: [],
          development: {
            stages: [],
            progress: 0,
          },
          metadata: {},
        });
      });

      const element = result.current.getElement('element_1');
      expect(element?.name).toBe('Original Theme');

      act(() => {
        result.current.updateElement('element_1', {
          name: 'Updated Theme',
          importance: 'high',
        });
      });

      const updatedElement = result.current.getElement('element_1');
      expect(updatedElement?.name).toBe('Updated Theme');
      expect(updatedElement?.importance).toBe('high');
    });

    it('should delete a narrative element', () => {
      const { result } = renderHook(() => useNarrativeAnalysis(), { wrapper });

      act(() => {
        result.current.createElement({
          type: 'conflict',
          name: 'Test Conflict',
          description: 'Test description',
          importance: 'low',
          connections: [],
          development: {
            stages: [],
            progress: 0,
          },
          metadata: {},
        });
      });

      const element = result.current.getElement('element_1');
      expect(element).toBeTruthy();

      act(() => {
        result.current.deleteElement('element_1');
      });

      const deletedElement = result.current.getElement('element_1');
      expect(deletedElement).toBeNull();
    });

    it('should update element development', () => {
      const { result } = renderHook(() => useNarrativeAnalysis(), { wrapper });

      act(() => {
        result.current.createElement({
          type: 'setting',
          name: 'Test Setting',
          description: 'Test description',
          importance: 'medium',
          connections: [],
          development: {
            stages: [],
            progress: 0,
          },
          metadata: {},
        });
      });

      act(() => {
        result.current.updateDevelopment('element_1', {
          stages: [
            {
              name: 'Stage 1',
              description: 'First stage',
              completed: true,
              timestamp: Date.now(),
            },
          ],
          progress: 50,
        });
      });

      const element = result.current.getElement('element_1');
      expect(element?.development.stages).toHaveLength(1);
      expect(element?.development.progress).toBe(50);
    });

    it('should connect elements', () => {
      const { result } = renderHook(() => useNarrativeAnalysis(), { wrapper });

      act(() => {
        result.current.createElement({
          type: 'plot',
          name: 'Main Plot',
          description: 'Main plot description',
          importance: 'high',
          connections: [],
          development: {
            stages: [],
            progress: 0,
          },
          metadata: {},
        });

        result.current.createElement({
          type: 'theme',
          name: 'Main Theme',
          description: 'Main theme description',
          importance: 'high',
          connections: [],
          development: {
            stages: [],
            progress: 0,
          },
          metadata: {},
        });
      });

      act(() => {
        result.current.connectElements('element_1', 'element_2', 'supports');
      });

      const element = result.current.getElement('element_1');
      expect(element?.connections).toHaveLength(1);
      expect(element?.connections[0].type).toBe('supports');
      expect(element?.connections[0].elementId).toBe('element_2');
    });
  });

  describe('Analysis Operations', () => {
    it('should start an analysis', async () => {
      const onComplete = jest.fn();
      const { result } = renderHook(
        () => useNarrativeAnalysis({ onAnalysisComplete: onComplete }),
        { wrapper }
      );

      await act(async () => {
        const analysisId = await result.current.analyze('element_1', 'structure');
        expect(analysisId).toBeTruthy();
      });

      const activeAnalyses = result.current.getActiveAnalyses();
      expect(activeAnalyses).toHaveLength(1);
    });

    it('should cancel an analysis', async () => {
      const onError = jest.fn();
      const { result } = renderHook(
        () => useNarrativeAnalysis({ onAnalysisError: onError }),
        { wrapper }
      );

      let analysisId: string;
      await act(async () => {
        analysisId = await result.current.analyze('element_1', 'pacing');
      });

      await act(async () => {
        await result.current.cancelAnalysis(analysisId);
      });

      const analysis = result.current.getAnalysis(analysisId);
      expect(analysis?.status).toBe('failed');
      expect(analysis?.error).toBe('Analysis cancelled by user');
    });

    it('should handle analysis completion', async () => {
      const onComplete = jest.fn();
      const { result } = renderHook(
        () => useNarrativeAnalysis({ onAnalysisComplete: onComplete }),
        { wrapper }
      );

      let analysisId: string;
      await act(async () => {
        analysisId = await result.current.analyze('element_1', 'coherence');
      });

      // Simulate analysis completion
      act(() => {
        // Mock WebSocket message handling
        const analysis = result.current.getAnalysis(analysisId);
        if (analysis) {
          analysis.status = 'completed';
          analysis.findings = [
            {
              aspect: 'Test Aspect',
              observation: 'Test Observation',
              evidence: ['Evidence 1', 'Evidence 2'],
              significance: 0.8,
            },
          ];
        }
      });

      expect(onComplete).toHaveBeenCalled();
      const analysis = result.current.getAnalysis(analysisId);
      expect(analysis?.status).toBe('completed');
      expect(analysis?.findings).toHaveLength(1);
    });
  });

  describe('Recommendations', () => {
    it('should implement recommendations', async () => {
      const { result } = renderHook(() => useNarrativeAnalysis(), { wrapper });

      let analysisId: string;
      await act(async () => {
        analysisId = await result.current.analyze('element_1', 'impact');
      });

      // Simulate analysis completion with recommendations
      act(() => {
        const analysis = result.current.getAnalysis(analysisId);
        if (analysis) {
          analysis.status = 'completed';
          analysis.recommendations = [
            {
              description: 'Test Recommendation',
              priority: 'high',
              impact: 'High impact on narrative',
              implemented: false,
            },
          ];
        }
      });

      act(() => {
        result.current.implementAnalysisRecommendation(analysisId, 0);
      });

      const analysis = result.current.getAnalysis(analysisId);
      expect(analysis?.recommendations[0].implemented).toBe(true);
    });

    it('should get pending recommendations', async () => {
      const { result } = renderHook(() => useNarrativeAnalysis(), { wrapper });

      let analysisId: string;
      await act(async () => {
        analysisId = await result.current.analyze('element_1', 'symbolism');
      });

      // Simulate analysis completion with recommendations
      act(() => {
        const analysis = result.current.getAnalysis(analysisId);
        if (analysis) {
          analysis.status = 'completed';
          analysis.recommendations = [
            {
              description: 'Recommendation 1',
              priority: 'high',
              impact: 'High impact',
              implemented: false,
            },
            {
              description: 'Recommendation 2',
              priority: 'medium',
              impact: 'Medium impact',
              implemented: true,
            },
            {
              description: 'Recommendation 3',
              priority: 'low',
              impact: 'Low impact',
              implemented: false,
            },
          ];
        }
      });

      const pendingRecommendations = result.current.getPendingRecommendations();
      expect(pendingRecommendations).toHaveLength(2);
      expect(pendingRecommendations[0].description).toBe('Recommendation 1');
      expect(pendingRecommendations[1].description).toBe('Recommendation 3');
    });
  });
}); 