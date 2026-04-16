import React, { useCallback, useEffect, useRef, useState } from 'react';
import { TimelineEventManager } from '@/features/analysis/components/visualization/TimelineEventManager';
import {
  TimelineEvent,
  TimelineRenderer,
  TimelineSegment,
} from '@/features/analysis/components/visualization/TimelineRenderer';
import { TimelineVirtualizer } from '@/features/analysis/components/visualization/TimelineVirtualizer';
import {
  TimelineInteractions,
  TimelineOptions,
  TimelineState,
  TimeRange,
  ViewportConfig,
} from '@/features/analysis/components/visualization/types';

interface StoryTimelineProps {
  segments: TimelineSegment[];
  events: TimelineEvent[];
  initialRange?: TimeRange;
  interactions?: TimelineInteractions;
  options?: TimelineOptions;
  className?: string;
}

export const StoryTimeline: React.FC<StoryTimelineProps> = ({
  segments,
  events,
  initialRange,
  interactions = {},
  options = {},
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<TimelineRenderer | null>(null);
  const virtualizerRef = useRef<TimelineVirtualizer | null>(null);
  const eventManagerRef = useRef<TimelineEventManager | null>(null);
  const [state, setState] = useState<TimelineState>({
    currentRange: initialRange || {
      startTime: Math.min(
        ...segments.map(s => s.startTime),
        ...events.map(e => e.timestamp)
      ),
      endTime: Math.max(
        ...segments.map(s => s.endTime),
        ...events.map(e => e.timestamp)
      ),
    },
    scale: 1,
    isDragging: false,
  });

  // Initialize components
  useEffect(() => {
    if (!canvasRef.current) {return;}

    // Initialize renderer
    rendererRef.current = new TimelineRenderer(canvasRef.current);

    // Initialize virtualizer
    virtualizerRef.current = new TimelineVirtualizer();

    // Initialize event manager
    eventManagerRef.current = new TimelineEventManager(interactions);
    const unsubscribe = eventManagerRef.current.subscribe(handleTimelineUpdate);

    // Initial render
    handleResize();
    renderTimeline();

    return () => {
      unsubscribe();
      eventManagerRef.current?.destroy();
    };
  }, []);

  // Handle window resize
  useEffect(() => {
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleResize = useCallback(() => {
    if (!canvasRef.current || !rendererRef.current) {return;}

    const { width, height } = canvasRef.current.getBoundingClientRect();
    canvasRef.current.width = width * window.devicePixelRatio;
    canvasRef.current.height = height * window.devicePixelRatio;

    renderTimeline();
  }, []);

  const handleTimelineUpdate = useCallback(
    async (update: { type: string; payload: any }) => {
      switch (update.type) {
        case 'range':
          setState(prev => ({ ...prev, currentRange: update.payload }));
          break;
        case 'scale':
          setState(prev => ({ ...prev, scale: update.payload }));
          break;
        case 'selection':
          // Handle selection updates if needed
          break;
      }
      renderTimeline();
    },
    []
  );

  const renderTimeline = useCallback(async () => {
    if (!canvasRef.current || !rendererRef.current || !virtualizerRef.current)
      {return;}

    const viewport: ViewportConfig = {
      visibleRange: state.currentRange,
      width: canvasRef.current.width,
      height: canvasRef.current.height,
      padding: {
        top: 20,
        right: 20,
        bottom: 20,
        left: 20,
      },
    };

    // Get virtualized data
    const virtualizedSegments = await virtualizerRef.current.getVisibleSegments(
      state.currentRange,
      segments,
      viewport
    );
    const virtualizedEvents = await virtualizerRef.current.getVisibleEvents(
      state.currentRange,
      events,
      viewport
    );

    // Generate timeline markers
    const markers = generateTimelineMarkers(state.currentRange, state.scale);

    // Render timeline
    rendererRef.current.render({
      segments: virtualizedSegments.segments,
      events: virtualizedEvents.events,
      markers,
      viewport,
    });
  }, [state.currentRange, state.scale, segments, events]);

  const generateTimelineMarkers = useCallback(
    (range: TimeRange, scale: number) => {
      const timespan = range.endTime - range.startTime;
      const markerCount = Math.ceil(10 * scale);
      const markerInterval = timespan / markerCount;

      return Array.from({ length: markerCount + 1 }, (_, i) => {
        const timestamp = range.startTime + i * markerInterval;
        return {
          timestamp,
          label: new Date(timestamp).toLocaleString(),
          type: i % 2 === 0 ? 'major' : 'minor',
        };
      });
    },
    []
  );

  const handleCanvasClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!rendererRef.current || !eventManagerRef.current) {return;}

      const rect = canvasRef.current!.getBoundingClientRect();
      const x = (e.clientX - rect.left) * window.devicePixelRatio;
      const y = (e.clientY - rect.top) * window.devicePixelRatio;

      // Get clicked time
      const clickedTime = rendererRef.current.getTimeAtPosition(x);

      // Find clicked items (implement this based on your needs)
      const clickedSegment = segments.find(
        s => s.startTime <= clickedTime && s.endTime >= clickedTime
      );
      const clickedEvent = events.find(
        e => Math.abs(e.timestamp - clickedTime) < 1000 // 1-second threshold
      );

      if (clickedSegment) {
        eventManagerRef.current.handleSegmentClick(clickedSegment);
      } else if (clickedEvent) {
        eventManagerRef.current.handleEventClick(clickedEvent);
      }
    },
    [segments, events]
  );

  return (
    <div className={`story-timeline ${className}`}>
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        className="w-full h-full"
        style={{ cursor: state.isDragging ? 'grabbing' : 'grab' }}
      />
    </div>
  );
};
