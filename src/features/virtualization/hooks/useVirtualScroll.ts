import { useCallback, useMemo, useState } from 'react';
import { ScrollConfig, ScrollProps, ScrollRange } from '@/features/virtualization/types';

export const useVirtualScroll = <T extends unknown>({
  itemHeight,
  containerHeight,
  totalItems,
  overscan = 3,
}: ScrollConfig) => {
  const [scrollTop, setScrollTop] = useState(0);

  const getItemRange = useCallback((scrollPosition: number): ScrollRange => {
    const visibleStartIndex = Math.floor(scrollPosition / itemHeight);
    const visibleEndIndex = Math.min(
      Math.ceil((scrollPosition + containerHeight) / itemHeight),
      totalItems
    );

    return {
      startIndex: Math.max(0, visibleStartIndex - overscan),
      endIndex: Math.min(totalItems, visibleEndIndex + overscan),
      visibleStartIndex,
      visibleEndIndex,
    };
  }, [itemHeight, containerHeight, totalItems, overscan]);

  const range = useMemo(() => getItemRange(scrollTop), [getItemRange, scrollTop]);

  const totalHeight = totalItems * itemHeight;

  const scrollProps: ScrollProps = {
    onScroll: (event: React.UIEvent) => {
      const target = event.target as HTMLDivElement;
      setScrollTop(target.scrollTop);
    },
    style: {
      height: containerHeight,
      overflowY: 'auto',
    },
  };

  const getVirtualItems = useCallback(<T extends { id: string | number }>(items: T[]) => {
    return items.slice(range.startIndex, range.endIndex).map((item, index) => ({
      item,
      index: range.startIndex + index,
      style: {
        position: 'absolute' as const,
        top: (range.startIndex + index) * itemHeight,
        left: 0,
        right: 0,
        height: itemHeight,
      },
    }));
  }, [range, itemHeight]);

  return {
    range,
    scrollProps,
    totalHeight,
    getVirtualItems,
  };
};
