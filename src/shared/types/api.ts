/**
 * API type definitions
 */

export interface ApiError {
  message: string;
  code: string;
  details?: Record<string, any>;
}

export interface ApiResponse<T> {
  data: T;
  meta?: Record<string, any>;
}

export interface ApiErrorResponse {
  error: ApiError;
}

export interface ApiConfig {
  baseURL: string;
  timeout?: number;
  headers?: Record<string, string>;
}

export interface RequestConfig {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  url: string;
  data?: any;
  params?: Record<string, any>;
  headers?: Record<string, string>;
  timeout?: number;
  signal?: AbortSignal;
}

export interface UploadConfig extends Omit<RequestConfig, 'data'> {
  file: File;
  onProgress?: (progress: number) => void;
}

export interface DownloadConfig extends RequestConfig {
  filename?: string;
  onProgress?: (progress: number) => void;
}
