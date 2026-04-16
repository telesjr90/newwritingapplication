"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ValidationErrorFactory = void 0;
const errors_1 = require("../../types/validation/errors");
class ValidationErrorFactory {
    static create(message, options = {}) {
        return new errors_1.ValidationError(message, options);
    }
    static fromJoi(error) {
        return errors_1.ValidationError.fromJoi(error);
    }
    static fromSchema(message, details) {
        return errors_1.ValidationError.fromSchema(message, details);
    }
    static fromField(field, message) {
        return errors_1.ValidationError.fromField(field, message);
    }
    static badRequest(message, details) {
        return new errors_1.ValidationError(message, {
            code: 'BAD_REQUEST',
            details
        });
    }
    static unauthorized(message = 'Unauthorized') {
        return new errors_1.ValidationError(message, {
            code: 'UNAUTHORIZED'
        });
    }
    static forbidden(message = 'Forbidden') {
        return new errors_1.ValidationError(message, {
            code: 'FORBIDDEN'
        });
    }
    static notFound(message = 'Not Found') {
        return new errors_1.ValidationError(message, {
            code: 'NOT_FOUND'
        });
    }
    static conflict(message, details) {
        return new errors_1.ValidationError(message, {
            code: 'CONFLICT',
            details
        });
    }
    static unprocessableEntity(message, details) {
        return new errors_1.ValidationError(message, {
            code: 'UNPROCESSABLE_ENTITY',
            details
        });
    }
}
exports.ValidationErrorFactory = ValidationErrorFactory;
