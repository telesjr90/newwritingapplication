import { PlotOutline } from '@/features/plot/components/PlotOutline';
import type { PlotStructure } from '@/features/plots/types';
import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';

describe('PlotOutline', () => {
  const mockInitialStructure: PlotStructure = {
    id: 'test-1',
    title: 'Test Story',
    acts: [
      {
        name: 'Act 1',
        scenes: [
          {
            summary: 'Opening scene',
            characters: ['John', 'Mary'],
            location: 'City Park',
            timeframe: 'Morning',
            significance: 8,
            themes: ['Beginning', 'Hope'],
          },
        ],
        themes: ['New Beginnings'],
        plotPoints: [],
        throughlines: [],
      },
    ],
    throughlines: [],
    plotPoints: [],
    dramaticElements: [],
    analysis: {
      pacing: 75,
      tension: 60,
      coherence: 85,
      thematicStrength: 70,
    },
  };

  const mockOnSave = jest.fn();

  it('renders without crashing', () => {
    render(<PlotOutline initialStructure={mockInitialStructure} onSave={mockOnSave} />);
    expect(screen.getByRole('region')).toBeInTheDocument();
  });

  it('displays initial structure correctly', () => {
    render(<PlotOutline initialStructure={mockInitialStructure} onSave={mockOnSave} />);
    expect(screen.getByText('Act 1')).toBeInTheDocument();
    expect(screen.getByText('Opening scene')).toBeInTheDocument();
  });

  it('allows adding new acts', () => {
    render(<PlotOutline initialStructure={mockInitialStructure} onSave={mockOnSave} />);
    fireEvent.click(screen.getByText('Add Act'));
    expect(screen.getByText('Act 2')).toBeInTheDocument();
  });

  it('allows adding new scenes to acts', () => {
    render(<PlotOutline initialStructure={mockInitialStructure} onSave={mockOnSave} />);
    const addSceneButtons = screen.getAllByText('Add Scene');
    fireEvent.click(addSceneButtons[0]);
    expect(screen.getAllByRole('textbox')).toHaveLength(3); // Act name + 2 scene summaries
  });

  it('handles scene selection', () => {
    render(<PlotOutline initialStructure={mockInitialStructure} onSave={mockOnSave} />);
    const scene = screen.getByText('Opening scene');
    fireEvent.click(scene);
    expect(scene.closest('[data-selected="true"]')).toBeInTheDocument();
  });

  it('maintains accessibility attributes', () => {
    render(<PlotOutline initialStructure={mockInitialStructure} onSave={mockOnSave} />);
    expect(screen.getByRole('region')).toHaveAttribute('aria-label', 'Plot Outline Editor');
    expect(screen.getByLabelText('Act 1 name')).toBeInTheDocument();
  });
});
