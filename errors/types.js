"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MemoryError = exports.WorkerError = exports.ProcessingError = exports.NotFoundError = exports.AuthorizationError = exports.AuthenticationError = exports.ValidationError = exports.BaseError = void 0;
class BaseError extends Error {
    constructor(message, code, status, details) {
        super(message);
        this.message = message;
        this.code = code;
        this.status = status;
        this.details = details;
        this.name = this.constructor.name;
        Error.captureStackTrace(this, this.constructor);
    }
}
exports.BaseError = BaseError;
class ValidationError extends BaseError {
    constructor(message, details) {
        super(message, 'VALIDATION_ERROR', 400, details);
    }
}
exports.ValidationError = ValidationError;
class AuthenticationError extends BaseError {
    constructor(message, details) {
        super(message, 'AUTH_ERROR', 401, details);
    }
}
exports.AuthenticationError = AuthenticationError;
class AuthorizationError extends BaseError {
    constructor(message, details) {
        super(message, 'FORBIDDEN', 403, details);
    }
}
exports.AuthorizationError = AuthorizationError;
class NotFoundError extends BaseError {
    constructor(message, details) {
        super(message, 'NOT_FOUND', 404, details);
    }
}
exports.NotFoundError = NotFoundError;
class ProcessingError extends BaseError {
    constructor(message, details) {
        super(message, 'PROCESSING_ERROR', 500, details);
    }
}
exports.ProcessingError = ProcessingError;
class WorkerError extends BaseError {
    constructor(message, details) {
        super(message, 'WORKER_ERROR', 500, details);
    }
}
exports.WorkerError = WorkerError;
class MemoryError extends BaseError {
    constructor(message, details) {
        super(message, 'MEMORY_ERROR', 507, details);
    }
}
exports.MemoryError = MemoryError;
