import { fireEvent, render, screen, waitFor } from '../core/test-utils';
import React from 'react';
;
import { MonitoringDashboard } from '../../../components/monitoring/MonitoringDashboard';
import { monitoring } from '../../../services/monitoring';
import { MonitoringEvent } from '../../../types/monitoring';
import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock dependencies
vi.mock('../../../services/monitoring');
vi.mock('../../../hooks/usePerformanceMonitor', () => ({
  usePerformanceMonitor: vi.fn()
}));

// Mock Chart.js
vi.mock('react-chartjs-2', () => ({
  Line: () => <div data-testid="line-chart" />,
  Bar: () => <div data-testid="bar-chart" />
}));

describe('MonitoringDashboard', () => {
  const mockEvents: MonitoringEvent[] = [
    {
      type: 'error',
      data: { message: 'Test error' },
      timestamp: Date.now(),
      sessionId: 'test-session'
    },
    {
      type: 'metric',
      data: { name: 'memory_usage', value: 0.8 },
      timestamp: Date.now(),
      sessionId: 'test-session'
    },
    {
      type: 'alert',
      data: { 
        type: 'high_memory',
        severity: 'high',
        message: 'High memory usage'
      },
      timestamp: Date.now(),
      sessionId: 'test-session'
    }
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    (monitoring.getEvents as ReturnType<typeof vi.fn>).mockReturnValue(mockEvents);
  });

  it('renders overview tab by default', () => {
    render(<MonitoringDashboard />);
    
    expect(screen.getByText('Total Events')).toBeInTheDocument();
    expect(screen.getByText('Error Rate')).toBeInTheDocument();
    expect(screen.getByText('Active Alerts')).toBeInTheDocument();
  });

  it('switches between tabs', () => {
    render(<MonitoringDashboard />);
    
    fireEvent.click(screen.getByText('Events'));
    expect(screen.getByText('Event Log')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Metrics'));
    expect(screen.getByText('System Metrics')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Alerts'));
    expect(screen.getByText('High memory usage')).toBeInTheDocument();
  });

  it('calculates metrics correctly', () => {
    render(<MonitoringDashboard />);
    
    // Error rate should be 1/3 = 33.3%
    expect(screen.getByText('33.3%')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument(); // Active alerts
  });

  it('subscribes to monitoring events', () => {
    render(<MonitoringDashboard />);
    
    expect(monitoring.subscribe).toHaveBeenCalled();
  });

  it('handles event clearing', () => {
    render(<MonitoringDashboard />);
    
    fireEvent.click(screen.getByText('Events'));
    fireEvent.click(screen.getByText('Clear Events'));

    expect(screen.queryByText('Test error')).not.toBeInTheDocument();
  });
}); 