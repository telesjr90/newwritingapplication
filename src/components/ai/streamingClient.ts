import { logger } from '@/components/ai/logging/config';
import { performanceMonitor } from '@/components/ai/performance/monitor';
import type { AIResponse, AIStreamOptions } from '@/components/ai/types/ai';

export class StreamingClient {
    private controller: AbortController | null = null;
    private responseBuffer: string[] = [];
    private onDataCallback?: (chunk: string) => void;
    private onCompleteCallback?: (response: AIResponse) => void;
    private onErrorCallback?: (error: Error) => void;

    constructor(private baseUrl: string, private apiKey: string) {}

    async streamResponse(
        prompt: string,
        options: AIStreamOptions = {}
    ): Promise<void> {
        this.controller = new AbortController();
        this.responseBuffer = [];
        
        try {
            performanceMonitor.startMeasurement('ai-stream');
            
            const response = await fetch(`${this.baseUrl}/stream`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`
                },
                body: JSON.stringify({
                    prompt,
                    ...options
                }),
                signal: this.controller.signal
            });

            if (!response.ok) {
                throw new Error(`API error: ${response.statusText}`);
            }

            if (!response.body) {
                throw new Error('No response body received');
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder();

            while (true) {
                const { done, value } = await reader.read();
                
                if (done) {
                    this.handleComplete();
                    break;
                }

                const chunk = decoder.decode(value);
                this.handleChunk(chunk);
            }

        } catch (error) {
            this.handleError(error as Error);
        } finally {
            performanceMonitor.endMeasurement('ai-stream');
        }
    }

    onData(callback: (chunk: string) => void): void {
        this.onDataCallback = callback;
    }

    onComplete(callback: (response: AIResponse) => void): void {
        this.onCompleteCallback = callback;
    }

    onError(callback: (error: Error) => void): void {
        this.onErrorCallback = callback;
    }

    abort(): void {
        if (this.controller) {
            this.controller.abort();
            this.controller = null;
        }
    }

    private handleChunk(chunk: string): void {
        try {
            this.responseBuffer.push(chunk);
            this.onDataCallback?.(chunk);
            
            logger.debug('Received chunk', {
                chunkSize: chunk.length,
                totalSize: this.responseBuffer.join('').length
            });
        } catch (error) {
            this.handleError(error as Error);
        }
    }

    private handleComplete(): void {
        try {
            const fullResponse = this.responseBuffer.join('');
            const parsedResponse: AIResponse = JSON.parse(fullResponse);
            
            this.onCompleteCallback?.(parsedResponse);
            logger.info('Stream complete', {
                responseSize: fullResponse.length
            });
        } catch (error) {
            this.handleError(error as Error);
        }
    }

    private handleError(error: Error): void {
        logger.error('Streaming error', { error });
        this.onErrorCallback?.(error);
        this.abort();
    }
} 
