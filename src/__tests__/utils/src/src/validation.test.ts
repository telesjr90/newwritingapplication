import { validateInput, validateInputOrThrow, ValidationError } from './validation';

describe('Input Validation', () => {
    describe('validateInput', () => {
        it('validates narrative text correctly', () => {
            // Valid cases
            expect(validateInput('Valid text', 'narrativeText')).toBe(true);
            expect(validateInput('Multiple\nlines\nof text', 'narrativeText')).toBe(true);

            // Invalid cases
            expect(validateInput('', 'narrativeText')).toBe(false);
            expect(validateInput('   ', 'narrativeText')).toBe(false);
            expect(validateInput(null, 'narrativeText')).toBe(false);
            expect(validateInput(undefined, 'narrativeText')).toBe(false);
            expect(validateInput(123, 'narrativeText')).toBe(false);
        });

        it('validates client ID correctly', () => {
            // Valid cases
            expect(validateInput('user-123', 'clientId')).toBe(true);
            expect(validateInput('client-ABC-789', 'clientId')).toBe(true);

            // Invalid cases
            expect(validateInput('', 'clientId')).toBe(false);
            expect(validateInput('invalid@id', 'clientId')).toBe(false);
            expect(validateInput('spaces not allowed', 'clientId')).toBe(false);
        });

        it('validates category correctly', () => {
            // Valid cases
            expect(validateInput('analysis', 'category')).toBe(true);
            expect(validateInput('user-action', 'category')).toBe(true);

            // Invalid cases
            expect(validateInput('', 'category')).toBe(false);
            expect(validateInput(null, 'category')).toBe(false);
        });
    });

    describe('validateInputOrThrow', () => {
        it('throws ValidationError for invalid input', () => {
            expect(() => validateInputOrThrow('', 'narrativeText', 'Story text'))
                .toThrow(ValidationError);
            expect(() => validateInputOrThrow('invalid@id', 'clientId', 'Client ID'))
                .toThrow(ValidationError);
        });

        it('does not throw for valid input', () => {
            expect(() => validateInputOrThrow('Valid text', 'narrativeText', 'Story text'))
                .not.toThrow();
            expect(() => validateInputOrThrow('user-123', 'clientId', 'Client ID'))
                .not.toThrow();
        });
    });
}); 