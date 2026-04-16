import { Box, Card, CardContent, Typography } from '@mui/material';
import React, { useCallback, useRef, useState } from 'react';

export interface ListItem {
  id: string;
  content: string;
  height?: number;
}

export interface VirtualizedListProps {
  items: ListItem[];
  itemHeight?: number;
  containerHeight?: number;
  overscan?: number;
  title?: string;
}

export const VirtualizedList: React.FC<VirtualizedListProps> = ({
  items,
  itemHeight = 50,
  containerHeight = 400,
  overscan = 3,
  title = 'Virtualized List',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [focusedIndex, setFocusedIndex] = useState<number>(-1);

  const handleScroll = useCallback((event: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(event.currentTarget.scrollTop);
  }, []);

  // Calculate visible range
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const visibleCount = Math.ceil(containerHeight / itemHeight) + 2 * overscan;
  const endIndex = Math.min(items.length, startIndex + visibleCount);

  // Get visible items
  const visibleItems = items.slice(startIndex, endIndex);

  // Calculate total height
  const totalHeight = items.length * itemHeight;

  // Calculate offset for visible items
  const offsetY = startIndex * itemHeight;

  // Handle keyboard navigation
  const handleKeyDown = useCallback((event: React.KeyboardEvent<HTMLDivElement>, index: number) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (index < items.length - 1) {
          setFocusedIndex(index + 1);
          // Scroll into view if needed
          const nextItemOffset = (index + 1) * itemHeight;
          if (nextItemOffset > scrollTop + containerHeight) {
            containerRef.current?.scrollTo({
              top: nextItemOffset - containerHeight + itemHeight,
              behavior: 'smooth',
            });
          }
        }
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (index > 0) {
          setFocusedIndex(index - 1);
          // Scroll into view if needed
          const prevItemOffset = (index - 1) * itemHeight;
          if (prevItemOffset < scrollTop) {
            containerRef.current?.scrollTo({
              top: prevItemOffset,
              behavior: 'smooth',
            });
          }
        }
        break;
      case 'Home':
        event.preventDefault();
        setFocusedIndex(0);
        containerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
        break;
      case 'End':
        event.preventDefault();
        setFocusedIndex(items.length - 1);
        containerRef.current?.scrollTo({
          top: totalHeight - containerHeight,
          behavior: 'smooth',
        });
        break;
    }
  }, [items.length, itemHeight, containerHeight, scrollTop, totalHeight]);

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          {title}
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          gutterBottom
          role="status"
          aria-live="polite"
        >
          Showing {items.length} items with virtualization
        </Typography>

        <Box
          ref={containerRef}
          onScroll={handleScroll}
          role="list"
          aria-label={title}
          aria-rowcount={items.length}
          sx={{
            height: containerHeight,
            overflow: 'auto',
            position: 'relative',
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 1,
          }}
        >
          {/* Spacer to maintain scroll height */}
          <Box sx={{ height: totalHeight, position: 'relative' }}>
            {/* Container for visible items */}
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                transform: `translateY(${offsetY}px)`,
              }}
            >
              {visibleItems.map((item, index) => {
                const actualIndex = startIndex + index;
                return (
                  <Box
                    key={item.id}
                    role="listitem"
                    tabIndex={actualIndex === focusedIndex ? 0 : -1}
                    onKeyDown={(e) => handleKeyDown(e, actualIndex)}
                    onFocus={() => setFocusedIndex(actualIndex)}
                    sx={{
                      height: itemHeight,
                      p: 1,
                      borderBottom: '1px solid',
                      borderColor: 'divider',
                      display: 'flex',
                      alignItems: 'center',
                      outline: actualIndex === focusedIndex ? '2px solid primary.main' : 'none',
                      '&:focus': {
                        outline: '2px solid primary.main',
                      },
                    }}
                    data-testid="list-item"
                    aria-posinset={actualIndex + 1}
                    aria-setsize={items.length}
                  >
                    <Typography variant="body2" noWrap>
                      {item.content}
                    </Typography>
                  </Box>
                );
              })}
            </Box>
          </Box>
        </Box>

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ mt: 1, display: 'block' }}
          role="status"
          aria-live="polite"
        >
          Visible range: {startIndex + 1} - {endIndex} of {items.length}
        </Typography>
      </CardContent>
    </Card>
  );
};

export default React.memo(VirtualizedList);
