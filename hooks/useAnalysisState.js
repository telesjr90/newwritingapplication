"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useAnalysisState = useAnalysisState;
const react_1 = require("react");
const AnalysisContext_1 = require("../contexts/AnalysisContext");
const MonitoringContext_1 = require("../contexts/MonitoringContext");
function useAnalysisState(initialOptions) {
    const { analysis, state, startAnalysis, updateAnalysis, setOptions } = (0, AnalysisContext_1.useAnalysis)();
    const { logEvent } = (0, MonitoringContext_1.useMonitoring)();
    const [isProcessing, setIsProcessing] = (0, react_1.useState)(false);
    (0, react_1.useEffect)(() => {
        if (initialOptions) {
            setOptions(initialOptions);
        }
    }, [initialOptions, setOptions]);
    const processText = (0, react_1.useCallback)(async (text) => {
        setIsProcessing(true);
        logEvent('analysis', { action: 'start', textLength: text.length });
        try {
            await startAnalysis(text);
            logEvent('analysis', { action: 'complete' });
        }
        catch (error) {
            logEvent('analysis', { action: 'error', error: error.message });
            throw error;
        }
        finally {
            setIsProcessing(false);
        }
    }, [startAnalysis, logEvent]);
    const updateResults = (0, react_1.useCallback)((newAnalysis) => {
        updateAnalysis(newAnalysis);
        logEvent('analysis', { action: 'update' });
    }, [updateAnalysis, logEvent]);
    return {
        analysis,
        state,
        isProcessing,
        processText,
        updateResults
    };
}
