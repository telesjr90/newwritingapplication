import { DramaticaPattern } from '@/utils/types/narrative';

export const getPatternStartTime = (pattern: DramaticaPattern): number => {
  // Calculate start time based on progression phases
  const firstPhase = pattern.progression[0];
  return new Date(firstPhase.phase).getTime();
};

export const getPatternEndTime = (pattern: DramaticaPattern): number => {
  // Calculate end time based on progression phases
  const lastPhase = pattern.progression[pattern.progression.length - 1];
  return new Date(lastPhase.phase).getTime();
};

export const getPatternDependencies = (pattern: DramaticaPattern): string[] => {
  // Analyze pattern dependencies based on throughline impact
  const dependencies: string[] = [];
  
  Object.entries(pattern.throughlineImpact).forEach(([throughline, impact]) => {
    if (impact > 0.7) { // High impact indicates dependency
      dependencies.push(throughline);
    }
  });

  return dependencies;
};

export const calculatePatternStrength = (pattern: DramaticaPattern): number => {
  const metrics = [
    pattern.characteristics.intensity,
    pattern.characteristics.complexity,
    pattern.characteristics.resolution,
    pattern.characteristics.throughlineAlignment
  ];

  return metrics.reduce((acc, val) => acc + val, 0) / metrics.length;
};

export const analyzePatternRelationships = (patterns: DramaticaPattern[]) => {
  const relationships: Array<{
    source: string;
    target: string;
    strength: number;
    type: 'support' | 'conflict' | 'neutral';
  }> = [];

  for (let i = 0; i < patterns.length; i++) {
    for (let j = i + 1; j < patterns.length; j++) {
      const source = patterns[i];
      const target = patterns[j];
      
      const strength = calculateRelationshipStrength(source, target);
      const type = determineRelationshipType(source, target);

      relationships.push({
        source: source.type,
        target: target.type,
        strength,
        type
      });
    }
  }

  return relationships;
};

const calculateRelationshipStrength = (a: DramaticaPattern, b: DramaticaPattern): number => {
  // Calculate relationship strength based on multiple factors
  const throughlineOverlap = calculateThroughlineOverlap(a, b);
  const elementSimilarity = calculateElementSimilarity(a, b);
  const progressionAlignment = calculateProgressionAlignment(a, b);

  return (throughlineOverlap + elementSimilarity + progressionAlignment) / 3;
};

const calculateThroughlineOverlap = (a: DramaticaPattern, b: DramaticaPattern): number => {
  const throughlines = new Set([
    ...Object.keys(a.throughlineImpact),
    ...Object.keys(b.throughlineImpact)
  ]);

  let overlap = 0;
  throughlines.forEach(throughline => {
    const impactA = a.throughlineImpact[throughline] || 0;
    const impactB = b.throughlineImpact[throughline] || 0;
    overlap += 1 - Math.abs(impactA - impactB);
  });

  return overlap / throughlines.size;
};

const calculateElementSimilarity = (a: DramaticaPattern, b: DramaticaPattern): number => {
  const commonElements = a.elements.filter(el => b.elements.includes(el));
  return commonElements.length / Math.max(a.elements.length, b.elements.length);
};

const calculateProgressionAlignment = (a: DramaticaPattern, b: DramaticaPattern): number => {
  // Calculate how well the progressions align
  const minLength = Math.min(a.progression.length, b.progression.length);
  let alignment = 0;

  for (let i = 0; i < minLength; i++) {
    alignment += 1 - Math.abs(a.progression[i].value - b.progression[i].value);
  }

  return alignment / minLength;
};

const determineRelationshipType = (
  a: DramaticaPattern,
  b: DramaticaPattern
): 'support' | 'conflict' | 'neutral' => {
  const strength = calculateRelationshipStrength(a, b);
  
  if (strength > 0.7) {return 'support';}
  if (strength < 0.3) {return 'conflict';}
  return 'neutral';
}; 

export interface PatternMetrics {
  strength: number;
  balance: number;
  coherence: number;
  throughlineAlignment: number;
}

export const analyzeDramaticaPatterns = (pattern: DramaticaPattern): PatternMetrics => {
  return {
    strength: calculatePatternStrength(pattern),
    balance: calculatePatternBalance(pattern),
    coherence: calculatePatternCoherence(pattern),
    throughlineAlignment: calculateThroughlineAlignment(pattern)
  };
};

export const calculatePatternBalance = (pattern: DramaticaPattern): number => {
  const throughlineValues = Object.values(pattern.throughlineImpact);
  const mean = throughlineValues.reduce((acc, val) => acc + val, 0) / throughlineValues.length;
  
  // Calculate standard deviation
  const variance = throughlineValues.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / throughlineValues.length;
  const stdDev = Math.sqrt(variance);

  // Lower standard deviation means better balance
  return 1 - (stdDev / mean);
};

export const calculatePatternCoherence = (pattern: DramaticaPattern): number => {
  // Check progression consistency
  const progressionCoherence = calculateProgressionCoherence(pattern.progression);
  
  // Check element relationships
  const elementCoherence = calculateElementCoherence(pattern.elements);
  
  // Check throughline alignment
  const throughlineCoherence = calculateThroughlineCoherence(pattern.throughlineImpact);

  return (progressionCoherence + elementCoherence + throughlineCoherence) / 3;
};

export const calculateThroughlineAlignment = (pattern: DramaticaPattern): number => {
  const { quad, dramaticFunction } = pattern.characteristics;
  
  // Check if throughline impacts align with the quad and dramatic function
  const alignmentScores = Object.entries(pattern.throughlineImpact).map(([throughline, impact]) => {
    const quadAlignment = isQuadAligned(quad, throughline) ? 1 : 0;
    const functionAlignment = isFunctionAligned(dramaticFunction, throughline) ? 1 : 0;
    return (quadAlignment + functionAlignment) / 2 * impact;
  });

  return alignmentScores.reduce((acc, score) => acc + score, 0) / alignmentScores.length;
};

const calculateProgressionCoherence = (progression: DramaticaPattern['progression']): number => {
  let coherence = 0;
  
  for (let i = 1; i < progression.length; i++) {
    const prev = progression[i - 1].value;
    const curr = progression[i].value;
    
    // Check for smooth progression
    coherence += 1 - Math.min(Math.abs(curr - prev), 1);
  }

  return coherence / (progression.length - 1);
};

const calculateElementCoherence = (elements: string[]): number => {
  // Implementation based on Dramatica element relationships
  return 0.8; // Placeholder
};

const calculateThroughlineCoherence = (throughlineImpact: Record<string, number>): number => {
  // Implementation based on Dramatica throughline relationships
  return 0.8; // Placeholder
};

const isQuadAligned = (quad: string, throughline: string): boolean => {
  // Implementation based on Dramatica quad relationships
  return true; // Placeholder
};

const isFunctionAligned = (dramaticFunction: string, throughline: string): boolean => {
  // Implementation based on Dramatica function relationships
  return true; // Placeholder
}; 
