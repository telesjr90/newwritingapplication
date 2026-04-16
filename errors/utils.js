"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logError = exports.formatError = exports.isOperationalError = exports.handleProcessingError = exports.handleValidationError = void 0;
const types_1 = require("./types");
const config_1 = require("../logging/config");
const monitoring_1 = require("./monitoring");
const handleValidationError = (message, details) => {
    const error = new types_1.ValidationError(message, details);
    monitoring_1.errorMonitor.trackError(error);
    return error;
};
exports.handleValidationError = handleValidationError;
const handleProcessingError = (message, details) => {
    const error = new types_1.ProcessingError(message, details);
    monitoring_1.errorMonitor.trackError(error);
    return error;
};
exports.handleProcessingError = handleProcessingError;
const isOperationalError = (error) => {
    if (error instanceof types_1.BaseError) {
        return error.status < 500;
    }
    return false;
};
exports.isOperationalError = isOperationalError;
const formatError = (error) => {
    if (error instanceof types_1.BaseError) {
        return `[${error.code}] ${error.message}${error.details ? ` - ${JSON.stringify(error.details)}` : ''}`;
    }
    return error.message;
};
exports.formatError = formatError;
const logError = (error, context) => {
    const errorDetails = {
        name: error.name,
        message: error.message,
        stack: error.stack,
        isOperational: (0, exports.isOperationalError)(error),
        context
    };
    if (error instanceof types_1.BaseError) {
        Object.assign(errorDetails, {
            code: error.code,
            status: error.status,
            details: error.details
        });
    }
    config_1.logger.error('Error occurred', errorDetails);
};
exports.logError = logError;
