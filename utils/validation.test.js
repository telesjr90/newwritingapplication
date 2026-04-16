"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const validation_1 = require("./validation");
describe('Input Validation', () => {
    describe('validateInput', () => {
        it('validates narrative text correctly', () => {
            // Valid cases
            expect((0, validation_1.validateInput)('Valid text', 'narrativeText')).toBe(true);
            expect((0, validation_1.validateInput)('Multiple\nlines\nof text', 'narrativeText')).toBe(true);
            // Invalid cases
            expect((0, validation_1.validateInput)('', 'narrativeText')).toBe(false);
            expect((0, validation_1.validateInput)('   ', 'narrativeText')).toBe(false);
            expect((0, validation_1.validateInput)(null, 'narrativeText')).toBe(false);
            expect((0, validation_1.validateInput)(undefined, 'narrativeText')).toBe(false);
            expect((0, validation_1.validateInput)(123, 'narrativeText')).toBe(false);
        });
        it('validates client ID correctly', () => {
            // Valid cases
            expect((0, validation_1.validateInput)('user-123', 'clientId')).toBe(true);
            expect((0, validation_1.validateInput)('client-ABC-789', 'clientId')).toBe(true);
            // Invalid cases
            expect((0, validation_1.validateInput)('', 'clientId')).toBe(false);
            expect((0, validation_1.validateInput)('invalid@id', 'clientId')).toBe(false);
            expect((0, validation_1.validateInput)('spaces not allowed', 'clientId')).toBe(false);
        });
        it('validates category correctly', () => {
            // Valid cases
            expect((0, validation_1.validateInput)('analysis', 'category')).toBe(true);
            expect((0, validation_1.validateInput)('user-action', 'category')).toBe(true);
            // Invalid cases
            expect((0, validation_1.validateInput)('', 'category')).toBe(false);
            expect((0, validation_1.validateInput)(null, 'category')).toBe(false);
        });
    });
    describe('validateInputOrThrow', () => {
        it('throws ValidationError for invalid input', () => {
            expect(() => (0, validation_1.validateInputOrThrow)('', 'narrativeText', 'Story text'))
                .toThrow(validation_1.ValidationError);
            expect(() => (0, validation_1.validateInputOrThrow)('invalid@id', 'clientId', 'Client ID'))
                .toThrow(validation_1.ValidationError);
        });
        it('does not throw for valid input', () => {
            expect(() => (0, validation_1.validateInputOrThrow)('Valid text', 'narrativeText', 'Story text'))
                .not.toThrow();
            expect(() => (0, validation_1.validateInputOrThrow)('user-123', 'clientId', 'Client ID'))
                .not.toThrow();
        });
    });
});
