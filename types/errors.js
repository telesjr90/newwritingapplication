"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CognitiveAnalysisError = exports.AnalysisError = void 0;
exports.isCognitiveAnalysisError = isCognitiveAnalysisError;
class AnalysisError extends Error {
    constructor(message, details) {
        super(message);
        this.details = details;
        this.name = 'AnalysisError';
    }
}
exports.AnalysisError = AnalysisError;
class CognitiveAnalysisError extends AnalysisError {
    constructor(message, details) {
        super(message, {
            ...details,
            code: details.code || 'COGNITIVE_ANALYSIS_ERROR'
        });
        this.name = 'CognitiveAnalysisError';
    }
}
exports.CognitiveAnalysisError = CognitiveAnalysisError;
function isCognitiveAnalysisError(error) {
    return error instanceof CognitiveAnalysisError;
}
