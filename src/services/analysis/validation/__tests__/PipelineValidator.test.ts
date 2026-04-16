import type { StoryAnalysisResult } from '../../../../types/analysis';
import PipelineValidator from '../PipelineValidator';

describe('PipelineValidator', () => {
  let validator: PipelineValidator;
  let mockResult: StoryAnalysisResult;

  beforeEach(() => {
    validator = new PipelineValidator({
      strictMode: false,
      minCharacters: 2,
      minThemes: 1,
      minConfidence: 0.5,
    });

    mockResult = {
      characters: [
        {
          id: '1',
          name: 'Character 1',
          type: 'protagonist',
          confidence: 0.8,
          relationships: [{ target: '2', type: 'ally', strength: 0.7 }],
        },
        {
          id: '2',
          name: 'Character 2',
          type: 'antagonist',
          confidence: 0.9,
          relationships: [{ target: '1', type: 'enemy', strength: 0.6 }],
        },
      ],
      themes: [
        {
          id: '1',
          name: 'Theme 1',
          strength: 0.7,
          progression: [0.5, 0.6, 0.7],
        },
      ],
      metrics: {
        readability: 0.8,
        complexity: 0.7,
        coherence: 0.9,
        engagement: 0.85,
      },
    };
  });

  describe('basic validation', () => {
    it('should validate valid result successfully', () => {
      const result = validator.validate(mockResult);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
      expect(result.warnings).toHaveLength(0);
    });

    it('should handle empty result', () => {
      const emptyResult: StoryAnalysisResult = {
        characters: [],
        themes: [],
        metrics: {},
      };

      const result = validator.validate(emptyResult);
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(3); // character_count, theme_count, required_metrics
    });
  });

  describe('character validation', () => {
    it('should validate minimum character count', () => {
      mockResult.characters = [mockResult.characters[0]];
      const result = validator.validate(mockResult);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(expect.stringContaining('character_count'));
    });

    it('should validate character confidence', () => {
      mockResult.characters[0].confidence = 0.3;
      const result = validator.validate(mockResult);
      expect(result.warnings).toContain(expect.stringContaining('character_confidence'));
    });

    it('should validate relationship consistency', () => {
      mockResult.characters[0].relationships![0].strength = 1.5;
      const result = validator.validate(mockResult);
      expect(result.warnings).toContain(expect.stringContaining('relationship_consistency'));
    });
  });

  describe('theme validation', () => {
    it('should validate minimum theme count', () => {
      mockResult.themes = [];
      const result = validator.validate(mockResult);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(expect.stringContaining('theme_count'));
    });

    it('should validate theme progression', () => {
      mockResult.themes[0].progression = [];
      const result = validator.validate(mockResult);
      expect(result.warnings).toContain(expect.stringContaining('theme_progression'));
    });
  });

  describe('metrics validation', () => {
    it('should validate required metrics', () => {
      delete mockResult.metrics.readability;
      const result = validator.validate(mockResult);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(expect.stringContaining('required_metrics'));
    });

    it('should validate metric ranges', () => {
      mockResult.metrics.complexity = 1.5;
      const result = validator.validate(mockResult);
      expect(result.warnings).toContain(expect.stringContaining('metric_ranges'));
    });
  });

  describe('strict mode', () => {
    beforeEach(() => {
      validator = new PipelineValidator({ strictMode: true });
    });

    it('should fail validation on warnings in strict mode', () => {
      mockResult.characters[0].confidence = 0.3;
      const result = validator.validate(mockResult);
      expect(result.isValid).toBe(false);
    });

    it('should pass validation with no warnings in strict mode', () => {
      const result = validator.validate(mockResult);
      expect(result.isValid).toBe(true);
    });
  });

  describe('custom rules', () => {
    it('should allow adding custom rules', () => {
      validator.addRule({
        id: 'custom_rule',
        description: 'Custom validation rule',
        severity: 'error',
        validate: () => ({ valid: false, message: 'Custom error' }),
      });

      const result = validator.validate(mockResult);
      expect(result.errors).toContain('custom_rule: Custom error');
    });

    it('should allow removing rules', () => {
      validator.removeRule('character_count');
      mockResult.characters = [];

      const result = validator.validate(mockResult);
      expect(result.errors).not.toContain(expect.stringContaining('character_count'));
    });
  });

  describe('configuration', () => {
    it('should update configuration', () => {
      validator.updateConfig({ minCharacters: 3 });
      const result = validator.validate(mockResult);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(expect.stringContaining('character_count'));
    });

    it('should handle partial config updates', () => {
      const originalConfig = validator['config'];
      validator.updateConfig({ minCharacters: 3 });
      expect(validator['config']).toEqual({
        ...originalConfig,
        minCharacters: 3,
      });
    });
  });

  describe('events', () => {
    it('should emit validation_complete event', () => {
      const callback = jest.fn();
      validator.on('validation_complete', callback);

      validator.validate(mockResult);

      expect(callback).toHaveBeenCalledWith({
        isValid: true,
        errors: [],
        warnings: [],
      });
    });
  });

  describe('validation details', () => {
    it('should include validation details in result', () => {
      const result = validator.validate(mockResult);
      expect(result.details).toEqual({
        characterCount: 2,
        themeCount: 1,
        metricsPresent: 4,
        averageConfidence: 0.85,
      });
    });

    it('should handle missing confidence values', () => {
      delete mockResult.characters[0].confidence;
      delete mockResult.characters[1].confidence;

      const result = validator.validate(mockResult);
      expect(result.details.averageConfidence).toBe(0);
    });
  });
});
