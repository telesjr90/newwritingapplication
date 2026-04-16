import React, { memo, useCallback, useRef } from 'react';
import { performanceMonitor } from '@/components/performance/monitor';
import { logger } from '@/components/logging/config';
import isEqual from 'lodash/isEqual';

interface MemoOptions {
    name?: string;
    debug?: boolean;
    customCompare?: (prev: any, next: any) => boolean;
}

export function memoWithMetrics<P extends object>(
    Component: React.ComponentType<P>,
    options: MemoOptions = {}
): React.MemoExoticComponent<React.ComponentType<P>> {
    const {
        name = Component.displayName || Component.name,
        debug = false,
        customCompare
    } = options;

    const WrappedComponent = (props: P) => {
        const renderCount = useRef(0);
        const measurementId = `${name}-render`;

        // Start performance measurement
        performanceMonitor.startMeasurement(measurementId);

        // Increment render count
        renderCount.current++;

        if (debug) {
            logger.debug(`Rendering ${name}`, {
                renderCount: renderCount.current,
                props
            });
        }

        // Render the component
        const result = <Component {...props} />;

        // End performance measurement
        performanceMonitor.endMeasurement(measurementId);

        return result;
    };

    WrappedComponent.displayName = `MemoizedMetrics(${name})`;

    // Create custom comparison function with metrics
    const compareWithMetrics = (prevProps: P, nextProps: P): boolean => {
        const measurementId = `${name}-compare`;
        performanceMonitor.startMeasurement(measurementId);

        const isEqual = customCompare 
            ? customCompare(prevProps, nextProps)
            : Object.keys(nextProps).every(key => 
                prevProps[key as keyof P] === nextProps[key as keyof P]
            );

        performanceMonitor.endMeasurement(measurementId);

        if (debug && !isEqual) {
            logger.debug(`${name} props changed`, {
                prev: prevProps,
                next: nextProps
            });
        }

        return isEqual;
    };

    return memo(WrappedComponent, compareWithMetrics);
}

// Helper function for creating memoized event handlers
export function useMemoizedCallback<T extends (...args: any[]) => any>(
    callback: T,
    deps: React.DependencyList,
    options: { name?: string; debug?: boolean } = {}
): T {
    const { name = 'callback', debug = false } = options;
    const measurementId = `${name}-callback`;

    return useCallback((...args: Parameters<T>): ReturnType<T> => {
        performanceMonitor.startMeasurement(measurementId);

        if (debug) {
            logger.debug(`Executing ${name}`, { args });
        }

        const result = callback(...args);

        performanceMonitor.endMeasurement(measurementId);
        return result;
    }, deps) as T;
}

// Helper function for deep comparison memoization
export function memoDeep<P extends object>(
    Component: React.ComponentType<P>,
    options: Omit<MemoOptions, 'customCompare'> = {}
): React.MemoExoticComponent<React.ComponentType<P>> {
    return memoWithMetrics(Component, {
        ...options,
        customCompare: isEqual
    });
} 
