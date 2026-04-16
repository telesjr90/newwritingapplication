export interface ApiConfig {
    baseUrl: string
    timeout?: number
    headers?: Record<string, string>
    retryConfig?: {
        maxRetries: number
        delayMs: number
    }
}

export interface ApiResponse<T> {
    data: T
    status: number
    headers: Record<string, string>
    latencyMs: number
}
