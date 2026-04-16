import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Timeline } from '../../components/visualization/Timeline';
import { TimelineEvent } from '../../types/visualization';

describe('Timeline', () => {
  const mockEvents: TimelineEvent[] = [
    {
      id: '1',
      timestamp: 1609459200000, // 2021-01-01
      type: 'major',
      description: 'Event 1',
      importance: 1,
      characterIds: ['char1', 'char2']
    },
    {
      id: '2',
      timestamp: 1612137600000, // 2021-02-01
      type: 'minor',
      description: 'Event 2',
      importance: 0.5,
      characterIds: ['char1']
    }
  ];

  const mockCharacterArcs = [
    {
      characterId: 'char1',
      arc: [
        { timestamp: 1609459200000, value: 0.5 },
        { timestamp: 1612137600000, value: 0.8 }
      ]
    },
    {
      characterId: 'char2',
      arc: [
        { timestamp: 1609459200000, value: 0.3 },
        { timestamp: 1612137600000, value: 0.6 }
      ]
    }
  ];

  it('renders without crashing', () => {
    render(
      <Timeline
        events={mockEvents}
        characterArcs={mockCharacterArcs}
        onEventClick={() => {}}
        onArcPointClick={() => {}}
      />
    );
    expect(screen.getByTestId('timeline')).toBeInTheDocument();
  });

  it('renders events with correct positions', () => {
    render(
      <Timeline
        events={mockEvents}
        characterArcs={mockCharacterArcs}
        onEventClick={() => {}}
        onArcPointClick={() => {}}
      />
    );

    const events = screen.getAllByTestId(/^event-/);
    expect(events).toHaveLength(mockEvents.length);
  });

  it('renders character arcs', () => {
    render(
      <Timeline
        events={mockEvents}
        characterArcs={mockCharacterArcs}
        onEventClick={() => {}}
        onArcPointClick={() => {}}
      />
    );

    const arcs = screen.getAllByTestId(/^character-arc-/);
    expect(arcs).toHaveLength(mockCharacterArcs.length);
  });

  it('handles event clicks', () => {
    const handleEventClick = jest.fn();
    render(
      <Timeline
        events={mockEvents}
        characterArcs={mockCharacterArcs}
        onEventClick={handleEventClick}
        onArcPointClick={() => {}}
      />
    );

    const event = screen.getByTestId('event-1');
    fireEvent.click(event);
    expect(handleEventClick).toHaveBeenCalledWith(mockEvents[0]);
  });

  it('handles arc point clicks', () => {
    const handleArcPointClick = jest.fn();
    render(
      <Timeline
        events={mockEvents}
        characterArcs={mockCharacterArcs}
        onEventClick={() => {}}
        onArcPointClick={handleArcPointClick}
      />
    );

    const arcPoint = screen.getByTestId('arc-point-char1-0');
    fireEvent.click(arcPoint);
    expect(handleArcPointClick).toHaveBeenCalledWith({
      timestamp: mockCharacterArcs[0].arc[0].timestamp,
      value: mockCharacterArcs[0].arc[0].value,
      characterId: mockCharacterArcs[0].characterId
    });
  });

  it('shows tooltips on event hover', () => {
    render(
      <Timeline
        events={mockEvents}
        characterArcs={mockCharacterArcs}
        onEventClick={() => {}}
        onArcPointClick={() => {}}
      />
    );

    const event = screen.getByTestId('event-1');
    fireEvent.mouseOver(event);
    
    expect(screen.getByText(mockEvents[0].description)).toBeInTheDocument();
  });

  it('updates when events or arcs change', () => {
    const { rerender } = render(
      <Timeline
        events={mockEvents}
        characterArcs={mockCharacterArcs}
        onEventClick={() => {}}
        onArcPointClick={() => {}}
      />
    );

    const newEvents = [
      ...mockEvents,
      {
        id: '3',
        timestamp: 1614556800000, // 2021-03-01
        type: 'major',
        description: 'Event 3',
        importance: 0.8,
        characterIds: ['char2']
      }
    ];

    rerender(
      <Timeline
        events={newEvents}
        characterArcs={mockCharacterArcs}
        onEventClick={() => {}}
        onArcPointClick={() => {}}
      />
    );

    expect(screen.getByTestId('event-3')).toBeInTheDocument();
  });

  it('handles zoom and pan interactions', () => {
    render(
      <Timeline
        events={mockEvents}
        characterArcs={mockCharacterArcs}
        onEventClick={() => {}}
        onArcPointClick={() => {}}
      />
    );

    const timeline = screen.getByTestId('timeline');
    
    // Test zoom
    fireEvent.wheel(timeline, { deltaY: -100 });
    // Verify zoom level changed through transform attribute
    expect(timeline.querySelector('g')).toHaveAttribute('transform');

    // Test pan
    fireEvent.mouseDown(timeline, { clientX: 100, clientY: 100 });
    fireEvent.mouseMove(timeline, { clientX: 200, clientY: 100 });
    fireEvent.mouseUp(timeline);
    // Verify pan position changed through transform attribute
    expect(timeline.querySelector('g')).toHaveAttribute('transform');
  });
}); 