import { AnalysisResult } from '../types/analysis';
import { makeAPICall } from '../utils/api';
import { createLogger } from '../utils/logger';

const logger = createLogger('services:dramaticaAnalysis');

export interface AnalysisRequest {
  text: string;
  options?: {
    includeCharacters?: boolean;
    includeThemes?: boolean;
    includeBelief?: boolean;
    minConfidence?: number;
  };
}

export interface AnalysisResponse {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  progress: number;
  error?: string;
}

export interface AnalysisStatusResponse {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  progress: number;
  estimatedTimeRemaining?: number;
}

export interface AnalysisUpdate {
  status: 'idle' | 'pending' | 'processing' | 'completed' | 'error';
  progress: number;
  partialResults?: any;
}

class DramaticaAnalysisApi {
  private baseUrl = 'https://api.dramatica-analysis.com/v1';

  /**
   * Submit text for analysis
   */
  async submitAnalysis(request: AnalysisRequest): Promise<AnalysisResponse> {
    try {
      return await makeAPICall<AnalysisResponse>({
        url: `${this.baseUrl}/analysis`,
        method: 'POST',
        data: request,
      });
    } catch (error) {
      logger.error('Failed to submit analysis', error);
      throw error;
    }
  }

  /**
   * Check status of an analysis
   */
  async checkAnalysisStatus(id: string): Promise<AnalysisStatusResponse> {
    try {
      return await makeAPICall<AnalysisStatusResponse>({
        url: `${this.baseUrl}/analysis/${id}/status`,
        method: 'GET',
      });
    } catch (error) {
      logger.error(`Failed to check analysis status: ${id}`, error);
      throw error;
    }
  }

  /**
   * Retrieve completed analysis results
   */
  async getAnalysisResults(id: string): Promise<AnalysisResult> {
    try {
      return await makeAPICall<AnalysisResult>({
        url: `${this.baseUrl}/analysis/${id}/results`,
        method: 'GET',
      });
    } catch (error) {
      logger.error(`Failed to get analysis results: ${id}`, error);
      throw error;
    }
  }

  /**
   * Cancel an in-progress analysis
   */
  async cancelAnalysis(id: string): Promise<void> {
    try {
      await makeAPICall({
        url: `${this.baseUrl}/analysis/${id}/cancel`,
        method: 'POST',
      });
    } catch (error) {
      logger.error(`Failed to cancel analysis: ${id}`, error);
      throw error;
    }
  }

  /**
   * Get WebSocket URL for real-time updates
   */
  getAnalysisStreamUrl(id: string): string {
    return `wss://api.dramatica-analysis.com/v1/analysis/${id}/stream`;
  }
}

export const dramaticaAnalysisApi = new DramaticaAnalysisApi();
