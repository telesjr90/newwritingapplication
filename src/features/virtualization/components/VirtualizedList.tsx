import React, { memo, useMemo } from 'react';
import { usePerformanceTracking } from '@/features/virtualization/hooks/usePerformanceTracking';
import { useVirtualScroll } from '@/features/virtualization/hooks/useVirtualScroll';

interface VirtualizedListProps<T extends { id: string | number }> {
  items: T[];
  renderItem: (item: T) => React.ReactNode;
  itemHeight: number;
  containerHeight: number;
  overscan?: number;
  className?: string;
}

const MemoizedItem = memo(<T extends { id: string | number }>({
  item,
  renderItem
}: {
  item: T;
  renderItem: (item: T) => React.ReactNode;
}) => renderItem(item));

export function VirtualizedList<T extends { id: string | number }>({
  items,
  renderItem,
  itemHeight,
  containerHeight,
  overscan = 3,
  className,
}: VirtualizedListProps<T>) {
  const {
    range,
    scrollProps,
    totalHeight,
    getVirtualItems,
  } = useVirtualScroll<T>({
    itemHeight,
    containerHeight,
    totalItems: items.length,
    overscan,
  });

  const { startMeasurement, endMeasurement, trackVisibleItems } = usePerformanceTracking('VirtualizedList');

  const virtualItems = useMemo(() => {
    const startTime = startMeasurement();
    const result = getVirtualItems(items);
    endMeasurement(startTime, 'renderTime');
    trackVisibleItems(result.length);
    return result;
  }, [items, getVirtualItems, startMeasurement, endMeasurement, trackVisibleItems]);

  const handleScroll = (event: React.UIEvent) => {
    const startTime = startMeasurement();
    scrollProps.onScroll(event);
    endMeasurement(startTime, 'scrollTime');
  };

  return (
    <div
      {...scrollProps}
      onScroll={handleScroll}
      className={className}
    >
      <div
        style={{
          position: 'relative',
          height: totalHeight,
          width: '100%',
        }}
      >
        {virtualItems.map(({ item, index, style }) => (
          <div key={item.id} style={style}>
            <MemoizedItem item={item} renderItem={renderItem} />
          </div>
        ))}
      </div>
    </div>
  );
}
