export interface WebSocketConfig {
    url: string
    reconnectInterval?: number
    maxRetries?: number
    onMessage?: (data: string) => void
    onError?: (error: Event) => void
}
