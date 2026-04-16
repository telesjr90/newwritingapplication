import { WritingStats, WritingMetrics } from '@/utils/types/writing';

export const calculateWritingStats = (
  text: string,
  metrics: WritingMetrics
): WritingStats => {
  const sentences = text.split(/[.!?]+/).filter(Boolean);
  const words = text.split(/\s+/);
  const uniqueWords = new Set(words.map(w => w.toLowerCase()));

  // Calculate sentence complexity distribution
  const complexityCounts = {
    simple: 0,
    moderate: 0,
    complex: 0,
  };

  sentences.forEach(sentence => {
    const wordCount = sentence.split(/\s+/).length;
    if (wordCount <= 10) {complexityCounts.simple++;}
    else if (wordCount <= 20) {complexityCounts.moderate++;}
    else {complexityCounts.complex++;}
  });

  // Calculate word usage statistics
  const wordUsage = {
    unique: uniqueWords.size,
    repeated: words.length - uniqueWords.size,
    advanced: countAdvancedWords(words),
  };

  // Calculate quality metrics
  const qualityMetrics = {
    clarity: calculateClarity(metrics),
    engagement: calculateEngagement(text, metrics),
    flow: calculateFlow(sentences, metrics),
  };

  return {
    complexity: {
      simple: (complexityCounts.simple / sentences.length) * 100,
      moderate: (complexityCounts.moderate / sentences.length) * 100,
      complex: (complexityCounts.complex / sentences.length) * 100,
    },
    wordUsage: {
      unique: (wordUsage.unique / words.length) * 100,
      repeated: (wordUsage.repeated / words.length) * 100,
      advanced: (wordUsage.advanced / words.length) * 100,
    },
    qualityMetrics,
  };
};

const countAdvancedWords = (words: string[]): number => {
  // This is a simplified implementation
  // In a real app, we would use a dictionary of advanced words
  return words.filter(word => word.length > 8).length;
};

const calculateClarity = (metrics: WritingMetrics): number => {
  const readabilityWeight = 0.4;
  const complexityWeight = 0.3;
  const suggestionWeight = 0.3;

  const readabilityScore = Math.min(metrics.readabilityScore / 12, 1) * 100;
  const complexityScore = metrics.criteria.sentenceComplexity;
  const suggestionScore = 100 - (metrics.suggestions.length * 5);

  return Math.round(
    readabilityScore * readabilityWeight +
    complexityScore * complexityWeight +
    suggestionScore * suggestionWeight
  );
};

const calculateEngagement = (text: string, metrics: WritingMetrics): number => {
  const sentences = text.split(/[.!?]+/).filter(Boolean);
  
  // Calculate sentence variety
  const sentenceLengths = sentences.map(s => s.split(/\s+/).length);
  const avgLength = sentenceLengths.reduce((a, b) => a + b, 0) / sentenceLengths.length;
  const lengthVariety = sentenceLengths.reduce(
    (acc, len) => acc + Math.abs(len - avgLength),
    0
  ) / sentenceLengths.length;

  // Calculate punctuation variety
  const punctuationCount = (text.match(/[.!?]/g) || []).length;
  const punctuationVariety = punctuationCount / sentences.length;

  // Calculate word variety
  const wordVarietyScore = metrics.criteria.wordVariety;

  const varietyWeight = 0.4;
  const wordWeight = 0.3;
  const punctuationWeight = 0.3;

  return Math.round(
    (lengthVariety * 10) * varietyWeight +
    wordVarietyScore * wordWeight +
    (punctuationVariety * 33.33) * punctuationWeight
  );
};

const calculateFlow = (sentences: string[], metrics: WritingMetrics): number => {
  // Calculate transition smoothness
  const transitionScore = sentences.reduce((score, sentence, index) => {
    if (index === 0) {return score;}
    const prevWords = new Set(sentences[index - 1].toLowerCase().split(/\s+/));
    const currentWords = new Set(sentence.toLowerCase().split(/\s+/));
    const commonWords = new Set(
      [...prevWords].filter(word => currentWords.has(word))
    );
    return score + (commonWords.size / Math.max(prevWords.size, currentWords.size));
  }, 0) / (sentences.length - 1);

  // Calculate rhythm score based on sentence length patterns
  const lengthPattern = sentences.map(s => s.split(/\s+/).length);
  const rhythmScore = lengthPattern.reduce((score, len, index) => {
    if (index === 0) {return score;}
    const diff = Math.abs(len - lengthPattern[index - 1]);
    return score + (diff < 5 ? 1 : diff < 10 ? 0.5 : 0);
  }, 0) / (sentences.length - 1);

  const transitionWeight = 0.4;
  const rhythmWeight = 0.3;
  const styleWeight = 0.3;

  return Math.round(
    transitionScore * 100 * transitionWeight +
    rhythmScore * 100 * rhythmWeight +
    metrics.criteria.styleConsistency * styleWeight
  );
}; 
