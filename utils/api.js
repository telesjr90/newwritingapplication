"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeAPICall = makeAPICall;
exports.handleAPIError = handleAPIError;
const axios_1 = __importDefault(require("axios"));
const errors_1 = require("./errors");
const errorTracking_1 = require("./errorTracking");
const performance_1 = require("./performance");
const api = axios_1.default.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json'
    }
});
async function makeAPICall(config) {
    try {
        const startTime = performance.now();
        const response = await api.request(config);
        performance_1.performanceMonitor.measureAPICall(config.url || '', performance.now() - startTime);
        return response.data;
    }
    catch (error) {
        if (!config.skipErrorHandling) {
            handleAPIError(error);
        }
        throw error;
    }
}
function handleAPIError(error) {
    if (axios_1.default.isAxiosError(error)) {
        const axiosError = error;
        const status = axiosError.response?.status;
        const message = axiosError.response?.data?.message || axiosError.message;
        // Track the error
        errorTracking_1.errorTracker.trackError(new errors_1.APIError(message, error), undefined, {
            status,
            url: axiosError.config?.url,
            method: axiosError.config?.method
        });
        switch (status) {
            case 401:
                throw new errors_1.APIError('Authentication required. Please log in.');
            case 403:
                throw new errors_1.APIError('You do not have permission to perform this action.');
            case 404:
                throw new errors_1.APIError('The requested resource was not found.');
            case 429:
                throw new errors_1.APIError('Too many requests. Please try again later.');
            default:
                throw new errors_1.APIError(status && status >= 500
                    ? 'An internal server error occurred. Please try again later.'
                    : `API Error: ${message}`);
        }
    }
    // Handle non-Axios errors
    throw new errors_1.APIError('An unexpected error occurred');
}
// Add request interceptor for authentication
api.interceptors.request.use(config => {
    const token = localStorage.getItem('authToken');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, error => Promise.reject(error));
exports.default = api;
