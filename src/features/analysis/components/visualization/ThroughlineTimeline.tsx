import { Throughline } from '@/types/throughline';
import React, { useEffect, useRef } from 'react';
import { DataSet } from 'vis-data';
import { Timeline, TimelineItem, TimelineOptions } from 'vis-timeline';

interface ThroughlineTimelineProps {
  throughlines: Throughline[];
  connections: Array<{
    source: string;
    target: string[];
    type: string[];
  }>;
  onThroughlineClick?: (id: string) => void;
}

interface TimelinePoint extends TimelineItem {
  group?: string;
  className?: string;
}

interface TimelineEvent {
  items: string[];
  event: Event;
  time: Date;
  what: string;
  item: string | null;
  group: string | null;
}

export const ThroughlineTimeline: React.FC<ThroughlineTimelineProps> = ({
  throughlines,
  connections,
  onThroughlineClick,
}) => {
  const timelineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!timelineRef.current) {
      return;
    }

    // Create items from throughlines and their points
    const items = new DataSet<TimelinePoint>(
      throughlines.flatMap(t =>
        t.points.map(p => ({
          id: p.id,
          content: p.title,
          start: new Date(p.position * 100000), // Convert normalized position back to timestamp
          group: t.id,
          className: `type-${p.type}`,
        }))
      )
    );

    // Create groups from throughlines
    const groups = new DataSet(
      throughlines.map(t => ({
        id: t.id,
        content: t.title,
        className: `group-${t.type}`,
      }))
    );

    const options: TimelineOptions = {
      height: '100%',
      verticalScroll: true,
      zoomKey: 'ctrlKey',
      orientation: 'top',
      stack: true,
      stackSubgroups: true,
      showMajorLabels: true,
      showMinorLabels: true,
      zoomMin: 1000 * 60 * 60, // 1 hour
      zoomMax: 1000 * 60 * 60 * 24 * 31 * 3, // 3 months
    };

    const timeline = new Timeline(timelineRef.current, items, groups, options);

    timeline.on('select', (params: TimelineEvent) => {
      if (params.items?.length && onThroughlineClick) {
        onThroughlineClick(params.items[0]);
      }
    });

    return () => {
      timeline.destroy();
    };
  }, [throughlines, connections, onThroughlineClick]);

  return (
    <div
      ref={timelineRef}
      style={{ height: '100%', width: '100%' }}
      className="rounded-lg border bg-white shadow-sm"
    />
  );
};
