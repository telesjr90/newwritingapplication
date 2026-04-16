import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { DomainAnalysisHeader } from '../../../components/analysis/DomainAnalysisHeader';
import { Domain, DomainType } from '../../../types/domain';

describe('DomainAnalysisHeader', () => {
  const mockDomain: Domain = {
    id: 'test-domain',
    name: 'Test Domain',
    type: DomainType.CORE,
    description: 'Test description',
    metrics: {
      stability: 0.85,
      complexity: 0.3,
      coverage: 0.75
    },
    relationships: []
  };

  const mockOnRefresh = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders domain name and description', () => {
    render(<DomainAnalysisHeader domain={mockDomain} onRefresh={mockOnRefresh} />);
    
    expect(screen.getByText('Test Domain')).toBeInTheDocument();
    expect(screen.getByText('Test description')).toBeInTheDocument();
  });

  it('displays fallback text when description is missing', () => {
    const domainWithoutDesc = { ...mockDomain, description: undefined };
    render(<DomainAnalysisHeader domain={domainWithoutDesc} onRefresh={mockOnRefresh} />);
    
    expect(screen.getByText('No description available')).toBeInTheDocument();
  });

  it('displays metrics with correct formatting', () => {
    render(<DomainAnalysisHeader domain={mockDomain} onRefresh={mockOnRefresh} />);
    
    expect(screen.getByText('85%')).toHaveClass('text-green-500');
    expect(screen.getByText('30%')).toHaveClass('text-green-500'); // Inverted for complexity
    expect(screen.getByText('75%')).toHaveClass('text-yellow-500');
  });

  it('handles refresh button click', () => {
    render(<DomainAnalysisHeader domain={mockDomain} onRefresh={mockOnRefresh} />);
    
    fireEvent.click(screen.getByText('Refresh Analysis'));
    expect(mockOnRefresh).toHaveBeenCalledTimes(1);
  });

  it('disables refresh button when loading', () => {
    render(<DomainAnalysisHeader domain={mockDomain} onRefresh={mockOnRefresh} isLoading={true} />);
    
    const button = screen.getByText('Refreshing...');
    expect(button).toBeDisabled();
    expect(button).toHaveClass('disabled:opacity-50');
  });
}); 