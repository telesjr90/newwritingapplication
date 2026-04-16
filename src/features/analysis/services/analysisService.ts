import {
  AnalysisResult,
  AnalysisStatus,
  AnalysisType,
  CharacterAnalysisResult,
  TextAnalysisResult,
  ThemeAnalysisResult,
} from '@/features/analysis/services/types/analysis';

class AnalysisService {
  private baseUrl = '/api/analysis';

  /**
   * Run analysis on a text
   */
  async analyze(id: string): Promise<AnalysisResult> {
    const response = await fetch(`${this.baseUrl}/analyze/${id}`, {
      method: 'POST',
    });

    if (!response.ok) {
      throw new Error(`Analysis failed: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Get analysis results by ID
   */
  async getResults(id: string): Promise<AnalysisResult> {
    const response = await fetch(`${this.baseUrl}/results/${id}`);

    if (!response.ok) {
      throw new Error(`Failed to get results: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Get character analysis
   */
  async getCharacterAnalysis(id: string): Promise<CharacterAnalysisResult> {
    const response = await fetch(`${this.baseUrl}/character/${id}`);

    if (!response.ok) {
      throw new Error(
        `Failed to get character analysis: ${response.statusText}`
      );
    }

    return response.json();
  }

  /**
   * Get theme analysis
   */
  async getThemeAnalysis(id: string): Promise<ThemeAnalysisResult> {
    const response = await fetch(`${this.baseUrl}/theme/${id}`);

    if (!response.ok) {
      throw new Error(`Failed to get theme analysis: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Get text analysis
   */
  async getTextAnalysis(id: string): Promise<TextAnalysisResult> {
    const response = await fetch(`${this.baseUrl}/text/${id}`);

    if (!response.ok) {
      throw new Error(`Failed to get text analysis: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Get analysis status
   */
  async getStatus(id: string): Promise<AnalysisStatus> {
    const response = await fetch(`${this.baseUrl}/status/${id}`);

    if (!response.ok) {
      throw new Error(`Failed to get status: ${response.statusText}`);
    }

    const data = await response.json();
    return data.status;
  }

  /**
   * Cancel analysis
   */
  async cancel(id: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/cancel/${id}`, {
      method: 'POST',
    });

    if (!response.ok) {
      throw new Error(`Failed to cancel analysis: ${response.statusText}`);
    }
  }

  /**
   * Get supported analysis types
   */
  async getSupportedTypes(): Promise<AnalysisType[]> {
    const response = await fetch(`${this.baseUrl}/types`);

    if (!response.ok) {
      throw new Error(`Failed to get types: ${response.statusText}`);
    }

    return response.json();
  }
}

export const analysisService = new AnalysisService();
