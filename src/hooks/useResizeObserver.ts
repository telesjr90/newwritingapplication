import { useEffect, useRef } from 'react';

export function useResizeObserver(
    elementRef: React.RefObject<Element>,
    callback: (entry: ResizeObserverEntry) => void
): void {
    const observer = useRef<ResizeObserver | null>(null);

    useEffect(() => {
        const element = elementRef.current;
        if (!element) {return;}

        observer.current = new ResizeObserver((entries) => {
            if (entries[0]) {
                callback(entries[0]);
            }
        });

        observer.current.observe(element);

        return () => {
            if (observer.current) {
                observer.current.disconnect();
            }
        };
    }, [elementRef, callback]);
} 