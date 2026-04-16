import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { act } from 'react-dom/test-utils';
import { BiasGauge } from '../../../components/visualization/BiasGauge';
import type { CognitivePattern } from '../../../types/cognitive';
import { vi } from 'vitest';

const mockBias: CognitivePattern = {
  id: '1',
  name: 'Test Bias',
  description: 'Test description',
  confidence: 0.8,
  severity: 0.8,
  occurrences: [
    { id: '1', text: 'Occurrence 1' },
    { id: '2', text: 'Occurrence 2' }
  ]
};

describe('BiasGauge', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders gauge with correct severity', () => {
    render(<BiasGauge bias={mockBias} />);
    expect(screen.getByText('80%')).toBeInTheDocument();
  });

  it('shows tooltip on hover', () => {
    render(<BiasGauge bias={mockBias} />);
    
    fireEvent.mouseEnter(screen.getByText('80%').parentElement!);
    expect(screen.getByText('Test Bias')).toBeInTheDocument();
    expect(screen.getByText('Test description')).toBeInTheDocument();
  });

  it('expands with occurrences after delay', () => {
    render(<BiasGauge bias={mockBias} />);
    
    fireEvent.mouseEnter(screen.getByText('80%').parentElement!);
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(screen.getByText('Occurrence 1')).toBeInTheDocument();
    expect(screen.getByText('Occurrence 2')).toBeInTheDocument();
  });

  it('calls onClick handler when clicked', () => {
    const mockClick = vi.fn();
    render(<BiasGauge bias={mockBias} onBiasClick={mockClick} />);
    
    fireEvent.click(screen.getByText('80%').parentElement!);
    expect(mockClick).toHaveBeenCalledWith(mockBias);
  });

  it('applies correct color based on severity', () => {
    const { container, rerender } = render(<BiasGauge bias={{ ...mockBias, severity: 0.8 }} />);
    expect(container.querySelector('.bg-red-500')).toBeInTheDocument();

    rerender(<BiasGauge bias={{ ...mockBias, severity: 0.5 }} />);
    expect(container.querySelector('.bg-yellow-500')).toBeInTheDocument();

    rerender(<BiasGauge bias={{ ...mockBias, severity: 0.3 }} />);
    expect(container.querySelector('.bg-green-500')).toBeInTheDocument();
  });
}); 