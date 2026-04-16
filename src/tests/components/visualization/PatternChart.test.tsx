import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PatternChart } from '../../../components/visualization/PatternChart';

describe('PatternChart', () => {
  const mockPatterns = [
    {
      id: 'pattern1',
      name: 'Pattern 1',
      confidence: 0.85,
      frequency: 12,
      impact: 'high'
    },
    {
      id: 'pattern2',
      name: 'Pattern 2',
      confidence: 0.92,
      frequency: 8,
      impact: 'medium'
    }
  ];

  beforeEach(() => {
    const mockSelect = vi.fn();
    vi.clearAllMocks();
  });

  it('renders chart with pattern data', () => {
    render(<PatternChart patterns={mockPatterns} />);
    expect(screen.getByTestId('pattern-chart')).toBeInTheDocument();
  });

  it('displays pattern names', () => {
    render(<PatternChart patterns={mockPatterns} />);
    mockPatterns.forEach(pattern => {
      expect(screen.getByText(pattern.name)).toBeInTheDocument();
    });
  });

  it('shows confidence scores', () => {
    render(<PatternChart patterns={mockPatterns} />);
    mockPatterns.forEach(pattern => {
      expect(screen.getByText(`${Math.round(pattern.confidence * 100)}%`)).toBeInTheDocument();
    });
  });

  it('handles empty pattern list', () => {
    render(<PatternChart patterns={[]} />);
    expect(screen.getByText('No patterns detected')).toBeInTheDocument();
  });

  it('applies correct styling based on impact', () => {
    render(<PatternChart patterns={mockPatterns} />);
    const highImpactPattern = screen.getByText('Pattern 1').closest('.pattern-item');
    expect(highImpactPattern).toHaveClass('border-red-500');
  });

  it('handles pattern selection', () => {
    const onSelect = vi.fn();
    render(<PatternChart patterns={mockPatterns} onSelect={onSelect} />);
    
    const pattern = screen.getByText('Pattern 1');
    fireEvent.click(pattern);
    
    expect(onSelect).toHaveBeenCalledWith(mockPatterns[0]);
  });

  it('sorts patterns by confidence', () => {
    const unsortedPatterns = [
      { ...mockPatterns[1], confidence: 0.7 },
      { ...mockPatterns[0], confidence: 0.9 }
    ];

    render(<PatternChart patterns={unsortedPatterns} />);
    const patternElements = screen.getAllByTestId('pattern-item');
    
    expect(patternElements[0]).toHaveTextContent('90%');
    expect(patternElements[1]).toHaveTextContent('70%');
  });
}); 