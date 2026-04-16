"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useObservability = useObservability;
const react_1 = require("react");
const logging_1 = require("../services/logging");
const tracing_1 = require("../services/tracing");
const metrics_1 = require("../services/metrics");
function useObservability({ componentName, enableTracing = true, enableMetrics = true }) {
    const startOperation = (0, react_1.useCallback)((operationName) => {
        const spanId = enableTracing ? tracing_1.tracing.startSpan(`${componentName}.${operationName}`) : undefined;
        if (enableMetrics) {
            metrics_1.metrics.recordMetric('app_user_actions', 1, {
                action: operationName,
                component: componentName
            });
        }
        return spanId;
    }, [componentName, enableTracing, enableMetrics]);
    const endOperation = (0, react_1.useCallback)((spanId, error) => {
        if (spanId && enableTracing) {
            tracing_1.tracing.endSpan(spanId, error);
        }
        if (error) {
            logging_1.logging.error(`Operation failed in ${componentName}`, {
                error: error.message,
                stack: error.stack
            });
        }
    }, [componentName, enableTracing]);
    const logEvent = (0, react_1.useCallback)((level, message, context) => {
        logging_1.logging[level](`[${componentName}] ${message}`, context);
    }, [componentName]);
    const measurePerformance = (0, react_1.useCallback)((name, fn) => {
        const start = performance.now();
        const result = fn();
        const duration = performance.now() - start;
        if (enableMetrics) {
            metrics_1.metrics.recordMetric('app_performance_timing', duration, {
                type: 'custom',
                component: `${componentName}.${name}`
            });
        }
        return result;
    }, [componentName, enableMetrics]);
    return {
        startOperation,
        endOperation,
        logEvent,
        measurePerformance
    };
}
