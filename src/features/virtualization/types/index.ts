export interface ScrollConfig {
  itemHeight: number;
  containerHeight: number;
  totalItems: number;
  overscan?: number;
}

export interface ScrollRange {
  startIndex: number;
  endIndex: number;
  visibleStartIndex: number;
  visibleEndIndex: number;
}

export interface ScrollProps {
  onScroll: (event: React.UIEvent) => void;
  style: {
    height: number;
    overflowY: 'auto';
  };
}

export interface PerformanceMetrics {
  renderTime: number;
  scrollTime: number;
  visibleItems: number;
}

export interface VirtualItem<T> {
  item: T;
  index: number;
  style: {
    position: 'absolute';
    top: number;
    left: 0;
    right: 0;
    height: number;
  };
}
