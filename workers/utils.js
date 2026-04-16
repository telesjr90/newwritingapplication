"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mergeWorkerResults = exports.splitTextForWorkers = exports.processInWorker = exports.createWorkerMessage = void 0;
const pool_1 = require("./pool");
const config_1 = require("../logging/config");
const monitor_1 = require("../performance/monitor");
let taskIdCounter = 0;
const createWorkerMessage = (text, options = {}) => {
    return {
        id: ++taskIdCounter,
        text,
        options
    };
};
exports.createWorkerMessage = createWorkerMessage;
const processInWorker = async (text, options = {}) => {
    const message = (0, exports.createWorkerMessage)(text, options);
    try {
        monitor_1.performanceMonitor.startMeasurement(`worker-process-${message.id}`);
        const result = await pool_1.workerPool.processTask(message);
        monitor_1.performanceMonitor.endMeasurement(`worker-process-${message.id}`);
        return result;
    }
    catch (error) {
        config_1.logger.error('Worker processing error', {
            error,
            messageId: message.id
        });
        throw error;
    }
};
exports.processInWorker = processInWorker;
const splitTextForWorkers = (text, options = {}) => {
    const chunkSize = options.chunkSize || 50000; // 50KB default
    const chunks = [];
    for (let i = 0; i < text.length; i += chunkSize) {
        chunks.push(text.slice(i, i + chunkSize));
    }
    return chunks;
};
exports.splitTextForWorkers = splitTextForWorkers;
const mergeWorkerResults = (results) => {
    // Implement result merging logic based on your specific needs
    return results.reduce((merged, result) => {
        // Merge logic here
        return merged;
    }, {});
};
exports.mergeWorkerResults = mergeWorkerResults;
