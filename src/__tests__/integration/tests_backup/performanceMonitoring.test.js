"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const MonitoringContext_1 = require("../../contexts/MonitoringContext");
const useMonitoring_1 = require("../../hooks/useMonitoring");
const usePerformanceMonitor_1 = require("../../hooks/usePerformanceMonitor");
describe('Performance Monitoring Integration', () => {
    const TestComponent = () => {
        const { events } = (0, useMonitoring_1.useMonitoring)();
        const { logPerformance } = (0, usePerformanceMonitor_1.usePerformanceMonitor)();
        react_1.default.useEffect(() => {
            logPerformance({
                timeToFirstResult: 100,
                processingTime: 500
            });
        }, [logPerformance]);
        return <div data-testid="event-count">{events.length}</div>;
    };
    it('should track analysis performance metrics', async () => {
        const { getByTestId } = (0, react_2.render)(<MonitoringContext_1.MonitoringProvider>
                <TestComponent />
            </MonitoringContext_1.MonitoringProvider>);
        await (0, react_2.act)(async () => {
            const analyzer = new TextAnalyzer();
            const startTime = performance.now();
            await analyzer.analyze('Sample text');
            const endTime = performance.now();
            expect(getByTestId('event-count').textContent).toBe('2'); // Initial + analysis events
            const events = (0, useMonitoring_1.useMonitoring)().events;
            const performanceEvent = events.find(e => e.type === 'performance');
            expect(performanceEvent).toBeDefined();
            expect(performanceEvent?.data.processingTime).toBeLessThan(endTime - startTime);
        });
    });
    it('should monitor memory usage', async () => {
        const { getByTestId } = (0, react_2.render)(<MonitoringContext_1.MonitoringProvider>
                <TestComponent />
            </MonitoringContext_1.MonitoringProvider>);
        await (0, react_2.act)(async () => {
            // Generate large text to test memory monitoring
            const largeText = 'A'.repeat(1000000);
            const analyzer = new TextAnalyzer();
            const beforeMemory = performance.memory?.usedJSHeapSize;
            await analyzer.analyze(largeText);
            const afterMemory = performance.memory?.usedJSHeapSize;
            const events = (0, useMonitoring_1.useMonitoring)().events;
            const memoryEvent = events.find(e => e.type === 'performance' && e.data.memoryUsage);
            expect(memoryEvent).toBeDefined();
            if (beforeMemory && afterMemory) {
                expect(memoryEvent?.data.memoryUsage).toBeGreaterThan(0);
            }
        });
    });
});
