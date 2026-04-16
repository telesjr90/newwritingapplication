import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { DomainAnalysisToolbar } from '../../../components/analysis/DomainAnalysisToolbar';
import { DomainType } from '../../../types/domain';

describe('DomainAnalysisToolbar', () => {
  const mockProps = {
    onTypeFilter: jest.fn(),
    onMetricFilter: jest.fn(),
    onSearch: jest.fn(),
    onExport: jest.fn(),
    selectedTypes: [DomainType.CORE],
    isLoading: false
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders all domain type filters', () => {
    render(<DomainAnalysisToolbar {...mockProps} />);
    
    Object.values(DomainType).forEach(type => {
      expect(screen.getByLabelText(type, { exact: false })).toBeInTheDocument();
    });
  });

  it('handles type filter changes', () => {
    render(<DomainAnalysisToolbar {...mockProps} />);
    
    fireEvent.click(screen.getByLabelText('supporting', { exact: false }));
    expect(mockProps.onTypeFilter).toHaveBeenCalledWith([DomainType.CORE, DomainType.SUPPORTING]);

    fireEvent.click(screen.getByLabelText('core', { exact: false }));
    expect(mockProps.onTypeFilter).toHaveBeenCalledWith([]);
  });

  it('handles metric filter changes', () => {
    render(<DomainAnalysisToolbar {...mockProps} />);
    
    fireEvent.change(screen.getByPlaceholderText('Min'), {
      target: { name: 'stability-min', value: '0.5' }
    });
    expect(mockProps.onMetricFilter).toHaveBeenCalledWith('stability', 0.5, 1);

    fireEvent.change(screen.getByPlaceholderText('Max'), {
      target: { name: 'stability-max', value: '0.8' }
    });
    expect(mockProps.onMetricFilter).toHaveBeenCalledWith('stability', 0, 0.8);
  });

  it('handles search input changes', () => {
    render(<DomainAnalysisToolbar {...mockProps} />);
    
    fireEvent.change(screen.getByPlaceholderText('Search domains...'), {
      target: { value: 'test' }
    });
    expect(mockProps.onSearch).toHaveBeenCalledWith('test');
  });

  it('handles export button click', () => {
    render(<DomainAnalysisToolbar {...mockProps} />);
    
    fireEvent.click(screen.getByText('Export Analysis'));
    expect(mockProps.onExport).toHaveBeenCalled();
  });

  it('disables controls when loading', () => {
    render(<DomainAnalysisToolbar {...mockProps} isLoading={true} />);
    
    expect(screen.getByPlaceholderText('Search domains...')).toBeDisabled();
    expect(screen.getByText('Export Analysis')).toBeDisabled();
    expect(screen.getByLabelText('core', { exact: false })).toBeDisabled();
    expect(screen.getByPlaceholderText('Min')).toBeDisabled();
    expect(screen.getByPlaceholderText('Max')).toBeDisabled();
  });
}); 