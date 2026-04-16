/**
 * DramaticaAnalysisApi service for communicating with the Dramatica Analysis Pipeline API
 * This service follows the pattern described in the API-INTEGRATION-GUIDE.md
 */

// Import types needed for the API responses
import { AnalysisResult, AnalysisStatus } from '@/types/analysis';

/**
 * Service class for interacting with the Dramatica Analysis Pipeline API
 */
export class DramaticaAnalysisApi {
  private baseUrl: string;

  /**
   * Constructor for the API service
   * @param baseUrl - Base URL for the API endpoints (default: environment variable or localhost)
   */
  constructor(baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:3000/api') {
    this.baseUrl = baseUrl;
  }

  /**
   * Submit text for analysis
   * @param text - The text content to analyze
   * @returns Promise resolving to the analysis ID
   */
  async submitAnalysis(text: string): Promise<string> {
    const response = await fetch(`${this.baseUrl}/analyze`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('authToken')}`,
      },
      body: JSON.stringify({ text }),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const result = await response.json();
    return result.analysisId;
  }

  /**
   * Get the status of an analysis
   * @param analysisId - The ID of the analysis to check
   * @returns Promise resolving to the analysis status
   */
  async getAnalysisStatus(analysisId: string): Promise<AnalysisStatus> {
    const response = await fetch(`${this.baseUrl}/status/${analysisId}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('authToken')}`,
      },
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const result = await response.json();
    return result.status;
  }

  /**
   * Get the results of a completed analysis
   * @param analysisId - The ID of the analysis to retrieve
   * @returns Promise resolving to the analysis result
   */
  async getAnalysisResults(analysisId: string): Promise<AnalysisResult> {
    const response = await fetch(`${this.baseUrl}/results/${analysisId}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('authToken')}`,
      },
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    return await response.json();
  }

  /**
   * Set up a WebSocket connection for real-time updates
   * @param analysisId - The ID of the analysis to monitor
   * @param onStatusChange - Callback for status changes
   * @param onError - Callback for errors
   * @returns WebSocket instance
   */
  setupRealtimeUpdates(
    analysisId: string,
    onStatusChange: (status: AnalysisStatus) => void,
    onError: (error: Error) => void
  ): WebSocket {
    const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = this.baseUrl.replace(/^https?:/, wsProtocol);
    const socket = new WebSocket(`${wsUrl}/ws/analysis/${analysisId}`);

    socket.onmessage = event => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'status') {
          onStatusChange(data.status);
        }
      } catch (err) {
        onError(new Error('Failed to parse WebSocket message'));
      }
    };

    socket.onerror = () => {
      onError(new Error('WebSocket connection error'));
    };

    return socket;
  }

  /**
   * Cancel an ongoing analysis
   * @param analysisId - The ID of the analysis to cancel
   * @returns Promise resolving to a success message
   */
  async cancelAnalysis(analysisId: string): Promise<{ success: boolean; message: string }> {
    const response = await fetch(`${this.baseUrl}/cancel/${analysisId}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('authToken')}`,
      },
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    return await response.json();
  }
}

// Export a singleton instance of the API service
export const dramaticaApi = new DramaticaAnalysisApi();
