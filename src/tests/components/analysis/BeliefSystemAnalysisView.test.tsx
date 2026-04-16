import React from 'react';
import { render, screen, fireEvent } from '../../../tests/test-utils';
import { BeliefSystemAnalysisView } from '../../../components/analysis/BeliefSystemAnalysisView';
import { BeliefSystemStructure } from '../../../types/beliefSystem';

const mockBeliefSystem: BeliefSystemStructure = {
  hierarchy: {
    core: {
      fundamentalBeliefs: [
        { id: '1', content: 'Core Belief 1', strength: 0.8 }
      ],
      weight: 0.9,
      stability: 0.7
    },
    supporting: {
      beliefs: [
        { id: '2', content: 'Supporting Belief 1', strength: 0.6 }
      ],
      connections: [
        { sourceId: '1', targetId: '2', strength: 0.7 }
      ],
      flexibility: 0.4
    }
  },
  networks: [{
    nodes: [
      { id: '1', type: 'core', content: 'Network Node 1', strength: 0.8 }
    ],
    edges: [{ source: '1', target: '2', strength: 0.5 }],
    metrics: {
      density: 0.5,
      centrality: new Map([['1', 0.8]]),
      stability: 0.7
    }
  }],
  conflicts: [{
    id: '1',
    beliefs: ['1', '2'],
    intensity: 0.8,
    resolution: 'pending'
  }],
  values: {
    core: ['truth', 'justice'],
    hierarchy: ['primary', 'secondary'],
    alignment: {
      beliefAlignment: 0.8,
      behaviorAlignment: 0.7,
      decisionAlignment: 0.9
    }
  }
};

// Mock the useBeliefSystem hook
jest.mock('../../../contexts/AnalysisContext', () => ({
  useBeliefSystem: () => ({
    beliefSystem: mockBeliefSystem,
    loading: false,
    error: null,
    updateBeliefSystem: jest.fn()
  })
}));

describe('BeliefSystemAnalysisView', () => {
  it('renders loading state', () => {
    jest.spyOn(require('../../../contexts/AnalysisContext'), 'useBeliefSystem')
      .mockImplementation(() => ({
        beliefSystem: null,
        loading: true,
        error: null,
        updateBeliefSystem: jest.fn()
      }));

    render(<BeliefSystemAnalysisView />);
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('renders error state', () => {
    const error = new Error('Test error');
    jest.spyOn(require('../../../contexts/AnalysisContext'), 'useBeliefSystem')
      .mockImplementation(() => ({
        beliefSystem: null,
        loading: false,
        error,
        updateBeliefSystem: jest.fn()
      }));

    render(<BeliefSystemAnalysisView />);
    expect(screen.getByText('Test error')).toBeInTheDocument();
  });

  describe('BeliefHierarchySection', () => {
    it('renders core beliefs correctly', () => {
      render(<BeliefSystemAnalysisView />);
      expect(screen.getByText('Core Belief 1')).toBeInTheDocument();
      expect(screen.getByText('Strength: 0.8')).toBeInTheDocument();
    });

    it('renders supporting beliefs correctly', () => {
      render(<BeliefSystemAnalysisView />);
      expect(screen.getByText('Supporting Belief 1')).toBeInTheDocument();
      expect(screen.getByText('Strength: 0.6')).toBeInTheDocument();
    });
  });

  describe('BeliefNetworkSection', () => {
    it('renders network metrics correctly', () => {
      render(<BeliefSystemAnalysisView />);
      expect(screen.getByText('Density: 0.5')).toBeInTheDocument();
      expect(screen.getByText('Stability: 0.7')).toBeInTheDocument();
    });

    it('renders network nodes with correct styling', () => {
      render(<BeliefSystemAnalysisView />);
      const node = screen.getByText('Network Node 1');
      const nodeContainer = node.parentElement;
      expect(nodeContainer).toHaveClass('text-sm');
      expect(nodeContainer?.querySelector('.bg-blue-500')).toBeInTheDocument();
    });
  });

  describe('ConflictsSection', () => {
    it('renders conflict details correctly', () => {
      render(<BeliefSystemAnalysisView />);
      expect(screen.getByText('Intensity: 0.8')).toBeInTheDocument();
      expect(screen.getByText('1 ↔ 2')).toBeInTheDocument();
    });

    it('applies correct status styling', () => {
      render(<BeliefSystemAnalysisView />);
      const status = screen.getByText('pending');
      expect(status).toHaveClass('bg-yellow-100', 'text-yellow-800');
    });
  });

  describe('ValueSystemSection', () => {
    it('renders core values correctly', () => {
      render(<BeliefSystemAnalysisView />);
      expect(screen.getByText('truth')).toBeInTheDocument();
      expect(screen.getByText('justice')).toBeInTheDocument();
    });

    it('renders value hierarchy correctly', () => {
      render(<BeliefSystemAnalysisView />);
      expect(screen.getByText('#1')).toBeInTheDocument();
      expect(screen.getByText('primary')).toBeInTheDocument();
    });

    it('renders alignment metrics with correct formatting', () => {
      render(<BeliefSystemAnalysisView />);
      const metrics = screen.getAllByText(/\d+%/);
      expect(metrics).toHaveLength(3);
      expect(metrics[0]).toHaveTextContent('80%');
    });
  });

  describe('Update handlers', () => {
    it('calls updateBeliefSystem with correct parameters', () => {
      const mockUpdate = jest.fn();
      jest.spyOn(require('../../../contexts/AnalysisContext'), 'useBeliefSystem')
        .mockImplementation(() => ({
          beliefSystem: mockBeliefSystem,
          loading: false,
          error: null,
          updateBeliefSystem: mockUpdate
        }));

      render(<BeliefSystemAnalysisView />);
      
      // Simulate an update (you might need to add buttons/handlers in the component)
      const updateButton = screen.getByRole('button', { name: /update/i });
      fireEvent.click(updateButton);

      expect(mockUpdate).toHaveBeenCalledWith(expect.any(Object));
    });
  });
}); 