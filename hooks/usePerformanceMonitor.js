"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.usePerformanceMonitor = void 0;
const react_1 = require("react");
const uuid_1 = require("uuid");
const usePerformanceMonitor = () => {
    const [measurements, setMeasurements] = (0, react_1.useState)([]);
    const startMeasurement = (0, react_1.useCallback)((operation) => {
        const id = (0, uuid_1.v4)();
        const measurement = {
            id,
            operation,
            startTime: performance.now(),
            memory: performance.memory ? {
                usedJSHeapSize: performance.memory.usedJSHeapSize,
                totalJSHeapSize: performance.memory.totalJSHeapSize,
                jsHeapSizeLimit: performance.memory.jsHeapSizeLimit
            } : undefined
        };
        setMeasurements(prev => [...prev, measurement]);
        return id;
    }, []);
    const endMeasurement = (0, react_1.useCallback)((id) => {
        const endTime = performance.now();
        setMeasurements(prev => prev.map(m => {
            if (m.id === id) {
                const duration = endTime - m.startTime;
                return {
                    ...m,
                    endTime,
                    duration,
                    memory: performance.memory ? {
                        usedJSHeapSize: performance.memory.usedJSHeapSize,
                        totalJSHeapSize: performance.memory.totalJSHeapSize,
                        jsHeapSizeLimit: performance.memory.jsHeapSizeLimit
                    } : undefined
                };
            }
            return m;
        }));
    }, []);
    return {
        startMeasurement,
        endMeasurement,
        measurements
    };
};
exports.usePerformanceMonitor = usePerformanceMonitor;
