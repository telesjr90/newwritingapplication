import { analyzeText } from '@/utils/textAnalysis';

self.onmessage = async (event) => {
  try {
    const { type, payload } = event.data;

    if (type === 'analyze') {
      const result = await analyzeText(payload);
      self.postMessage({ type: 'complete', payload: result });
    }
  } catch (error) {
    self.postMessage({ 
      type: 'error', 
      payload: error instanceof Error ? error.message : 'Unknown error occurred' 
    });
  }
};

// Needed for TypeScript to recognize this as a module
export {}; 