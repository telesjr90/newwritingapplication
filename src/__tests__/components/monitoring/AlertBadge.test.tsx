import { fireEvent, render, screen } from '../core/test-utils';
import React from 'react';
;
import { AlertBadge } from '../../../components/monitoring/AlertBadge';
import { MonitoringEvent } from '../../../types/monitoring';
import { describe, it, expect, vi } from 'vitest';

describe('AlertBadge', () => {
  const mockAlert: MonitoringEvent = {
    type: 'alert',
    data: {
      type: 'high_memory',
      severity: 'critical',
      message: 'High memory usage detected'
    },
    timestamp: Date.now(),
    sessionId: 'test-session'
  };

  const mockDismiss = vi.fn();

  it('renders alert with correct severity styling', () => {
    render(<AlertBadge alert={mockAlert} onDismiss={mockDismiss} />);
    
    const alertElement = screen.getByText('High memory usage detected')
      .closest('div');
    expect(alertElement).toHaveClass('bg-red-100');
    expect(alertElement).toHaveClass('text-red-800');
  });

  it('calls onDismiss when dismiss button is clicked', () => {
    render(<AlertBadge alert={mockAlert} onDismiss={mockDismiss} />);
    
    fireEvent.click(screen.getByRole('button'));
    expect(mockDismiss).toHaveBeenCalled();
  });

  it('formats timestamp correctly', () => {
    render(<AlertBadge alert={mockAlert} onDismiss={mockDismiss} />);
    
    expect(screen.getByText(new Date(mockAlert.timestamp).toLocaleString()))
      .toBeInTheDocument();
  });
}); 