import { TimelineEvent, TimelineSegment } from '@/features/analysis/components/visualization/TimelineRenderer';
import { TimeRange, ViewportConfig } from '@/features/analysis/components/visualization/types';

interface VirtualizedData {
  segments: TimelineSegment[];
  events: TimelineEvent[];
  totalCount: number;
  visibleRange: TimeRange;
}

export class TimelineVirtualizer {
  private segmentCache: Map<string, TimelineSegment>;
  private eventCache: Map<string, TimelineEvent>;
  private bufferFactor: number;
  private minBufferSize: number;
  private maxBufferSize: number;

  constructor(bufferFactor = 0.5, minBufferSize = 10, maxBufferSize = 1000) {
    this.segmentCache = new Map();
    this.eventCache = new Map();
    this.bufferFactor = bufferFactor;
    this.minBufferSize = minBufferSize;
    this.maxBufferSize = maxBufferSize;
  }

  public async getVisibleSegments(
    visibleRange: TimeRange,
    allSegments: TimelineSegment[],
    viewport: ViewportConfig
  ): Promise<VirtualizedData> {
    const bufferedRange = this.calculateBufferedRange(visibleRange);
    const visibleSegments = this.filterVisibleItems(allSegments, bufferedRange);

    // Update cache with new segments
    visibleSegments.forEach(segment => {
      this.segmentCache.set(segment.id, segment);
    });

    // Clean up cache
    this.cleanCache(this.segmentCache, visibleSegments);

    return {
      segments: visibleSegments,
      events: [], // Will be populated by getVisibleEvents
      totalCount: allSegments.length,
      visibleRange: bufferedRange,
    };
  }

  public async getVisibleEvents(
    visibleRange: TimeRange,
    allEvents: TimelineEvent[],
    viewport: ViewportConfig
  ): Promise<VirtualizedData> {
    const bufferedRange = this.calculateBufferedRange(visibleRange);
    const visibleEvents = this.filterVisibleItems(allEvents, bufferedRange);

    // Update cache with new events
    visibleEvents.forEach(event => {
      this.eventCache.set(event.id, event);
    });

    // Clean up cache
    this.cleanCache(this.eventCache, visibleEvents);

    return {
      segments: [], // Will be populated by getVisibleSegments
      events: visibleEvents,
      totalCount: allEvents.length,
      visibleRange: bufferedRange,
    };
  }

  public isItemVisible(
    item: TimelineSegment | TimelineEvent,
    visibleRange: TimeRange
  ): boolean {
    const itemStart = 'startTime' in item ? item.startTime : item.timestamp;
    const itemEnd = 'endTime' in item ? item.endTime : item.timestamp;

    return (
      (itemStart >= visibleRange.startTime &&
        itemStart <= visibleRange.endTime) ||
      (itemEnd >= visibleRange.startTime && itemEnd <= visibleRange.endTime) ||
      (itemStart <= visibleRange.startTime && itemEnd >= visibleRange.endTime)
    );
  }

  private calculateBufferedRange(visibleRange: TimeRange): TimeRange {
    const timespan = visibleRange.endTime - visibleRange.startTime;
    const buffer = timespan * this.bufferFactor;

    return {
      startTime: visibleRange.startTime - buffer,
      endTime: visibleRange.endTime + buffer,
    };
  }

  private filterVisibleItems<T extends TimelineSegment | TimelineEvent>(
    items: T[],
    range: TimeRange
  ): T[] {
    return items.filter(item => this.isItemVisible(item, range));
  }

  private cleanCache<T extends { id: string }>(
    cache: Map<string, T>,
    visibleItems: T[]
  ): void {
    const visibleIds = new Set(visibleItems.map(item => item.id));

    // Remove items that are no longer visible
    for (const [id] of cache) {
      if (!visibleIds.has(id)) {
        cache.delete(id);
      }
    }

    // Ensure cache doesn't exceed maximum size
    if (cache.size > this.maxBufferSize) {
      const entriesToRemove = cache.size - this.maxBufferSize;
      let removed = 0;
      for (const [id] of cache) {
        if (removed >= entriesToRemove) {break;}
        if (!visibleIds.has(id)) {
          cache.delete(id);
          removed++;
        }
      }
    }
  }

  public getCachedSegment(id: string): TimelineSegment | undefined {
    return this.segmentCache.get(id);
  }

  public getCachedEvent(id: string): TimelineEvent | undefined {
    return this.eventCache.get(id);
  }

  public clearCache(): void {
    this.segmentCache.clear();
    this.eventCache.clear();
  }

  public getBufferInfo(): {
    segmentCacheSize: number;
    eventCacheSize: number;
    bufferFactor: number;
  } {
    return {
      segmentCacheSize: this.segmentCache.size,
      eventCacheSize: this.eventCache.size,
      bufferFactor: this.bufferFactor,
    };
  }

  public setBufferFactor(factor: number): void {
    this.bufferFactor = Math.max(0.1, Math.min(factor, 2));
  }

  public setBufferSizeLimits(min: number, max: number): void {
    this.minBufferSize = Math.max(1, min);
    this.maxBufferSize = Math.max(this.minBufferSize, max);
  }
}
