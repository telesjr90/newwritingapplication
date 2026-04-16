import { logger } from '@/components/ai/logging/config';
import { performanceMonitor } from '@/components/ai/performance/monitor';
import type { AIStreamOptions, AIResponse } from '@/components/ai/types/ai';

interface QueuedRequest {
    id: string;
    prompt: string;
    options: AIStreamOptions;
    priority: number;
    timestamp: number;
    resolve: (value: AIResponse) => void;
    reject: (error: Error) => void;
}

export class RequestManager {
    private queue: QueuedRequest[] = [];
    private processing: boolean = false;
    private rateLimitWindow: number = 60000; // 1 minute
    private maxRequestsPerWindow: number = 50;
    private requestHistory: number[] = [];

    constructor(
        private apiClient: {
            streamResponse: (prompt: string, options: AIStreamOptions) => Promise<void>;
            onComplete: (callback: (response: AIResponse) => void) => void;
            onError: (callback: (error: Error) => void) => void;
        }
    ) {
        this.setupCallbacks();
    }

    async enqueue(
        prompt: string,
        options: AIStreamOptions = {},
        priority: number = 1
    ): Promise<AIResponse> {
        return new Promise((resolve, reject) => {
            const request: QueuedRequest = {
                id: Math.random().toString(36).substring(7),
                prompt,
                options,
                priority,
                timestamp: Date.now(),
                resolve,
                reject
            };

            this.addToQueue(request);
            this.processQueue();
        });
    }

    private addToQueue(request: QueuedRequest): void {
        // Insert request in priority order (higher priority first)
        const index = this.queue.findIndex(r => r.priority < request.priority);
        if (index === -1) {
            this.queue.push(request);
        } else {
            this.queue.splice(index, 0, request);
        }

        logger.debug('Request added to queue', {
            requestId: request.id,
            queueLength: this.queue.length,
            priority: request.priority
        });
    }

    private async processQueue(): Promise<void> {
        if (this.processing || this.queue.length === 0) {
            return;
        }

        this.processing = true;
        performanceMonitor.startMeasurement('request-processing');

        try {
            while (this.queue.length > 0) {
                if (!this.canMakeRequest()) {
                    logger.warn('Rate limit reached, waiting...');
                    await this.waitForRateLimit();
                    continue;
                }

                const request = this.queue.shift();
                if (!request) {continue;}

                this.recordRequest();
                
                try {
                    await this.apiClient.streamResponse(request.prompt, request.options);
                } catch (error) {
                    request.reject(error as Error);
                }
            }
        } finally {
            this.processing = false;
            performanceMonitor.endMeasurement('request-processing');
        }
    }

    private setupCallbacks(): void {
        this.apiClient.onComplete((response: AIResponse) => {
            const request = this.queue[0];
            if (request) {
                request.resolve(response);
            }
        });

        this.apiClient.onError((error: Error) => {
            const request = this.queue[0];
            if (request) {
                request.reject(error);
            }
        });
    }

    private canMakeRequest(): boolean {
        const now = Date.now();
        this.requestHistory = this.requestHistory.filter(
            timestamp => now - timestamp < this.rateLimitWindow
        );
        return this.requestHistory.length < this.maxRequestsPerWindow;
    }

    private recordRequest(): void {
        this.requestHistory.push(Date.now());
    }

    private async waitForRateLimit(): Promise<void> {
        const now = Date.now();
        const oldestRequest = this.requestHistory[0];
        const waitTime = this.rateLimitWindow - (now - oldestRequest);
        
        await new Promise(resolve => setTimeout(resolve, waitTime));
    }

    getQueueStats(): {
        queueLength: number;
        requestsInWindow: number;
        isProcessing: boolean;
    } {
        return {
            queueLength: this.queue.length,
            requestsInWindow: this.requestHistory.length,
            isProcessing: this.processing
        };
    }
} 
