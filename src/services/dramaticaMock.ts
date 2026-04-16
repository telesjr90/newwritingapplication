// Add this file for testing
import { dramaticaAnalysisApi } from './dramaticaAnalysis';

// Mock the API methods
const originalSubmitAnalysis = dramaticaAnalysisApi.submitAnalysis;
const originalCheckStatus = dramaticaAnalysisApi.checkAnalysisStatus;
const originalGetResults = dramaticaAnalysisApi.getAnalysisResults;

// Enable mocking
export function enableMockApi() {
  dramaticaAnalysisApi.submitAnalysis = async request => {
    console.log('[MOCK] Submitting analysis', request);
    await new Promise(resolve => setTimeout(resolve, 1000));
    return {
      id: 'mock-analysis-123',
      status: 'processing',
      progress: 10,
    };
  };

  dramaticaAnalysisApi.checkAnalysisStatus = async id => {
    console.log('[MOCK] Checking status', id);
    await new Promise(resolve => setTimeout(resolve, 500));

    // Generate increasing progress
    const lastProgress = parseInt(localStorage.getItem(`mock-progress-${id}`) || '10');
    const progress = Math.min(100, lastProgress + 10);
    localStorage.setItem(`mock-progress-${id}`, progress.toString());

    return {
      id,
      status: progress >= 100 ? 'completed' : 'processing',
      progress,
    };
  };

  dramaticaAnalysisApi.getAnalysisResults = async id => {
    console.log('[MOCK] Getting results', id);
    return {
      id,
      timestamp: new Date().toISOString(),
      characters: [
        {
          id: 'char1',
          name: 'John Protagonist',
          importance: 0.9,
          traits: ['brave', 'determined'],
          relationships: [
            {
              targetId: 'char2',
              target: 'Sarah Antagonist',
              type: 'rivalry',
              strength: 0.8,
            },
          ],
        },
        {
          id: 'char2',
          name: 'Sarah Antagonist',
          importance: 0.85,
          traits: ['intelligent', 'ruthless'],
          relationships: [
            {
              targetId: 'char1',
              target: 'John Protagonist',
              type: 'rivalry',
              strength: 0.8,
            },
          ],
        },
      ],
      themes: [
        {
          id: 'theme1',
          name: 'Redemption',
          description: 'The journey of personal redemption and forgiveness',
          prominence: 0.8,
          relatedThemes: [{ id: 'theme2', name: 'Justice', strength: 0.6 }],
          occurrences: [
            {
              location: 'Chapter 3',
              context: 'John realizes his mistake',
              intensity: 0.7,
            },
          ],
        },
        {
          id: 'theme2',
          name: 'Justice',
          description: 'The nature of true justice in a corrupt world',
          prominence: 0.75,
          relatedThemes: [{ id: 'theme1', name: 'Redemption', strength: 0.6 }],
          occurrences: [],
        },
      ],
      beliefs: [
        {
          id: 'belief1',
          statement: 'The end justifies the means',
          type: 'Moral',
          confidence: 0.8,
          evidence: ['Character actions in Ch. 4', 'Dialog in Ch. 7'],
          impacts: ['Character motivation', 'Plot direction'],
        },
        {
          id: 'belief2',
          statement: 'True justice requires mercy',
          type: 'Philosophical',
          confidence: 0.75,
          evidence: ["Protagonist's actions", 'Theme development'],
          impacts: ['Character growth', 'Thematic resolution'],
        },
      ],
      metadata: {
        contentLength: 15000,
        processedElements: 120,
        analysisTime: 4.2,
        confidence: 0.88,
        version: '1.2.0',
      },
    };
  };
}

// Disable mocking
export function disableMockApi() {
  dramaticaAnalysisApi.submitAnalysis = originalSubmitAnalysis;
  dramaticaAnalysisApi.checkAnalysisStatus = originalCheckStatus;
  dramaticaAnalysisApi.getAnalysisResults = originalGetResults;
}
