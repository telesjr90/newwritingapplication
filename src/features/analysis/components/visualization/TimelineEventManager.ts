import { TimelineEvent, TimelineSegment } from '@/features/analysis/components/visualization/TimelineRenderer';
import {
  TimelineInteractions,
  TimelineState,
  TimelineUpdate,
  TimeRange,
} from '@/features/analysis/components/visualization/types';

type EventHandler = (event: TimelineUpdate) => void;

export class TimelineEventManager {
  private subscribers: Set<EventHandler>;
  private interactions: TimelineInteractions;
  private state: TimelineState;
  private selectedItems: Set<string>;
  private hoveredItem: string | null;
  private lastInteraction: number;
  private debounceTimeout: number | null;

  constructor(interactions: TimelineInteractions) {
    this.subscribers = new Set();
    this.interactions = interactions;
    this.selectedItems = new Set();
    this.hoveredItem = null;
    this.lastInteraction = Date.now();
    this.debounceTimeout = null;
    this.state = {
      currentRange: { startTime: 0, endTime: 0 },
      scale: 1,
      isDragging: false,
    };
  }

  public subscribe(handler: EventHandler): () => void {
    this.subscribers.add(handler);
    return () => this.subscribers.delete(handler);
  }

  public handleSegmentClick(segment: TimelineSegment): void {
    if (this.interactions.onSegmentClick) {
      this.interactions.onSegmentClick(segment.id);
    }

    if (this.selectedItems.has(segment.id)) {
      this.selectedItems.delete(segment.id);
    } else {
      this.selectedItems.add(segment.id);
    }

    this.notifySubscribers({
      type: 'selection',
      payload: {
        selectedIds: Array.from(this.selectedItems),
        lastSelected: segment.id,
      },
    });
  }

  public handleEventClick(event: TimelineEvent): void {
    if (this.interactions.onEventClick) {
      this.interactions.onEventClick(event.id);
    }

    if (this.selectedItems.has(event.id)) {
      this.selectedItems.delete(event.id);
    } else {
      this.selectedItems.add(event.id);
    }

    this.notifySubscribers({
      type: 'selection',
      payload: {
        selectedIds: Array.from(this.selectedItems),
        lastSelected: event.id,
      },
    });
  }

  public handleRangeChange(range: TimeRange): void {
    this.state.currentRange = range;

    if (this.interactions.onRangeChange) {
      this.debounceCallback(() => {
        this.interactions.onRangeChange?.(range);
      });
    }

    this.notifySubscribers({
      type: 'range',
      payload: range,
    });
  }

  public handleScaleChange(scale: number): void {
    this.state.scale = scale;

    if (this.interactions.onScaleChange) {
      this.debounceCallback(() => {
        this.interactions.onScaleChange?.(scale);
      });
    }

    this.notifySubscribers({
      type: 'scale',
      payload: scale,
    });
  }

  public handleHover(itemId: string | null): void {
    if (this.hoveredItem === itemId) {return;}

    this.hoveredItem = itemId;
    this.notifySubscribers({
      type: 'selection',
      payload: {
        hoveredId: itemId,
      },
    });
  }

  public handleDragStart(): void {
    this.state.isDragging = true;
    this.notifySubscribers({
      type: 'selection',
      payload: {
        isDragging: true,
      },
    });
  }

  public handleDragEnd(): void {
    this.state.isDragging = false;
    this.notifySubscribers({
      type: 'selection',
      payload: {
        isDragging: false,
      },
    });
  }

  public getState(): TimelineState {
    return { ...this.state };
  }

  public getSelectedItems(): Set<string> {
    return new Set(this.selectedItems);
  }

  public getHoveredItem(): string | null {
    return this.hoveredItem;
  }

  public clearSelection(): void {
    this.selectedItems.clear();
    this.notifySubscribers({
      type: 'selection',
      payload: {
        selectedIds: [],
      },
    });
  }

  public setInteractions(interactions: TimelineInteractions): void {
    this.interactions = interactions;
  }

  private notifySubscribers(update: TimelineUpdate): void {
    this.lastInteraction = Date.now();
    this.subscribers.forEach(handler => handler(update));
  }

  private debounceCallback(callback: () => void, delay = 100): void {
    if (this.debounceTimeout !== null) {
      window.clearTimeout(this.debounceTimeout);
    }

    this.debounceTimeout = window.setTimeout(() => {
      callback();
      this.debounceTimeout = null;
    }, delay);
  }

  public destroy(): void {
    this.subscribers.clear();
    if (this.debounceTimeout !== null) {
      window.clearTimeout(this.debounceTimeout);
    }
  }
}
