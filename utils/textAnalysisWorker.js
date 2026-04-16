"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const textAnalysis_1 = require("./textAnalysis");
self.onmessage = async (event) => {
    try {
        const { type, payload } = event.data;
        if (type === 'analyze') {
            const result = await (0, textAnalysis_1.analyzeText)(payload);
            self.postMessage({ type: 'complete', payload: result });
        }
    }
    catch (error) {
        self.postMessage({
            type: 'error',
            payload: error instanceof Error ? error.message : 'Unknown error occurred'
        });
    }
};
