import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useResizeObserver } from '@/components/hooks/useResizeObserver';
import { logger } from '@/components/logging/config';
import { performanceMonitor } from '@/components/performance/monitor';

interface VirtualizedListProps<T> {
    items: T[];
    renderItem: (item: T, index: number) => React.ReactNode;
    itemHeight: number;
    overscan?: number;
    className?: string;
    onScroll?: (scrollTop: number) => void;
}

export function VirtualizedList<T>({
    items,
    renderItem,
    itemHeight,
    overscan = 3,
    className = '',
    onScroll
}: VirtualizedListProps<T>): React.ReactElement {
    const containerRef = useRef<HTMLDivElement>(null);
    const [visibleRange, setVisibleRange] = useState({ start: 0, end: 0 });
    const [containerHeight, setContainerHeight] = useState(0);
    const totalHeight = items.length * itemHeight;

    const measurementId = 'virtualized-list-render';

    // Update container height on resize
    const onResize = useCallback((entry: ResizeObserverEntry) => {
        setContainerHeight(entry.contentRect.height);
    }, []);

    useResizeObserver(containerRef, onResize);

    // Calculate visible range based on scroll position
    const calculateRange = useCallback(() => {
        if (!containerRef.current) {return;}

        const { scrollTop } = containerRef.current;
        const viewportHeight = containerHeight;

        const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
        const endIndex = Math.min(
            items.length,
            Math.ceil((scrollTop + viewportHeight) / itemHeight) + overscan
        );

        setVisibleRange({ start: startIndex, end: endIndex });
        onScroll?.(scrollTop);
    }, [containerHeight, itemHeight, items.length, overscan, onScroll]);

    // Handle scroll events
    const handleScroll = useCallback(() => {
        performanceMonitor.startMeasurement(measurementId);
        requestAnimationFrame(calculateRange);
        performanceMonitor.endMeasurement(measurementId);
    }, [calculateRange]);

    // Initialize visible range
    useEffect(() => {
        calculateRange();
    }, [calculateRange, items]);

    // Log performance metrics
    useEffect(() => {
        const visibleItems = visibleRange.end - visibleRange.start;
        logger.debug('Virtualized list metrics', {
            totalItems: items.length,
            visibleItems,
            overscan,
            renderTime: performanceMonitor.getLastMeasurement(measurementId)
        });
    }, [items.length, visibleRange, overscan]);

    const visibleItems = items.slice(visibleRange.start, visibleRange.end);
    const offsetY = visibleRange.start * itemHeight;

    return (
        <div
            ref={containerRef}
            className={`overflow-auto relative ${className}`}
            onScroll={handleScroll}
            style={{ height: '100%' }}
        >
            <div
                style={{
                    height: totalHeight,
                    position: 'relative'
                }}
            >
                <div
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        transform: `translateY(${offsetY}px)`
                    }}
                >
                    {visibleItems.map((item, index) => (
                        <div
                            key={visibleRange.start + index}
                            style={{ height: itemHeight }}
                        >
                            {renderItem(item, visibleRange.start + index)}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
} 
