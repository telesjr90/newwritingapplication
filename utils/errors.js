'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.FeedbackAnalysisError =
  exports.DialogflowError =
  exports.APIError =
  exports.RateLimitError =
  exports.SecurityError =
  exports.ValidationError =
  exports.CustomError =
    void 0;
class CustomError extends Error {
  constructor(operation, message, code) {
    super(message);
    this.name = 'CustomError';
    this.operation = operation;
    this.code = code;
  }
}
exports.CustomError = CustomError;
class ValidationError extends CustomError {
  constructor(message) {
    super('Validation', message);
    this.name = 'ValidationError';
  }
}
exports.ValidationError = ValidationError;
class SecurityError extends CustomError {
  constructor(message) {
    super(`Security Error: ${message}`);
  }
}
exports.SecurityError = SecurityError;
class RateLimitError extends CustomError {
  constructor(message) {
    super(`Rate Limit Error: ${message}`);
  }
}
exports.RateLimitError = RateLimitError;
class APIError extends CustomError {
  constructor(operation, message, code) {
    super(operation, message, code);
    this.name = 'APIError';
  }
}
exports.APIError = APIError;
class DialogflowError extends CustomError {
  constructor(message) {
    super(`Dialogflow Error: ${message}`);
  }
}
exports.DialogflowError = DialogflowError;
class FeedbackAnalysisError extends CustomError {
  constructor(message) {
    super(`Feedback Analysis Error: ${message}`);
  }
}
exports.FeedbackAnalysisError = FeedbackAnalysisError;
