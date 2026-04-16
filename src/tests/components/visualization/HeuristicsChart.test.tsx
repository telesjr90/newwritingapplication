import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { HeuristicsChart } from '../../../components/visualization/HeuristicsChart';

describe('HeuristicsChart', () => {
  const mockData = {
    labels: ['Usability', 'Efficiency', 'Learnability', 'Satisfaction'],
    datasets: [
      {
        label: 'Score',
        data: [85, 78, 92, 88],
        backgroundColor: [
          'rgba(75, 192, 192, 0.2)',
          'rgba(54, 162, 235, 0.2)',
          'rgba(153, 102, 255, 0.2)',
          'rgba(255, 159, 64, 0.2)'
        ],
        borderColor: [
          'rgba(75, 192, 192, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(153, 102, 255, 1)',
          'rgba(255, 159, 64, 1)'
        ],
        borderWidth: 1
      }
    ]
  };

  beforeEach(() => {
    const mockSelect = vi.fn();
    vi.clearAllMocks();
  });

  it('renders chart with correct data', () => {
    render(<HeuristicsChart data={mockData} />);
    expect(screen.getByTestId('heuristics-chart')).toBeInTheDocument();
  });

  it('displays all heuristic categories', () => {
    render(<HeuristicsChart data={mockData} />);
    mockData.labels.forEach(label => {
      expect(screen.getByText(label)).toBeInTheDocument();
    });
  });

  it('handles empty data gracefully', () => {
    const emptyData = {
      labels: [],
      datasets: [{
        label: 'Score',
        data: [],
        backgroundColor: [],
        borderColor: [],
        borderWidth: 1
      }]
    };

    render(<HeuristicsChart data={emptyData} />);
    expect(screen.getByText('No heuristics data available')).toBeInTheDocument();
  });

  it('applies correct styling', () => {
    render(<HeuristicsChart data={mockData} />);
    const chart = screen.getByTestId('heuristics-chart');
    expect(chart).toHaveClass('rounded-lg shadow-md');
  });

  it('handles click events', () => {
    const onSelect = vi.fn();
    render(<HeuristicsChart data={mockData} onSelect={onSelect} />);
    
    const chart = screen.getByTestId('heuristics-chart');
    fireEvent.click(chart);
    
    expect(onSelect).toHaveBeenCalled();
  });
}); 