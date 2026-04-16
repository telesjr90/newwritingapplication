import { ComponentMetrics } from '@/utils/performance/hooks/usePerformanceMonitoring';

export interface RenderAnalysis {
    componentName: string;
    averageRenderTime: number;
    totalRenderCount: number;
    unnecessaryRenderCount: number;
    longestRender: number;
    potentialBottlenecks: string[];
}

export class RenderAnalyzer {
    private static RENDER_TIME_THRESHOLD = 16; // ~60fps threshold in ms
    private static UNNECESSARY_RENDER_THRESHOLD = 0.1; // 0.1ms threshold for unnecessary renders

    public static analyzeRenderMetrics(
        componentName: string,
        metrics: ComponentMetrics[]
    ): RenderAnalysis {
        if (!metrics.length) {
            return {
                componentName,
                averageRenderTime: 0,
                totalRenderCount: 0,
                unnecessaryRenderCount: 0,
                longestRender: 0,
                potentialBottlenecks: [],
            };
        }

        const renderTimes = metrics.map(m => m.actualDuration);
        const averageRenderTime = renderTimes.reduce((a, b) => a + b, 0) / renderTimes.length;
        const longestRender = Math.max(...renderTimes);

        const unnecessaryRenders = metrics.filter(
            m => m.phase === 'update' && m.actualDuration < this.UNNECESSARY_RENDER_THRESHOLD
        );

        const bottlenecks: string[] = [];

        // Check for slow renders
        if (averageRenderTime > this.RENDER_TIME_THRESHOLD) {
            bottlenecks.push(`High average render time (${averageRenderTime.toFixed(2)}ms)`);
        }

        // Check for frequent updates
        if (metrics.filter(m => m.phase === 'update').length > metrics.length * 0.8) {
            bottlenecks.push('Frequent updates - Consider using React.memo or useMemo');
        }

        // Check for render time regression
        const recentRenders = metrics.slice(-5);
        const recentAverage = recentRenders.reduce((sum, m) => sum + m.actualDuration, 0) / recentRenders.length;
        if (recentAverage > averageRenderTime * 1.5) {
            bottlenecks.push('Recent render time regression detected');
        }

        // Check for unnecessary renders
        if (unnecessaryRenders.length > metrics.length * 0.3) {
            bottlenecks.push('High number of potentially unnecessary renders');
        }

        return {
            componentName,
            averageRenderTime,
            totalRenderCount: metrics.length,
            unnecessaryRenderCount: unnecessaryRenders.length,
            longestRender,
            potentialBottlenecks: bottlenecks,
        };
    }

    public static getPerformanceSuggestions(analysis: RenderAnalysis): string[] {
        const suggestions: string[] = [];

        if (analysis.averageRenderTime > this.RENDER_TIME_THRESHOLD) {
            suggestions.push(
                'Consider breaking down the component into smaller pieces',
                'Use React.memo for expensive computations',
                'Implement virtualization for long lists'
            );
        }

        if (analysis.unnecessaryRenderCount > analysis.totalRenderCount * 0.3) {
            suggestions.push(
                'Implement shouldComponentUpdate or React.memo',
                'Check dependency arrays in useEffect/useMemo/useCallback',
                'Consider using useMemo for expensive computations'
            );
        }

        if (analysis.longestRender > this.RENDER_TIME_THRESHOLD * 3) {
            suggestions.push(
                'Consider using web workers for heavy computations',
                'Implement code splitting for heavy components',
                'Optimize or debounce expensive operations'
            );
        }

        return suggestions;
    }
}
