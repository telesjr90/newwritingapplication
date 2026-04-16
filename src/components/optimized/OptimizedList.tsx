import React, { Suspense, useMemo } from 'react';
import { FixedSizeList, ListChildComponentProps } from 'react-window';
import { PerformanceMonitor } from '@/components/optimized/utils/performanceMonitor';

export interface ListItem {
  id: string;
  content: any;
  type: string;
  metadata?: Record<string, any>;
}

interface OptimizedListProps {
  items: ListItem[];
  height: number;
  width: number;
  itemHeight: number;
  onItemClick?: (item: ListItem) => void;
  renderItem?: (item: ListItem) => React.ReactNode;
  loadMoreItems?: () => Promise<void>;
  hasMore?: boolean;
}

const DefaultListItem = React.memo(({ item, onClick }: { item: ListItem; onClick?: (item: ListItem) => void }) => (
  <div 
    className="list-item"
    onClick={() => onClick?.(item)}
  >
    {item.type === 'text' ? (
      <span>{String(item.content)}</span>
    ) : (
      <pre>{JSON.stringify(item.content, null, 2)}</pre>
    )}
  </div>
));

const LoadingFallback = () => (
  <div className="loading-fallback">
    Loading...
  </div>
);

const ErrorBoundary = ({ children }: { children: React.ReactNode }) => {
  const [hasError, setHasError] = React.useState(false);

  React.useEffect(() => {
    if (hasError) {
      PerformanceMonitor.recordMetric('list_render_error', 1);
    }
  }, [hasError]);

  if (hasError) {
    return <div className="error-boundary">Error loading content</div>;
  }

  return <>{children}</>;
};

export const OptimizedList: React.FC<OptimizedListProps> = React.memo(({
  items,
  height,
  width,
  itemHeight,
  onItemClick,
  renderItem,
  loadMoreItems,
  hasMore = false,
}) => {
  const startTime = React.useRef(Date.now());

  React.useEffect(() => {
    const renderTime = Date.now() - startTime.current;
    PerformanceMonitor.recordMetric('list_render_time', renderTime);
    return () => {
      PerformanceMonitor.recordMetric('list_cleanup_time', Date.now() - startTime.current);
    };
  }, []);

  const itemCount = useMemo(() => items.length + (hasMore ? 1 : 0), [items.length, hasMore]);

  const Row = React.useCallback(({ index, style }: ListChildComponentProps) => {
    if (index === items.length) {
      if (hasMore && loadMoreItems) {
        loadMoreItems();
        return <div style={style}>Loading more...</div>;
      }
      return null;
    }

    const item = items[index];
    if (!item) {return null;}

    return (
      <div style={style}>
        <ErrorBoundary>
          <Suspense fallback={<LoadingFallback />}>
            {renderItem ? (
              renderItem(item)
            ) : (
              <DefaultListItem item={item} onClick={onItemClick} />
            )}
          </Suspense>
        </ErrorBoundary>
      </div>
    );
  }, [items, renderItem, onItemClick, hasMore, loadMoreItems]);

  const memoizedList = useMemo(() => (
    <FixedSizeList
      height={height}
      width={width}
      itemCount={itemCount}
      itemSize={itemHeight}
    >
      {Row}
    </FixedSizeList>
  ), [height, width, itemCount, itemHeight, Row]);

  return (
    <div className="optimized-list">
      {memoizedList}
    </div>
  );
});

OptimizedList.displayName = 'OptimizedList'; 
