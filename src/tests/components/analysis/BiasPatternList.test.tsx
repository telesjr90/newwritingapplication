import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import { BiasPatternList } from '../../../components/analysis/BiasPatternList';
import { BiasPattern } from '../../../types/domain';

describe('BiasPatternList', () => {
  const mockPatterns: BiasPattern[] = [
    {
      id: 'bias1',
      name: 'Confirmation Bias',
      category: 'confirmation',
      description: 'Tendency to search for information that confirms existing beliefs',
      impact: 0.85,
      mitigationStrategies: [
        'Actively seek contradictory evidence',
        'Use structured decision-making processes'
      ]
    },
    {
      id: 'bias2',
      name: 'Anchoring Bias',
      category: 'anchoring',
      description: 'Over-reliance on the first piece of information',
      impact: 0.65,
      mitigationStrategies: [
        'Consider multiple reference points',
        'Delay initial judgments'
      ]
    }
  ];

  it('renders bias patterns correctly', () => {
    render(<BiasPatternList patterns={mockPatterns} />);
    
    expect(screen.getByText('Confirmation Bias')).toBeInTheDocument();
    expect(screen.getByText('Anchoring Bias')).toBeInTheDocument();
    expect(screen.getByText('confirmation')).toBeInTheDocument();
    expect(screen.getByText('anchoring')).toBeInTheDocument();
  });

  it('shows empty state when no patterns', () => {
    render(<BiasPatternList patterns={[]} />);
    expect(screen.getByText('No bias patterns detected')).toBeInTheDocument();
  });

  it('handles pattern selection', () => {
    const handleSelect = vi.fn();
    render(
      <BiasPatternList
        patterns={mockPatterns}
        onPatternSelect={handleSelect}
      />
    );

    fireEvent.click(screen.getByText('Confirmation Bias'));
    expect(handleSelect).toHaveBeenCalledWith('bias1');
  });

  it('highlights selected pattern', () => {
    const { container } = render(
      <BiasPatternList
        patterns={mockPatterns}
        selectedPatternId="bias1"
      />
    );

    const selectedPattern = container.querySelector('.ring-2.ring-purple-500');
    expect(selectedPattern).toBeInTheDocument();
    expect(selectedPattern).toHaveTextContent('Confirmation Bias');
  });

  it('displays mitigation strategies', () => {
    render(<BiasPatternList patterns={mockPatterns} />);
    
    expect(screen.getByText('Actively seek contradictory evidence')).toBeInTheDocument();
    expect(screen.getByText('Use structured decision-making processes')).toBeInTheDocument();
    expect(screen.getByText('Consider multiple reference points')).toBeInTheDocument();
    expect(screen.getByText('Delay initial judgments')).toBeInTheDocument();
  });

  it('applies impact colors correctly', () => {
    const { container } = render(<BiasPatternList patterns={mockPatterns} />);
    
    // High impact (>= 0.8) should be purple
    expect(container.querySelector('.text-purple-600')).toBeInTheDocument();
    
    // Medium impact (>= 0.6) should be indigo
    expect(container.querySelector('.text-indigo-600')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(
      <BiasPatternList patterns={mockPatterns} className="custom-class" />
    );
    
    expect(container.firstChild).toHaveClass('custom-class');
  });
}); 