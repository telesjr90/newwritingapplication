import { act, render } from '../utils/test-utils';
import React from 'react';
;
import { AnalysisController } from '../../components/analysis/AnalysisController';
import { MonitoringProvider } from '../../contexts/MonitoringContext';
import { useMonitoring } from '../../hooks/useMonitoring';
import { usePerformanceMonitor } from '../../hooks/usePerformanceMonitor';

describe('Performance Monitoring Integration', () => {
    const TestComponent = () => {
        const { events } = useMonitoring();
        const { logPerformance } = usePerformanceMonitor();
        
        React.useEffect(() => {
            logPerformance({
                timeToFirstResult: 100,
                processingTime: 500
            });
        }, [logPerformance]);
        
        return <div data-testid="event-count">{events.length}</div>;
    };

    it('should track analysis performance metrics', async () => {
        const { getByTestId } = render(
            <MonitoringProvider>
                <TestComponent />
            </MonitoringProvider>
        );

        await act(async () => {
            const analyzer = new TextAnalyzer();
            const startTime = performance.now();
            await analyzer.analyze('Sample text');
            const endTime = performance.now();

            expect(getByTestId('event-count').textContent).toBe('2'); // Initial + analysis events
            
            const events = useMonitoring().events;
            const performanceEvent = events.find(e => e.type === 'performance');
            expect(performanceEvent).toBeDefined();
            expect(performanceEvent?.data.processingTime).toBeLessThan(endTime - startTime);
        });
    });

    it('should monitor memory usage', async () => {
        const { getByTestId } = render(
            <MonitoringProvider>
                <TestComponent />
            </MonitoringProvider>
        );

        await act(async () => {
            // Generate large text to test memory monitoring
            const largeText = 'A'.repeat(1000000);
            const analyzer = new TextAnalyzer();
            
            const beforeMemory = performance.memory?.usedJSHeapSize;
            await analyzer.analyze(largeText);
            const afterMemory = performance.memory?.usedJSHeapSize;

            const events = useMonitoring().events;
            const memoryEvent = events.find(e => 
                e.type === 'performance' && e.data.memoryUsage
            );
            
            expect(memoryEvent).toBeDefined();
            if (beforeMemory && afterMemory) {
                expect(memoryEvent?.data.memoryUsage).toBeGreaterThan(0);
            }
        });
    });
}); 