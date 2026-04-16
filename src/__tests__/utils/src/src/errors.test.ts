import { CustomError, ValidationError, APIError, NetworkError } from './errors';

describe('Error Classes', () => {
    describe('CustomError', () => {
        it('creates with correct properties', () => {
            const error = new CustomError('Test Operation', 'Test message', '404');
            expect(error.operation).toBe('Test Operation');
            expect(error.message).toBe('Test message');
            expect(error.code).toBe('404');
            expect(error.name).toBe('CustomError');
        });
    });

    describe('ValidationError', () => {
        it('creates with correct properties', () => {
            const error = new ValidationError('Invalid input');
            expect(error.operation).toBe('Validation');
            expect(error.message).toBe('Invalid input');
            expect(error.name).toBe('ValidationError');
        });
    });

    describe('APIError', () => {
        it('creates with correct properties', () => {
            const error = new APIError('API Call', 'Request failed', '500');
            expect(error.operation).toBe('API Call');
            expect(error.message).toBe('Request failed');
            expect(error.code).toBe('500');
            expect(error.name).toBe('APIError');
        });
    });

    describe('NetworkError', () => {
        it('creates with correct properties', () => {
            const error = new NetworkError('Fetch', 'Network timeout');
            expect(error.operation).toBe('Fetch');
            expect(error.message).toBe('Network timeout');
            expect(error.name).toBe('NetworkError');
        });
    });
}); 