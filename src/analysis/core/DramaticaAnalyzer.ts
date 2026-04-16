import { EventEmitter } from 'events';
import { CharacterDetector } from './CharacterDetector';
import { RelationshipAnalyzer } from './RelationshipAnalyzer';
import { NLPUtils } from '../../utils/nlpUtils';
import { logger } from '../../utils/logger';
import {
  AnalysisOptions,
  DramaticaAnalysis,
  AnalysisProgress,
  DetectedCharacter,
  AnalyzedRelationship,
  ValidationResult,
  CharacterDetectionError,
  RelationshipAnalysisError,
  ValidationError
} from '../../types/dramatica';

export class DramaticaAnalyzer extends EventEmitter {
  private characterDetector: CharacterDetector;
  private relationshipAnalyzer: RelationshipAnalyzer;
  private nlpUtils: NLPUtils;
  private options: Required<AnalysisOptions>;

  constructor(options: AnalysisOptions = {}) {
    super();
    this.options = {
      confidenceThreshold: options.confidenceThreshold ?? 0.7,
      relationshipThreshold: options.relationshipThreshold ?? 0.5,
      includeDialogue: options.includeDialogue ?? true,
      includeSentiment: options.includeSentiment ?? true,
      maxCharacters: options.maxCharacters ?? 50
    };

    this.characterDetector = new CharacterDetector();
    this.relationshipAnalyzer = new RelationshipAnalyzer();
    this.nlpUtils = new NLPUtils();

    logger.info('DramaticaAnalyzer initialized with options:', this.options);
  }

  async analyze(text: string): Promise<DramaticaAnalysis> {
    try {
      logger.info('Starting analysis of text');
      this.emitProgress(0, 'Initializing analysis');

      // Preprocess text
      const processedText = await this.preprocessText(text);
      this.emitProgress(10, 'Text preprocessing complete');

      // Detect characters
      const detectionResult = await this.characterDetector.detect(processedText);
      const characters = detectionResult.characters
        .filter(char => char.confidence >= this.options.confidenceThreshold)
        .slice(0, this.options.maxCharacters);
      
      this.emitProgress(40, 'Character detection complete');

      // Validate characters
      const validatedCharacters = await this.validateCharacters(characters);
      this.emitProgress(60, 'Character validation complete');

      // Analyze relationships
      const relationshipResult = await this.relationshipAnalyzer.analyzeRelationships(validatedCharacters);
      const relationships = relationshipResult.relationships
        .filter(rel => rel.strength >= this.options.relationshipThreshold);
      
      this.emitProgress(80, 'Relationship analysis complete');

      // Calculate network metrics
      const networkMetrics = await this.relationshipAnalyzer.calculateNetworkMetrics();
      this.emitProgress(90, 'Network metrics calculated');

      // Compile final analysis
      const analysis: DramaticaAnalysis = {
        characters: validatedCharacters,
        relationships,
        graph: relationshipResult.graph,
        metrics: {
          ...relationshipResult.metrics,
          ...networkMetrics,
          processingTime: Date.now(),
          textLength: text.length,
          characterCount: validatedCharacters.length
        }
      };

      this.emitProgress(100, 'Analysis complete');
      logger.info('Analysis completed successfully');

      return analysis;
    } catch (error) {
      logger.error('Error during analysis:', error);
      this.handleAnalysisError(error);
      throw error;
    }
  }

