"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.asyncHandler = exports.errorHandler = void 0;
const types_1 = require("./types");
const config_1 = require("../logging/config");
const errorHandler = (error, req, res, next) => {
    // Log the error
    config_1.logger.error('Error occurred', {
        error: {
            name: error.name,
            message: error.message,
            stack: error.stack,
            code: error instanceof types_1.BaseError ? error.code : 'UNKNOWN_ERROR'
        },
        request: {
            method: req.method,
            path: req.path,
            query: req.query,
            body: req.body,
            ip: req.ip
        }
    });
    // Handle known errors
    if (error instanceof types_1.BaseError) {
        return res.status(error.status).json({
            error: error.code,
            message: error.message,
            details: error.details
        });
    }
    // Handle unknown errors
    const isProduction = process.env.NODE_ENV === 'production';
    return res.status(500).json({
        error: 'INTERNAL_SERVER_ERROR',
        message: isProduction
            ? 'An unexpected error occurred'
            : error.message,
        details: isProduction ? undefined : error.stack
    });
};
exports.errorHandler = errorHandler;
const asyncHandler = (fn) => {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};
exports.asyncHandler = asyncHandler;
