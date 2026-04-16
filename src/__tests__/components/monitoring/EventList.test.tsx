import { fireEvent, render, screen } from '../core/test-utils';
import React from 'react';
;
import { EventList } from '../../../components/monitoring/EventList';
import { MonitoringEvent } from '../../../types/monitoring';
import { describe, it, expect, vi } from 'vitest';

describe('EventList', () => {
  const mockEvents: MonitoringEvent[] = [
    {
      type: 'error',
      data: { message: 'Test error' },
      timestamp: Date.now() - 1000,
      sessionId: 'test-session'
    },
    {
      type: 'info',
      data: { message: 'Test info' },
      timestamp: Date.now(),
      sessionId: 'test-session'
    }
  ];

  const mockClear = vi.fn();

  it('renders list of events', () => {
    render(<EventList events={mockEvents} onClear={mockClear} />);

    expect(screen.getByText('Test error')).toBeInTheDocument();
    expect(screen.getByText('Test info')).toBeInTheDocument();
  });

  it('formats timestamps correctly', () => {
    render(<EventList events={mockEvents} onClear={mockClear} />);

    mockEvents.forEach(event => {
      expect(screen.getByText(new Date(event.timestamp).toLocaleString())).toBeInTheDocument();
    });
  });

  it('calls onClear when clear button is clicked', () => {
    render(<EventList events={mockEvents} onClear={mockClear} />);

    fireEvent.click(screen.getByText('Clear Events'));
    expect(mockClear).toHaveBeenCalled();
  });

  it('handles empty event list', () => {
    render(<EventList events={[]} onClear={mockClear} />);
    
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
  });
}); 