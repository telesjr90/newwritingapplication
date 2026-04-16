"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logging = exports.logger = void 0;
// Create a browser-safe logger
const browserLogger = {
    error: (message, meta) => {
        console.error(`[ERROR] ${message}`, meta);
        // You could add browser-specific error tracking here
    },
    warn: (message, meta) => {
        console.warn(`[WARN] ${message}`, meta);
    },
    info: (message, meta) => {
        console.info(`[INFO] ${message}`, meta);
    },
    debug: (message, meta) => {
        console.debug(`[DEBUG] ${message}`, meta);
    }
};
// Export the logger
exports.logger = browserLogger;
exports.logging = exports.logger; // For backward compatibility
