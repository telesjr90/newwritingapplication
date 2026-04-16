import { useState, useEffect, useRef, useCallback } from 'react';

interface LazyLoadOptions {
  threshold?: number;
  root?: Element | null;
  rootMargin?: string;
  onIntersect?: () => void;
  enabled?: boolean;
}

export function useLazyLoad({
  threshold = 0.1,
  root = null,
  rootMargin = '0px',
  onIntersect,
  enabled = true,
}: LazyLoadOptions = {}) {
  const [isIntersecting, setIsIntersecting] = useState(false);
  const [hasIntersected, setHasIntersected] = useState(false);
  const targetRef = useRef<Element | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const cleanup = useCallback(() => {
    if (observerRef.current) {
      observerRef.current.disconnect();
      observerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!enabled) {
      cleanup();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const isElementIntersecting = entry.isIntersecting;
          setIsIntersecting(isElementIntersecting);

          if (isElementIntersecting && !hasIntersected) {
            setHasIntersected(true);
            onIntersect?.();
          }
        });
      },
      {
        threshold,
        root,
        rootMargin,
      }
    );

    observerRef.current = observer;

    const target = targetRef.current;
    if (target) {
      observer.observe(target);
    }

    return cleanup;
  }, [threshold, root, rootMargin, onIntersect, enabled, hasIntersected, cleanup]);

  const setRef = useCallback((node: Element | null) => {
    if (targetRef.current) {
      cleanup();
    }

    if (node) {
      targetRef.current = node;
      if (observerRef.current) {
        observerRef.current.observe(node);
      }
    }
  }, [cleanup]);

  return {
    ref: setRef,
    isIntersecting,
    hasIntersected,
    setHasIntersected,
  };
}

// Helper HOC for components that need lazy loading
export function withLazyLoad<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  options: LazyLoadOptions = {}
) {
  return function WithLazyLoadWrapper(props: P) {
    const { ref, isIntersecting, hasIntersected } = useLazyLoad(options);

    if (!hasIntersected) {
      return <div ref={ref as React.RefCallback<HTMLDivElement>} />;
    }

    return <WrappedComponent {...props} />;
  };
}

// Helper component for lazy loading images
export function LazyImage({
  src,
  alt,
  className,
  onLoad,
  ...props
}: React.ImgHTMLAttributes<HTMLImageElement>) {
  const [loaded, setLoaded] = useState(false);
  const { ref, hasIntersected } = useLazyLoad({
    threshold: 0.01,
    rootMargin: '50px',
  });

  const handleLoad = useCallback((event: React.SyntheticEvent<HTMLImageElement>) => {
    setLoaded(true);
    onLoad?.(event);
  }, [onLoad]);

  return (
    <div
      ref={ref as React.RefCallback<HTMLDivElement>}
      className={`lazy-image-container ${loaded ? 'loaded' : ''} ${className || ''}`}
    >
      {hasIntersected && (
        <img
          src={src}
          alt={alt}
          onLoad={handleLoad}
          className={`lazy-image ${loaded ? 'loaded' : ''}`}
          {...props}
        />
      )}
    </div>
  );
} 