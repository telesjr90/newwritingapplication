import { fireEvent, render, screen } from '../src/__tests__/utils/test-utils';
'use strict';
;
import React from 'react';
import { CharacterProvider } from '../context/CharacterContext';
import { PlotProvider } from '../context/PlotContext';

export const TestWrapper = ({ children }) => {
  return (
    <PlotProvider>
      <CharacterProvider>{children}</CharacterProvider>
    </PlotProvider>
  );
};

export { fireEvent, render, screen };

// Custom render method that includes providers
const customRender = (ui, options = {}) => {
  return render(ui, { wrapper: TestWrapper, ...options });
};

export { customRender as render };

// Re-export everything
__exportStar(require('@testing-library/react'), exports);
// Test helpers
const createTestId = (...parts) => parts.join('-');
exports.createTestId = createTestId;
// Mock data creators
const createMockBeliefSystem = () => ({
  hierarchy: {
    core: {
      fundamentalBeliefs: [],
      weight: 0,
      stability: 0,
    },
    supporting: {
      beliefs: [],
      connections: [],
      flexibility: 0,
    },
  },
  networks: [],
  conflicts: [],
  values: {
    core: [],
    hierarchy: [],
    alignment: {
      beliefAlignment: 0,
      behaviorAlignment: 0,
      decisionAlignment: 0,
    },
  },
});
exports.createMockBeliefSystem = createMockBeliefSystem;
// Mock service responses
exports.mockAnalysisResponse = {
  cognitive: {
    patterns: [],
    biases: [],
    heuristics: [],
  },
};
