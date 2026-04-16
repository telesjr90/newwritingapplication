import { CognitivePattern } from '@/utils/analysis/types/cognitive';

export class BiasLevelCalculator {
  calculateBiasLevel(pattern: CognitivePattern): number {
    // Base calculation starts with confidence
    let biasLevel = pattern.confidence;

    // Multiply by severity (which is already a number between 0 and 1)
    biasLevel *= pattern.severity;

    // Ensure the result is between 0 and 1
    return Math.max(0, Math.min(1, biasLevel));
  }
} 
