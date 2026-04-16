"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { APIService } from '../../services/api';
import { monitoring } from '../../services/monitoring';
import { db } from '../../database';

vi.mock('../../services/monitoring');
vi.mock('../../database');

describe('API Service Integration', () => {
    let apiService;

    beforeEach(() => {
        vi.clearAllMocks();
        apiService = new APIService();
    });

    it('handles successful API requests', async () => {
        const mockResponse = { data: 'test data' };
        db.mockResponse = mockResponse;

        const response = await apiService.get('/test-endpoint');

        expect(response).toEqual(mockResponse);
        expect(monitoring.logEvent).toHaveBeenCalledWith('api_request_success', expect.any(Object));
    });

    it('handles API errors gracefully', async () => {
        db.mockError = new Error('API Error');

        await expect(apiService.get('/error-endpoint'))
            .rejects.toThrow('API Error');
        expect(monitoring.logEvent).toHaveBeenCalledWith('api_request_error', expect.any(Object));
    });

    it('retries failed requests', async () => {
        let attempts = 0;
        db.mockImplementation = () => {
            attempts++;
            if (attempts < 3) {
                throw new Error('Temporary error');
            }
            return { data: 'success' };
        };

        const response = await apiService.get('/retry-endpoint', { retries: 3 });

        expect(response).toEqual({ data: 'success' });
        expect(attempts).toBe(3);
    });

    it('respects request timeouts', async () => {
        db.mockImplementation = () => new Promise(resolve => setTimeout(resolve, 1000));

        await expect(apiService.get('/timeout-endpoint', { timeout: 500 }))
            .rejects.toThrow('Request timeout');
    });

    it('handles request cancellation', async () => {
        const controller = new AbortController();
        const requestPromise = apiService.get('/long-request', { signal: controller.signal });

        controller.abort();

        await expect(requestPromise).rejects.toThrow('Request aborted');
    });

    it('processes request interceptors', async () => {
        const interceptor = vi.fn(config => ({
            ...config,
            headers: { ...config.headers, 'X-Custom': 'test' }
        }));

        apiService.addRequestInterceptor(interceptor);
        await apiService.get('/intercepted');

        expect(interceptor).toHaveBeenCalled();
        expect(db.lastRequest.headers['X-Custom']).toBe('test');
    });

    it('processes response interceptors', async () => {
        const mockResponse = { data: { key: 'value' } };
        db.mockResponse = mockResponse;

        const interceptor = vi.fn(response => ({
            ...response,
            data: { ...response.data, intercepted: true }
        }));

        apiService.addResponseInterceptor(interceptor);
        const response = await apiService.get('/intercepted');

        expect(interceptor).toHaveBeenCalled();
        expect(response.data.intercepted).toBe(true);
    });

    it('handles concurrent requests', async () => {
        const endpoints = ['/endpoint1', '/endpoint2', '/endpoint3'];
        const mockResponses = endpoints.map(endpoint => ({ data: endpoint }));
        db.mockResponses = mockResponses;

        const responses = await Promise.all(
            endpoints.map(endpoint => apiService.get(endpoint))
        );

        responses.forEach((response, index) => {
            expect(response).toEqual(mockResponses[index]);
        });
    });

    it('supports request queuing', async () => {
        const requests = Array(5).fill('/queued-endpoint');
        const maxConcurrent = 2;
        let concurrentRequests = 0;
        let maxObservedConcurrent = 0;

        db.mockImplementation = () => {
            concurrentRequests++;
            maxObservedConcurrent = Math.max(maxObservedConcurrent, concurrentRequests);
            return new Promise(resolve => setTimeout(() => {
                concurrentRequests--;
                resolve({ data: 'success' });
            }, 100));
        };

        await Promise.all(
            requests.map(endpoint => apiService.get(endpoint, { maxConcurrent }))
        );

        expect(maxObservedConcurrent).toBeLessThanOrEqual(maxConcurrent);
    });

    it('caches responses when configured', async () => {
        const endpoint = '/cached-endpoint';
        const mockResponse = { data: 'cached data' };
        db.mockResponse = mockResponse;

        const firstResponse = await apiService.get(endpoint, { cache: true });
        db.mockResponse = { data: 'new data' };
        const secondResponse = await apiService.get(endpoint, { cache: true });

        expect(firstResponse).toEqual(secondResponse);
        expect(db.requestCount).toBe(1);
    });
}); 