import { NLPAnalysisService } from './nlpAnalysis';

export type AnalysisStatus = 'idle' | 'analyzing' | 'complete' | 'error';

export interface AnalysisResult {
  wordCount: number;
  readingTime: number;
  characterCount: number;
  suggestions: string[];
  structureAnalysis: {
    throughlines: string[];
    characterArcs: string[];
    plotPoints: string[];
  };
}

/**
 * Service for handling text analysis operations.
 * Implements the Singleton pattern to ensure a single instance across the application.
 *
 * @class AnalysisService
 */
export class AnalysisService {
  private static instance: AnalysisService;
  private currentStatus: AnalysisStatus = 'idle';
  private listeners: ((status: AnalysisStatus) => void)[] = [];
  private nlpService: NLPAnalysisService;

  private constructor() {
    this.nlpService = NLPAnalysisService.getInstance();
  }

  /**
   * Gets the singleton instance of AnalysisService.
   * Creates a new instance if one doesn't exist.
   *
   * @returns {AnalysisService} The singleton instance
   */
  static getInstance(): AnalysisService {
    if (!AnalysisService.instance) {
      AnalysisService.instance = new AnalysisService();
    }
    return AnalysisService.instance;
  }

  /**
   * Analyzes the provided content and returns detailed analysis results.
   *
   * @param {string} content - The text content to analyze
   * @returns {Promise<AnalysisResult>} Analysis results including word count, suggestions, etc.
   * @throws {Error} When analysis fails
   */
  async analyzeContent(content: string): Promise<AnalysisResult> {
    try {
      this.setStatus('analyzing');

      // Basic analysis
      const wordCount = content.trim().split(/\s+/).length;
      const characterCount = content.length;
      const readingTime = Math.ceil(wordCount / 200); // Assuming 200 words per minute

      // Perform NLP analysis
      await this.nlpService.analyzeText(content);
      const nlpResults = await this.nlpService.processAnalysisResponse({
        type: 'analysis_update',
        data: {
          character_traits: {},
          emotional_arcs: [],
          themes: [],
          entities: [],
          dialogue_analysis: {
            segments: [],
            speakers: {},
            patterns: {
              speech_style: {},
              emotions: {},
              interactions: [],
            },
          },
          character_arcs: {},
        },
      });

      const result: AnalysisResult = {
        wordCount,
        readingTime,
        characterCount,
        suggestions: [],
        structureAnalysis: {
          throughlines: nlpResults.themes?.map(theme => theme.name) || [],
          characterArcs: Object.keys(nlpResults.characterArcs || {}),
          plotPoints: nlpResults.narrativeArcs?.map(arc => arc.description) || [],
        },
      };

      this.setStatus('complete');
      return result;
    } catch (error) {
      this.setStatus('error');
      throw error;
    }
  }

  getStatus(): AnalysisStatus {
    return this.currentStatus;
  }

  private setStatus(status: AnalysisStatus) {
    this.currentStatus = status;
    this.notifyListeners();
  }

  subscribe(listener: (status: AnalysisStatus) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(listener => listener(this.currentStatus));
  }
}
