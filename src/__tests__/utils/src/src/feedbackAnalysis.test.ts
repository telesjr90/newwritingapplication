import { analyzeFeedback } from './feedbackAnalysis';
import { globalCache } from './cache';
import { ValidationError, APIError } from '../utils/errors';

jest.mock('@google-cloud/language');
jest.mock('./cache');

describe('Feedback Analysis', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        globalCache.clear();
    });

    describe('Input Validation', () => {
        it('throws ValidationError for empty text', async () => {
            await expect(analyzeFeedback('')).rejects.toThrow(ValidationError);
        });

        it('throws ValidationError for non-string input', async () => {
            await expect(analyzeFeedback(null as any)).rejects.toThrow(ValidationError);
            await expect(analyzeFeedback(123 as any)).rejects.toThrow(ValidationError);
        });
    });

    describe('API Integration', () => {
        it('returns correct feedback structure', async () => {
            const result = await analyzeFeedback('Sample text');
            expect(result).toHaveProperty('sentimentScore');
            expect(result).toHaveProperty('sentimentMagnitude');
            expect(result).toHaveProperty('entities');
        });

        it('handles API errors correctly', async () => {
            // Mock API failure
            jest.spyOn(global, 'fetch').mockRejectedValueOnce(new Error('API Error'));
            await expect(analyzeFeedback('Sample text')).rejects.toThrow(APIError);
        });
    });

    describe('Caching', () => {
        it('returns cached result for repeated analysis', async () => {
            const text = 'Sample text';
            const firstResult = await analyzeFeedback(text);
            const secondResult = await analyzeFeedback(text);
            expect(secondResult).toEqual(firstResult);
        });

        it('makes new API call after cache expiry', async () => {
            const text = 'Sample text';
            const firstResult = await analyzeFeedback(text);
            await new Promise(resolve => setTimeout(resolve, 5100)); // Wait for cache to expire
            const secondResult = await analyzeFeedback(text);
            expect(secondResult).not.toBe(firstResult);
        });
    });
}); 