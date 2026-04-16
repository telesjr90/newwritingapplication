'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
import { mockApi } from '../tests/mocks/api';
import { makeAPICall } from './api';
import { APIError, NetworkError } from './errors';

jest.mock('axios');

describe('API Module', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('makes successful API calls', async () => {
    const mockResponse = { data: { success: true } };
    require('axios').mockResolvedValueOnce(mockResponse);

    const result = await makeAPICall({
      endpoint: '/test',
      method: 'GET',
    });

    expect(result).toEqual(mockResponse);
  });

  it('handles API errors correctly', async () => {
    const mockError = new Error('API Error');
    require('axios').mockRejectedValueOnce(mockError);

    await expect(
      makeAPICall({
        endpoint: '/test',
        method: 'GET',
      })
    ).rejects.toThrow(APIError);
  });

  it('handles network errors correctly', async () => {
    const error = new Error('Network Error');
    mockApi.mockRejectedValueOnce(error);

    await expect(
      makeAPICall({
        endpoint: '/test',
        method: 'GET',
      })
    ).rejects.toThrow(NetworkError);
  });

  it('includes authorization header when token is provided', async () => {
    const mockResponse = { data: { success: true } };
    const mockAxios = require('axios');
    mockAxios.mockResolvedValueOnce(mockResponse);

    await makeAPICall({
      endpoint: '/test',
      method: 'GET',
      token: 'test-token',
    });

    expect(mockAxios).toHaveBeenCalledWith(
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer test-token',
        }),
      })
    );
  });
});
