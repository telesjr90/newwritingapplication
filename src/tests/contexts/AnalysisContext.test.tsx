import React from 'react';
import { render, act } from '@testing-library/react';
import { AnalysisProvider, useBeliefSystem } from '../../contexts/AnalysisContext';
import { BeliefSystemStructure } from '../../types/beliefSystem';
import { CognitiveAnalysis } from '../../types/cognitive';

const mockBeliefSystem: BeliefSystemStructure = {
  hierarchy: {
    core: {
      fundamentalBeliefs: [],
      weight: 0,
      stability: 0
    },
    supporting: {
      beliefs: [],
      connections: [],
      flexibility: 0
    }
  },
  networks: [],
  conflicts: [],
  values: {
    core: [],
    hierarchy: [],
    alignment: {
      beliefAlignment: 0,
      behaviorAlignment: 0,
      decisionAlignment: 0
    }
  }
};

const mockCognitiveAnalysis: CognitiveAnalysis = {
  patterns: [],
  biases: [],
  heuristics: [],
  metadata: {
    confidence: 0.8,
    analysisTime: 1.5
  }
};

const TestComponent: React.FC = () => {
  const { 
    beliefSystem,
    cognitiveAnalysis,
    loading,
    error,
    setBeliefSystem,
    setCognitiveAnalysis,
    updateCognitiveAnalysis
  } = useBeliefSystem();

  return (
    <div>
      <div data-testid="loading">{loading.toString()}</div>
      <div data-testid="has-error">{(error !== null).toString()}</div>
      <div data-testid="has-belief-system">{(beliefSystem !== null).toString()}</div>
      <div data-testid="has-cognitive">{(cognitiveAnalysis !== null).toString()}</div>
      <button 
        onClick={() => setBeliefSystem(mockBeliefSystem)}
        data-testid="set-belief-system"
      >
        Set Belief System
      </button>
      <button 
        onClick={() => setCognitiveAnalysis(mockCognitiveAnalysis)}
        data-testid="set-cognitive"
      >
        Set Cognitive
      </button>
    </div>
  );
};

describe('AnalysisContext', () => {
  it('provides initial state', () => {
    const { getByTestId } = render(
      <AnalysisProvider>
        <TestComponent />
      </AnalysisProvider>
    );

    expect(getByTestId('loading')).toHaveTextContent('false');
    expect(getByTestId('has-error')).toHaveTextContent('false');
  });

  it('handles analysis workflow', () => {
    const { getByTestId } = render(
      <AnalysisProvider>
        <TestComponent />
      </AnalysisProvider>
    );

    act(() => {
      getByTestId('start-button').click();
    });
    expect(getByTestId('loading')).toHaveTextContent('true');

    act(() => {
      getByTestId('set-data-button').click();
    });
    expect(getByTestId('loading')).toHaveTextContent('false');
  });

  it('handles cognitive analysis state', () => {
    const { getByTestId } = render(
      <AnalysisProvider>
        <TestComponent />
      </AnalysisProvider>
    );

    expect(getByTestId('has-cognitive')).toHaveTextContent('false');

    act(() => {
      getByTestId('set-cognitive').click();
    });

    expect(getByTestId('has-cognitive')).toHaveTextContent('true');
  });

  it('manages both belief system and cognitive analysis', () => {
    const { getByTestId } = render(
      <AnalysisProvider>
        <TestComponent />
      </AnalysisProvider>
    );

    act(() => {
      getByTestId('set-belief-system').click();
      getByTestId('set-cognitive').click();
    });

    expect(getByTestId('has-belief-system')).toHaveTextContent('true');
    expect(getByTestId('has-cognitive')).toHaveTextContent('true');
  });
}); 