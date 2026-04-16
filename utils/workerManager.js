"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createWorker = createWorker;
class TextAnalysisWorker {
    constructor(onMessage, onError) {
        this.worker = new Worker(new URL('./textAnalysisWorker.ts', import.meta.url), {
            type: 'module'
        });
        this.onMessage = onMessage;
        this.onError = onError;
        this.worker.onmessage = (event) => {
            if (event.data.type === 'error') {
                this.onError(new Error(event.data.payload));
            }
            else {
                this.onMessage(event.data.payload);
            }
        };
        this.worker.onerror = (error) => {
            this.onError(error.error);
        };
    }
    analyze(text) {
        this.worker.postMessage({ type: 'analyze', payload: text });
    }
    terminate() {
        this.worker.terminate();
    }
}
function createWorker(onMessage, onError) {
    return new TextAnalysisWorker(onMessage, onError);
}
