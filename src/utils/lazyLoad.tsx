import { lazy, Suspense, ComponentType } from 'react';
import { performanceMonitor } from '@/utils/performance/monitor';
import { logger } from '@/utils/logging/config';

const DefaultLoading = () => (
  <div className="flex items-center justify-center p-4">
    <div className="space-y-2 text-center">
      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-gray-900" />
      <p className="text-sm text-gray-600">Loading...</p>
    </div>
  </div>
);

export function withLazyLoading<P extends object>(
  importFn: () => Promise<{ default: ComponentType<P> }>,
  LoadingComponent: ComponentType = DefaultLoading
): ComponentType<P> {
  const startTime = performance.now();
  const Component = lazy(() =>
    importFn()
      .then((module) => {
        const loadTime = performance.now() - startTime;
        performanceMonitor.trackInteraction('LazyLoad', 'load', loadTime);
        logger.debug('Component loaded', { loadTime });
        return module;
      })
      .catch((error) => {
        const errorTime = performance.now() - startTime;
        performanceMonitor.trackInteraction('LazyLoad', 'error', errorTime);
        logger.error('Component load failed', { error });
        throw error;
      })
  );

  return function WrappedComponent(props: P) {
    return (
      <Suspense fallback={<LoadingComponent />}>
        <Component {...props} />
      </Suspense>
    );
  };
} 
