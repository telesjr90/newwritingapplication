import { makeAPICall, handleAPIError } from '../core/api';
import { APIError } from '../core/errors';
import { errorTracker } from '../core/monitoring/errorTracking';
import { performanceMonitor } from '../core/performance';
import axios from 'axios';

jest.mock('../../utils/errorTracking');
jest.mock('../../utils/performance');
jest.mock('axios');

const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('API Utilities', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('makeAPICall', () => {
        it('successfully makes API call and measures performance', async () => {
            const mockResponse = { data: { id: 1, name: 'Test' } };
            mockedAxios.request.mockResolvedValueOnce(mockResponse);

            const result = await makeAPICall({
                url: '/test',
                method: 'GET'
            });

            expect(result).toEqual(mockResponse.data);
            expect(performanceMonitor.measureAPICall).toHaveBeenCalledWith(
                '/test',
                expect.any(Number)
            );
        });

        it('handles API errors appropriately', async () => {
            const mockError = {
                response: {
                    status: 404,
                    data: { message: 'Not found' }
                }
            };
            mockedAxios.request.mockRejectedValueOnce(mockError);

            await expect(makeAPICall({
                url: '/test',
                method: 'GET'
            })).rejects.toThrow('The requested resource was not found.');

            expect(errorTracker.trackError).toHaveBeenCalled();
        });

        it('skips error handling when specified', async () => {
            const mockError = new Error('Test error');
            mockedAxios.request.mockRejectedValueOnce(mockError);

            await expect(makeAPICall({
                url: '/test',
                method: 'GET',
                skipErrorHandling: true
            })).rejects.toThrow('Test error');

            expect(errorTracker.trackError).not.toHaveBeenCalled();
        });
    });

    describe('handleAPIError', () => {
        it('handles 401 errors', () => {
            const error = {
                response: {
                    status: 401,
                    data: { message: 'Unauthorized' }
                }
            };

            expect(() => handleAPIError(error))
                .toThrow('Authentication required. Please log in.');
        });

        it('handles 403 errors', () => {
            const error = {
                response: {
                    status: 403,
                    data: { message: 'Forbidden' }
                }
            };

            expect(() => handleAPIError(error))
                .toThrow('You do not have permission to perform this action.');
        });

        it('handles 500 errors', () => {
            const error = {
                response: {
                    status: 500,
                    data: { message: 'Server error' }
                }
            };

            expect(() => handleAPIError(error))
                .toThrow('An internal server error occurred. Please try again later.');
        });

        it('handles non-Axios errors', () => {
            const error = new Error('Random error');

            expect(() => handleAPIError(error))
                .toThrow('An unexpected error occurred');
        });
    });
}); 