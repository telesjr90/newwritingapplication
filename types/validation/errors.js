"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ValidationError = void 0;
class ValidationError extends Error {
    constructor(message, options = {}) {
        super(message);
        this.name = 'ValidationError';
        this.code = options.code || 'VALIDATION_ERROR';
        this.details = options.details || [];
        this.requestId = options.requestId;
    }
    toResponse() {
        return {
            error: this.message,
            code: this.code,
            details: this.details,
            requestId: this.requestId
        };
    }
    static fromJoi(error) {
        return new ValidationError('Validation failed', {
            details: error.details || []
        });
    }
    static fromSchema(message, details) {
        return new ValidationError(message, { details });
    }
    static fromField(field, message) {
        return new ValidationError(message, {
            details: [{
                    path: [field],
                    message,
                    type: 'field.invalid'
                }]
        });
    }
}
exports.ValidationError = ValidationError;
