import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import { PatternList } from '../../../components/analysis/PatternList';
import { DomainPattern } from '../../../types/domain';

describe('PatternList', () => {
  const mockPatterns: DomainPattern[] = [
    {
      id: 'pattern1',
      name: 'Cyclic Dependency',
      type: 'cyclic_dependency',
      description: 'A circular dependency between domains',
      confidence: 0.85,
      affected_domains: ['domain1', 'domain2', 'domain3', 'domain4']
    },
    {
      id: 'pattern2',
      name: 'Hub Pattern',
      type: 'hub',
      description: 'A domain with too many dependencies',
      confidence: 0.65,
      affected_domains: ['domain5', 'domain6']
    }
  ];

  it('renders patterns correctly', () => {
    render(<PatternList patterns={mockPatterns} />);
    
    expect(screen.getByText('Cyclic Dependency')).toBeInTheDocument();
    expect(screen.getByText('Hub Pattern')).toBeInTheDocument();
    expect(screen.getByText('85% confidence')).toBeInTheDocument();
    expect(screen.getByText('65% confidence')).toBeInTheDocument();
  });

  it('shows empty state when no patterns', () => {
    render(<PatternList patterns={[]} />);
    expect(screen.getByText('No patterns detected')).toBeInTheDocument();
  });

  it('handles pattern selection', () => {
    const handleSelect = vi.fn();
    render(
      <PatternList
        patterns={mockPatterns}
        onPatternSelect={handleSelect}
      />
    );

    fireEvent.click(screen.getByText('Cyclic Dependency'));
    expect(handleSelect).toHaveBeenCalledWith('pattern1');
  });

  it('highlights selected pattern', () => {
    const { container } = render(
      <PatternList
        patterns={mockPatterns}
        selectedPatternId="pattern1"
      />
    );

    const selectedPattern = container.querySelector('.ring-2.ring-blue-500');
    expect(selectedPattern).toBeInTheDocument();
    expect(selectedPattern).toHaveTextContent('Cyclic Dependency');
  });

  it('shows correct number of affected domains', () => {
    render(<PatternList patterns={mockPatterns} />);
    
    // First pattern has 4 domains, should show 3 + "+1 more"
    expect(screen.getByText('domain1')).toBeInTheDocument();
    expect(screen.getByText('domain2')).toBeInTheDocument();
    expect(screen.getByText('domain3')).toBeInTheDocument();
    expect(screen.getByText('+1 more')).toBeInTheDocument();

    // Second pattern has 2 domains, should show both
    expect(screen.getByText('domain5')).toBeInTheDocument();
    expect(screen.getByText('domain6')).toBeInTheDocument();
  });

  it('applies severity colors correctly', () => {
    const { container } = render(<PatternList patterns={mockPatterns} />);
    
    // High confidence (>= 0.8) should be red
    expect(container.querySelector('.text-red-600')).toBeInTheDocument();
    
    // Medium confidence (>= 0.6) should be yellow
    expect(container.querySelector('.text-yellow-600')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(
      <PatternList patterns={mockPatterns} className="custom-class" />
    );
    
    expect(container.firstChild).toHaveClass('custom-class');
  });
}); 