"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateSuccess = validateSuccess;
exports.validateError = validateError;
exports.validateErrors = validateErrors;
function validateSuccess(schema, value) {
    const { error } = schema.validate(value);
    expect(error).toBeUndefined();
}
function validateError(schema, value, expectedMessage) {
    const { error } = schema.validate(value);
    expect(error?.message).toContain(expectedMessage);
}
function validateErrors(schema, value, expectedMessages) {
    const { error } = schema.validate(value, { abortEarly: false });
    const messages = error?.details.map(detail => detail.message);
    expectedMessages.forEach(msg => {
        expect(messages).toContain(msg);
    });
}
