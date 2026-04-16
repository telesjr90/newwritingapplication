import { makeAPICall, handleAPIError } from './api';
import { mockApi, mockApiResponse, mockApiError } from '../tests/mocks/api';
import { APIError, NetworkError } from './errors';

jest.mock('axios', () => ({
    create: () => mockApi
}));

describe('API Utilities', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('makeAPICall', () => {
        it('makes successful API calls', async () => {
            mockApi.request.mockResolvedValueOnce({ data: mockApiResponse });

            const result = await makeAPICall(
                '/test',
                'GET',
                undefined,
                'test-client'
            );

            expect(result).toEqual(mockApiResponse);
            expect(mockApi.request).toHaveBeenCalledWith({
                method: 'GET',
                url: '/test',
                data: undefined
            });
        });

        it('handles API errors correctly', async () => {
            mockApi.request.mockRejectedValueOnce(mockApiError);

            await expect(
                makeAPICall('/test', 'GET', undefined, 'test-client')
            ).rejects.toThrow(APIError);
        });

        it('handles network errors correctly', async () => {
            mockApi.request.mockRejectedValueOnce({ request: {} });

            await expect(
                makeAPICall('/test', 'GET', undefined, 'test-client')
            ).rejects.toThrow(NetworkError);
        });
    });
}); 