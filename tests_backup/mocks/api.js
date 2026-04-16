"use strict";
import { vi } from 'vitest';

export const mockApiResponse = {
    success: true,
    data: {
        id: '1',
        title: 'Test Title',
        content: 'Test Content'
    }
};

export const mockApiError = {
    response: {
        status: 400,
        data: {
            message: 'Bad Request'
        }
    }
};

export const mockApi = {
    request: vi.fn(),
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn()
};

export const mockApiSuccess = (data) => Promise.resolve({
    data,
    status: 200,
    statusText: 'OK',
    headers: {},
    config: {}
});

export const mockApiFailure = (error) => Promise.reject(error);
