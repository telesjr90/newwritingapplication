import { describe, it, expect } from 'vitest';
import { BiasLevelCalculator } from '../core/analysis/BiasLevelCalculator';
import { CognitivePattern } from '../../types/cognitive';

describe('BiasLevelCalculator', () => {
  const mockPattern: CognitivePattern = {
    id: 'test-bias',
    name: 'Test Bias',
    description: 'A test bias pattern',
    confidence: 0.8,
    severity: 0.9
  };

  it('should calculate bias level correctly', () => {
    const calculator = new BiasLevelCalculator();
    const result = calculator.calculateBiasLevel(mockPattern);
    expect(result).toBeDefined();
    expect(typeof result).toBe('number');
    expect(result).toBeGreaterThanOrEqual(0);
    expect(result).toBeLessThanOrEqual(1);
  });

  it('should handle patterns with different severities', () => {
    const calculator = new BiasLevelCalculator();
    
    const lowSeverityPattern: CognitivePattern = {
      ...mockPattern,
      severity: 0.3
    };
    
    const mediumSeverityPattern: CognitivePattern = {
      ...mockPattern,
      severity: 0.6
    };
    
    const highSeverityPattern: CognitivePattern = {
      ...mockPattern,
      severity: 0.9
    };

    const lowResult = calculator.calculateBiasLevel(lowSeverityPattern);
    const mediumResult = calculator.calculateBiasLevel(mediumSeverityPattern);
    const highResult = calculator.calculateBiasLevel(highSeverityPattern);

    expect(lowResult).toBeLessThan(mediumResult);
    expect(mediumResult).toBeLessThan(highResult);
  });

  it('should handle patterns with zero severity', () => {
    const calculator = new BiasLevelCalculator();
    const patternWithZeroSeverity: CognitivePattern = {
      id: 'no-severity',
      name: 'Zero Severity Bias',
      description: 'A bias pattern with zero severity',
      confidence: 0.5,
      severity: 0
    };

    const result = calculator.calculateBiasLevel(patternWithZeroSeverity);
    expect(result).toBeDefined();
    expect(typeof result).toBe('number');
    expect(result).toBeGreaterThanOrEqual(0);
    expect(result).toBeLessThanOrEqual(1);
    expect(result).toBe(0);
  });
}); 