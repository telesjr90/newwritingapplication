import axios, { AxiosError, AxiosRequestConfig } from 'axios';
import { APIError } from './errors';
import { errorTracker } from './errorTracking';
import { performanceMonitor } from './performance';

const config = {
  baseURL: process.env.VITE_API_BASE_URL || 'http://localhost:3000',
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
  },
};

export const api = axios.create(config);

interface APIRequestConfig extends AxiosRequestConfig {
  skipErrorHandling?: boolean;
}

export async function makeAPICall<T>(config: APIRequestConfig): Promise<T> {
  try {
    const startTime = performance.now();
    const response = await api.request<T>(config);
    performanceMonitor.measureAPICall(config.url || '', performance.now() - startTime);

    return response.data;
  } catch (error) {
    if (!config.skipErrorHandling) {
      handleAPIError(error);
    }
    throw error;
  }
}

export function handleAPIError(error: unknown): never {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError;
    const status = axiosError.response?.status;
    const message = axiosError.response?.data?.message || axiosError.message;

    // Track the error
    errorTracker.trackError(new APIError(message, error), undefined, {
      status,
      url: axiosError.config?.url,
      method: axiosError.config?.method,
    });

    switch (status) {
      case 401:
        throw new APIError('Authentication required. Please log in.');
      case 403:
        throw new APIError('You do not have permission to perform this action.');
      case 404:
        throw new APIError('The requested resource was not found.');
      case 429:
        throw new APIError('Too many requests. Please try again later.');
      default:
        throw new APIError(
          status && status >= 500
            ? 'An internal server error occurred. Please try again later.'
            : `API Error: ${message}`
        );
    }
  }

  // Handle non-Axios errors
  throw new APIError('An unexpected error occurred');
}

// Add request interceptor for authentication
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => Promise.reject(error)
);

export default api;
