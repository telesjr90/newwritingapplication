import { EventEmitter } from 'events';
import type { StoryAnalysisResult, ValidationResult } from '../../../types/analysis';

export interface ValidationRule {
  id: string;
  description: string;
  severity: 'error' | 'warning';
  validate: (result: StoryAnalysisResult) => {
    valid: boolean;
    message?: string;
  };
}

export interface ValidationConfig {
  strictMode: boolean;
  minCharacters: number;
  minThemes: number;
  minConfidence: number;
  requiredMetrics: string[];
}

class PipelineValidator extends EventEmitter {
  private config: ValidationConfig;
  private rules: ValidationRule[] = [];

  constructor(config: Partial<ValidationConfig> = {}) {
    super();
    this.config = {
      strictMode: config.strictMode ?? false,
      minCharacters: config.minCharacters ?? 2,
      minThemes: config.minThemes ?? 1,
      minConfidence: config.minConfidence ?? 0.5,
      requiredMetrics: config.requiredMetrics ?? [
        'readability',
        'complexity',
        'coherence',
        'engagement',
      ],
    };
    this.initializeRules();
  }

  private initializeRules(): void {
    this.rules = [
      {
        id: 'character_count',
        description: 'Validates minimum number of characters',
        severity: 'error',
        validate: (result: StoryAnalysisResult) => ({
          valid: result.characters.length >= this.config.minCharacters,
          message: `Found ${result.characters.length} characters, minimum required is ${this.config.minCharacters}`,
        }),
      },
      {
        id: 'theme_count',
        description: 'Validates minimum number of themes',
        severity: 'error',
        validate: (result: StoryAnalysisResult) => ({
          valid: result.themes.length >= this.config.minThemes,
          message: `Found ${result.themes.length} themes, minimum required is ${this.config.minThemes}`,
        }),
      },
      {
        id: 'character_confidence',
        description: 'Validates character analysis confidence',
        severity: 'warning',
        validate: (result: StoryAnalysisResult) => {
          const lowConfidenceChars = result.characters.filter(
            char => char.confidence < this.config.minConfidence
          );
          return {
            valid: lowConfidenceChars.length === 0,
            message:
              lowConfidenceChars.length > 0
                ? `Found ${lowConfidenceChars.length} characters with low confidence`
                : undefined,
          };
        },
      },
      {
        id: 'required_metrics',
        description: 'Validates presence of required metrics',
        severity: 'error',
        validate: (result: StoryAnalysisResult) => {
          const missingMetrics = this.config.requiredMetrics.filter(
            metric => !(metric in result.metrics)
          );
          return {
            valid: missingMetrics.length === 0,
            message:
              missingMetrics.length > 0
                ? `Missing required metrics: ${missingMetrics.join(', ')}`
                : undefined,
          };
        },
      },
      {
        id: 'metric_ranges',
        description: 'Validates metric values are within valid ranges',
        severity: 'warning',
        validate: (result: StoryAnalysisResult) => {
          const invalidMetrics = Object.entries(result.metrics)
            .filter(([_, value]) => value < 0 || value > 1)
            .map(([key]) => key);
          return {
            valid: invalidMetrics.length === 0,
            message:
              invalidMetrics.length > 0
                ? `Metrics outside valid range (0-1): ${invalidMetrics.join(', ')}`
                : undefined,
          };
        },
      },
      {
        id: 'relationship_consistency',
        description: 'Validates relationship consistency between characters',
        severity: 'warning',
        validate: (result: StoryAnalysisResult) => {
          const relationships = result.characters
            .flatMap(char => char.relationships || [])
            .filter(rel => rel.strength < 0 || rel.strength > 1);
          return {
            valid: relationships.length === 0,
            message:
              relationships.length > 0
                ? `Found ${relationships.length} relationships with invalid strength values`
                : undefined,
          };
        },
      },
      {
        id: 'theme_progression',
        description: 'Validates theme progression data',
        severity: 'warning',
        validate: (result: StoryAnalysisResult) => {
          const themesWithoutProgression = result.themes.filter(
            theme => !theme.progression || theme.progression.length === 0
          );
          return {
            valid: themesWithoutProgression.length === 0,
            message:
              themesWithoutProgression.length > 0
                ? `Found ${themesWithoutProgression.length} themes without progression data`
                : undefined,
          };
        },
      },
    ];
  }

  validate(result: StoryAnalysisResult): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    this.rules.forEach(rule => {
      const { valid, message } = rule.validate(result);
      if (!valid && message) {
        if (rule.severity === 'error') {
          errors.push(`${rule.id}: ${message}`);
        } else {
          warnings.push(`${rule.id}: ${message}`);
        }
      }
    });

    const isValid = this.config.strictMode
      ? errors.length === 0 && warnings.length === 0
      : errors.length === 0;

    this.emit('validation_complete', { isValid, errors, warnings });

    return {
      isValid,
      errors,
      warnings,
      details: {
        characterCount: result.characters.length,
        themeCount: result.themes.length,
        metricsPresent: Object.keys(result.metrics).length,
        averageConfidence: this.calculateAverageConfidence(result),
      },
    };
  }

  private calculateAverageConfidence(result: StoryAnalysisResult): number {
    const confidences = result.characters
      .map(char => char.confidence)
      .filter(conf => typeof conf === 'number');
    return confidences.length > 0
      ? confidences.reduce((sum, conf) => sum + conf, 0) / confidences.length
      : 0;
  }

  addRule(rule: ValidationRule): void {
    this.rules.push(rule);
  }

  removeRule(ruleId: string): void {
    this.rules = this.rules.filter(rule => rule.id !== ruleId);
  }

  updateConfig(config: Partial<ValidationConfig>): void {
    this.config = {
      ...this.config,
      ...config,
    };
  }

  getRules(): ValidationRule[] {
    return [...this.rules];
  }
}

export const pipelineValidator = new PipelineValidator();
export default PipelineValidator;