  async analyzeIncremental(text: string, previousAnalysis: DramaticaAnalysis): Promise<DramaticaAnalysis> {
    try {
      logger.info('Starting incremental analysis');
      this.emitProgress(0, 'Initializing incremental analysis');

      // Process new text
      const processedText = await this.preprocessText(text);
      this.emitProgress(20, 'Text preprocessing complete');

      // Detect new characters
      const newDetectionResult = await this.characterDetector.detect(processedText);
      const newCharacters = newDetectionResult.characters
        .filter(char => char.confidence >= this.options.confidenceThreshold);
      
      this.emitProgress(40, 'New character detection complete');

      // Merge with existing characters
      const mergedCharacters = await this.mergeCharacters(previousAnalysis.characters, newCharacters);
      this.emitProgress(60, 'Character merging complete');

      // Update relationships
      const updatedRelationships = await this.relationshipAnalyzer.analyzeRelationships(mergedCharacters);
      this.emitProgress(80, 'Relationship analysis updated');

      // Calculate updated metrics
      const updatedMetrics = await this.relationshipAnalyzer.calculateNetworkMetrics();
      this.emitProgress(90, 'Network metrics updated');

      // Compile updated analysis
      const analysis: DramaticaAnalysis = {
        characters: mergedCharacters,
        relationships: updatedRelationships.relationships,
        graph: updatedRelationships.graph,
        metrics: {
          ...updatedRelationships.metrics,
          ...updatedMetrics,
          processingTime: Date.now(),
          textLength: text.length + (previousAnalysis.metrics.textLength || 0),
          characterCount: mergedCharacters.length
        }
      };

      this.emitProgress(100, 'Incremental analysis complete');
      logger.info('Incremental analysis completed successfully');

      return analysis;
    } catch (error) {
      logger.error('Error during incremental analysis:', error);
      this.handleAnalysisError(error);
      throw error;
    }
  }

  async exportAnalysis(format: 'json' | 'csv'): Promise<string> {
    // Implementation for exporting analysis results
    throw new Error('Export functionality not implemented yet');
  }

  private async preprocessText(text: string): Promise<string> {
    try {
      // Clean and normalize text
      let processedText = await this.nlpUtils.cleanText(text);
      
      // Extract relevant sections if dialogue is included
      if (this.options.includeDialogue) {
        processedText = await this.nlpUtils.extractDialogue(processedText);
      }

      return processedText;
    } catch (error) {
      logger.error('Error preprocessing text:', error);
      throw new Error('Failed to preprocess text');
    }
  }

  private async validateCharacters(characters: DetectedCharacter[]): Promise<DetectedCharacter[]> {
    try {
      const validationPromises = characters.map(char => 
        this.characterDetector.validateCharacter(char)
      );
      
      const validationResults = await Promise.all(validationPromises);
      
      return characters.filter((_, index) => validationResults[index].isValid);
    } catch (error) {
      logger.error('Error validating characters:', error);
      throw new ValidationError('Failed to validate characters');
    }
  }

  private async mergeCharacters(
    existingCharacters: DetectedCharacter[],
    newCharacters: DetectedCharacter[]
  ): Promise<DetectedCharacter[]> {
    try {
      const mergedCharacters: DetectedCharacter[] = [...existingCharacters];

      for (const newChar of newCharacters) {
        const existingChar = mergedCharacters.find(char => 
          this.characterDetector.isSameCharacter(char, newChar)
        );

        if (existingChar) {
          const mergedChar = await this.characterDetector.mergeCharacters([existingChar, newChar]);
          const index = mergedCharacters.indexOf(existingChar);
          mergedCharacters[index] = mergedChar;
        } else {
          mergedCharacters.push(newChar);
        }
      }

      return mergedCharacters.slice(0, this.options.maxCharacters);
    } catch (error) {
      logger.error('Error merging characters:', error);
      throw new Error('Failed to merge characters');
    }
  }

  private emitProgress(percentage: number, stage: string) {
    const progress: AnalysisProgress = {
      percentage,
      stage,
      timestamp: Date.now()
    };
    this.emit('progress', progress);
  }

  private handleAnalysisError(error: any) {
    if (error instanceof CharacterDetectionError) {
      logger.error('Character detection error:', error);
    } else if (error instanceof RelationshipAnalysisError) {
      logger.error('Relationship analysis error:', error);
    } else if (error instanceof ValidationError) {
      logger.error('Validation error:', error);
    } else {
      logger.error('Unknown error during analysis:', error);
    }
  }
} 