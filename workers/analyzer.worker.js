"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const textAnalyzer_1 = require("../analysis/textAnalyzer");
const monitor_1 = require("../performance/monitor");
const analyzer = new textAnalyzer_1.TextAnalyzer();
self.onmessage = async (event) => {
    const { id, text, options } = event.data;
    try {
        monitor_1.performanceMonitor.startMeasurement(`analysis-${id}`);
        const result = await analyzer.analyze(text, options);
        monitor_1.performanceMonitor.endMeasurement(`analysis-${id}`);
        const response = {
            id,
            result,
            error: null
        };
        self.postMessage(response);
    }
    catch (error) {
        self.postMessage({
            id,
            result: null,
            error: error.message
        });
    }
};
// Handle worker termination
self.onclose = () => {
    analyzer.cleanup();
};
