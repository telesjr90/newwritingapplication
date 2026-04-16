"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncError = void 0;
class SyncError extends Error {
    constructor(message, code, retryable) {
        super(message);
        this.code = code;
        this.retryable = retryable;
        this.name = 'SyncError';
    }
}
exports.SyncError = SyncError;
