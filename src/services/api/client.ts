import { AnalysisWebSocket } from '@/services/api/websocket/analysisSocket';
import { DramaticaAnalysis } from '@/services/api/types/dramatica';
import { AnalysisResult } from '@/services/api/types/analysis';
import { logger } from '@/services/api/logging/config';

export class ApiClient {
    private static instance: ApiClient;
    private readonly analysisSocket: AnalysisWebSocket;
    private readonly baseUrl: string;

    private constructor() {
        this.baseUrl = process.env.API_BASE_URL || 'http://localhost:3000/api';
        this.analysisSocket = new AnalysisWebSocket(
            process.env.WEBSOCKET_URL || 'ws://localhost:3000/analysis'
        );
        this.analysisSocket.connect();
    }

    static getInstance(): ApiClient {
        if (!ApiClient.instance) {
            ApiClient.instance = new ApiClient();
        }
        return ApiClient.instance;
    }

    async post<T>(endpoint: string, data: any): Promise<T> {
        try {
            const response = await fetch(`${this.baseUrl}${endpoint}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            logger.error('API request failed', { endpoint, error });
            throw error;
        }
    }

    async analyzeWithProgress(
        text: string,
        onProgress: (progress: number) => void
    ): Promise<AnalysisResult> {
        return new Promise((resolve, reject) => {
            this.analysisSocket.on('progress', (data) => {
                onProgress(data.progress);
            });

            this.analysisSocket.on('complete', (result) => {
                resolve(result);
            });

            this.analysisSocket.on('error', (error) => {
                reject(error);
            });

            this.analysisSocket.sendAnalysisRequest(text).catch(reject);
        });
    }

    async getDramaticaAnalysis(text: string): Promise<DramaticaAnalysis> {
        return this.post<DramaticaAnalysis>('/dramatica/analyze', { text });
    }
}

export const apiClient = ApiClient.getInstance(); 
