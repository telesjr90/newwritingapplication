"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.usePerformanceMonitoring = void 0;
const react_1 = require("react");
const performance_1 = require("../utils/performance");
const usePerformanceMonitoring = (componentName) => {
    const renderStartTime = (0, react_1.useRef)();
    (0, react_1.useEffect)(() => {
        renderStartTime.current = performance.now();
        return () => {
            if (renderStartTime.current) {
                const renderTime = performance.now() - renderStartTime.current;
                performance_1.performanceMonitor.measureRender(componentName, renderTime);
            }
        };
    });
};
exports.usePerformanceMonitoring = usePerformanceMonitoring;
