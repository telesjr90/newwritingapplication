import { fireEvent, render, screen, within } from '../core/test-utils';
import React from 'react';
;
import { AnalysisProvider } from '../../../contexts/AnalysisContext';
import { CognitiveAnalysisView } from '../../../components/analysis/CognitiveAnalysisView';
import { CognitiveAnalysis } from '../../../types/cognitive';

const mockCognitiveAnalysis: CognitiveAnalysis = {
  patterns: [
    {
      id: '1',
      type: 'thinking',
      description: 'Analytical Thinking',
      frequency: 0.8,
      impact: 0.7,
      examples: ['Example 1', 'Example 2']
    },
    {
      id: '2',
      type: 'decision',
      description: 'Quick Decision Making',
      frequency: 0.6,
      impact: 0.5,
      examples: ['Example 3']
    }
  ],
  biases: [
    {
      id: '1',
      name: 'Confirmation Bias',
      description: 'Seeking information that confirms existing beliefs',
      severity: 0.8,
      occurrences: [
        { text: 'Occurrence 1', position: 0 },
        { text: 'Occurrence 2', position: 10 }
      ]
    }
  ],
  heuristics: [
    {
      id: '1',
      name: 'Availability Heuristic',
      description: 'Making decisions based on readily available information',
      effectiveness: 0.9,
      applications: ['Decision Making', 'Problem Solving']
    }
  ],
  metadata: {
    confidence: 0.85,
    analysisTime: 1.5
  }
};

// Mock the context hook
jest.mock('../../../contexts/AnalysisContext', () => ({
  ...jest.requireActual('../../../contexts/AnalysisContext'),
  useBeliefSystem: () => ({
    cognitiveAnalysis: mockCognitiveAnalysis,
    loading: false,
    error: null,
    updateCognitiveAnalysis: jest.fn()
  })
}));

describe('Cognitive Visualization Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Pattern Chart and List Integration', () => {
    it('filters pattern list when chart segment is clicked', async () => {
      render(
        <AnalysisProvider>
          <CognitiveAnalysisView />
        </AnalysisProvider>
      );

      // Find and click the thinking patterns segment
      const chart = screen.getByRole('group', { name: /pattern type distribution/i });
      fireEvent.click(within(chart).getByText(/thinking/i));

      // Verify only thinking patterns are shown
      expect(screen.getByText('Analytical Thinking')).toBeInTheDocument();
      expect(screen.queryByText('Quick Decision Making')).not.toBeInTheDocument();
    });

    it('updates chart when keyboard navigation is used', () => {
      render(
        <AnalysisProvider>
          <CognitiveAnalysisView />
        </AnalysisProvider>
      );

      const chart = screen.getByRole('group', { name: /pattern type distribution/i });
      fireEvent.focus(chart);
      fireEvent.keyDown(chart, { key: 'ArrowRight' });
      fireEvent.keyDown(chart, { key: 'Enter' });

      expect(screen.getByText('Quick Decision Making')).toBeInTheDocument();
      expect(screen.queryByText('Analytical Thinking')).not.toBeInTheDocument();
    });
  });

  describe('Bias Gauge and Details Integration', () => {
    it('expands bias details when gauge is clicked', async () => {
      render(
        <AnalysisProvider>
          <CognitiveAnalysisView />
        </AnalysisProvider>
      );

      const gauge = screen.getByText('80%').parentElement!;
      fireEvent.click(gauge);

      expect(screen.getByText('Confirmation Bias')).toBeInTheDocument();
      expect(screen.getByText('Occurrence 1')).toBeInTheDocument();
      expect(screen.getByText('Occurrence 2')).toBeInTheDocument();
    });

    it('shows tooltip on hover and expands after delay', async () => {
      render(
        <AnalysisProvider>
          <CognitiveAnalysisView />
        </AnalysisProvider>
      );

      const gauge = screen.getByText('80%').parentElement!;
      fireEvent.mouseEnter(gauge);

      // Immediate tooltip
      expect(screen.getByText('Confirmation Bias')).toBeInTheDocument();

      // Wait for expansion
      jest.advanceTimersByTime(1000);
      expect(screen.getByText('Occurrence 1')).toBeInTheDocument();
    });
  });

  describe('Heuristics Chart and Filtering Integration', () => {
    it('updates chart and list when effectiveness filter is changed', () => {
      render(
        <AnalysisProvider>
          <CognitiveAnalysisView />
        </AnalysisProvider>
      );

      const filter = screen.getByRole('combobox', { name: /effectiveness/i });
      fireEvent.change(filter, { target: { value: 'high' } });

      expect(screen.getByText('Availability Heuristic')).toBeInTheDocument();
      expect(screen.getByText('Showing 1 of 1 heuristics')).toBeInTheDocument();
    });

    it('maintains selected heuristic details when sorting changes', () => {
      render(
        <AnalysisProvider>
          <CognitiveAnalysisView />
        </AnalysisProvider>
      );

      // Select a heuristic
      const chart = screen.getByRole('img');
      fireEvent.click(chart);

      // Change sort order
      const sort = screen.getByRole('combobox', { name: /sort/i });
      fireEvent.change(sort, { target: { value: 'name' } });

      // Verify details are still shown
      expect(screen.getByText('Decision Making')).toBeInTheDocument();
      expect(screen.getByText('Problem Solving')).toBeInTheDocument();
    });
  });

  describe('Cross-Component Interaction', () => {
    it('updates metadata when filters are applied', () => {
      render(
        <AnalysisProvider>
          <CognitiveAnalysisView />
        </AnalysisProvider>
      );

      // Apply pattern filter
      const chart = screen.getByRole('group', { name: /pattern type distribution/i });
      fireEvent.click(within(chart).getByText(/thinking/i));

      // Apply heuristic filter
      const filter = screen.getByRole('combobox', { name: /effectiveness/i });
      fireEvent.change(filter, { target: { value: 'high' } });

      // Verify metadata reflects filtered state
      expect(screen.getByText('85%')).toBeInTheDocument(); // Confidence
      expect(screen.getByText('1.50s')).toBeInTheDocument(); // Analysis Time
    });
  });
}); 