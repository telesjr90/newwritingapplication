import React from 'react';
import { usePerformanceMonitoring } from '@/utils/performance/hooks/usePerformanceMonitoring';
import { RenderAnalyzer } from '@/utils/performance/renderAnalyzer';

export interface WithPerformanceMonitoringProps {
    __performanceMetrics?: ReturnType<typeof usePerformanceMonitoring>;
}

export function withPerformanceMonitoring<P extends object>(
    WrappedComponent: React.ComponentType<P>,
    options: {
        componentName?: string;
        enableLogging?: boolean;
    } = {}
) {
    const componentName = options.componentName || WrappedComponent.displayName || WrappedComponent.name;

    const WithPerformanceMonitoringComponent = React.forwardRef<any, P & WithPerformanceMonitoringProps>(
        (props, ref) => {
            const performanceMetrics = usePerformanceMonitoring(componentName);
            const { ProfilerComponent, onRenderCallback } = performanceMetrics;

            React.useEffect(() => {
                if (options.enableLogging) {
                    const intervalId = setInterval(() => {
                        const metrics = performanceMetrics.getMetrics();
                        const analysis = RenderAnalyzer.analyzeRenderMetrics(componentName, metrics);

                        if (analysis.potentialBottlenecks.length > 0) {
                            console.warn(
                                `[Performance Warning] ${componentName}:`,
                                analysis.potentialBottlenecks
                            );

                            const suggestions = RenderAnalyzer.getPerformanceSuggestions(analysis);
                            console.info(
                                `[Performance Suggestions] ${componentName}:`,
                                suggestions
                            );
                        }
                    }, 10000); // Check every 10 seconds

                    return () => clearInterval(intervalId);
                }
            }, []);

            return (
                <ProfilerComponent id={componentName} onRender={onRenderCallback}>
                    <WrappedComponent
                        {...(props as P)}
                        ref={ref}
                        __performanceMetrics={performanceMetrics}
                    />
                </ProfilerComponent>
            );
        }
    );

    WithPerformanceMonitoringComponent.displayName = `WithPerformanceMonitoring(${componentName})`;

    return WithPerformanceMonitoringComponent;
}
