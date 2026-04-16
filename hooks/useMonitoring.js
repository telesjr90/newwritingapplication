"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useMonitoring = useMonitoring;
const react_1 = require("react");
const monitoring_1 = require("../services/monitoring");
function useMonitoring({ componentName, trackEvents = true, trackMetrics = true, trackErrors = true }) {
    (0, react_1.useEffect)(() => {
        // Log component mount
        monitoring_1.monitoring.logEvent('component_mounted', { componentName });
        return () => {
            monitoring_1.monitoring.logEvent('component_unmounted', { componentName });
        };
    }, [componentName]);
    const logComponentEvent = (eventName, data) => {
        if (trackEvents) {
            monitoring_1.monitoring.logEvent(`${componentName}_${eventName}`, data);
        }
    };
    const logComponentError = (error, context) => {
        if (trackErrors) {
            monitoring_1.monitoring.logError(`${componentName}_error`, error);
        }
    };
    const logComponentMetric = (name, value) => {
        if (trackMetrics) {
            monitoring_1.monitoring.logMetrics(`${componentName}_${name}`, {
                value,
                timestamp: Date.now()
            });
        }
    };
    return {
        logEvent: logComponentEvent,
        logError: logComponentError,
        logMetric: logComponentMetric
    };
}
