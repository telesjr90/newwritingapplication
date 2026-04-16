"use strict";
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { APIClient } from '../../utils/APIClient';
import axios from 'axios';

vi.mock('axios');
vi.mock('../../utils/errorTracking');
vi.mock('../../utils/performance');

describe('API Client', () => {
  let apiClient;

  beforeEach(() => {
    vi.clearAllMocks();
    apiClient = new APIClient('http://api.example.com');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should make successful GET request', async () => {
    const mockResponse = { data: { id: 1, name: 'Test' } };
    axios.get.mockResolvedValueOnce(mockResponse);

    const response = await apiClient.get('/test');
    
    expect(axios.get).toHaveBeenCalledWith('http://api.example.com/test', expect.any(Object));
    expect(response).toEqual(mockResponse.data);
  });

  it('should make successful POST request', async () => {
    const mockData = { name: 'Test' };
    const mockResponse = { data: { id: 1, ...mockData } };
    axios.post.mockResolvedValueOnce(mockResponse);

    const response = await apiClient.post('/test', mockData);
    
    expect(axios.post).toHaveBeenCalledWith('http://api.example.com/test', mockData, expect.any(Object));
    expect(response).toEqual(mockResponse.data);
  });

  it('should handle request errors', async () => {
    const mockError = new Error('Network error');
    axios.get.mockRejectedValueOnce(mockError);

    await expect(apiClient.get('/test')).rejects.toThrow('Network error');
  });

  it('should handle retry on failure', async () => {
    const mockError = new Error('Network error');
    const mockResponse = { data: { success: true } };
    
    axios.get
      .mockRejectedValueOnce(mockError)
      .mockRejectedValueOnce(mockError)
      .mockResolvedValueOnce(mockResponse);

    const response = await apiClient.get('/test', { retry: 3 });
    
    expect(axios.get).toHaveBeenCalledTimes(3);
    expect(response).toEqual(mockResponse.data);
  });
});
