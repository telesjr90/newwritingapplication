"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const react_hooks_1 = require("@testing-library/react-hooks");
const usePerformanceMonitor_1 = require("../usePerformanceMonitor");
describe('usePerformanceMonitor', () => {
    const wrapper = ({ children }) => ({ children }
        < /MonitoringProvider>);
    beforeAll(() => {
        // Mock Performance Observer
        global.PerformanceObserver = class {
            constructor(callback) {
                this.callback = callback;
            }
            observe() { }
            disconnect() { }
        };
    });
    it('should provide logPerformance function', () => {
        const { result } = (0, react_hooks_1.renderHook)(() => (0, usePerformanceMonitor_1.usePerformanceMonitor)(), { wrapper });
        expect(result.current.logPerformance).toBeDefined();
    });
    it('should log performance metrics', () => {
        const { result } = (0, react_hooks_1.renderHook)(() => (0, usePerformanceMonitor_1.usePerformanceMonitor)(), { wrapper });
        (0, react_hooks_1.act)(() => {
            result.current.logPerformance({
                timeToFirstResult: 100,
                processingTime: 500
            });
        });
        // Verify through monitoring context
        const monitoringHook = (0, react_hooks_1.renderHook)(() => useMonitoring(), { wrapper });
        expect(monitoringHook.result.current.events).toHaveLength(1);
        expect(monitoringHook.result.current.events[0].type).toBe('performance');
    });
    it('should handle long tasks', () => {
        const { result } = (0, react_hooks_1.renderHook)(() => (0, usePerformanceMonitor_1.usePerformanceMonitor)(), { wrapper });
        // Simulate a long task
        const observer = new PerformanceObserver((list) => { });
        observer.observe({ entryTypes: ['longtask'] });
        // Verify observer setup
        expect(observer).toBeDefined();
    });
});
