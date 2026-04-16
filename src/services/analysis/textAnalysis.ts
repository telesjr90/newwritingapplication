import {
  AnalysisCategory,
  AnalysisResult,
  TextMetrics,
  TextSuggestion,
} from '@/services/analysis/types/analysis';

export function analyzeText(text: string, projectId: number): AnalysisResult {
  // Calculate readability using Flesch-Kincaid formula
  const words = text.trim().split(/\s+/);
  const sentences = text.split(/[.!?]+/).filter(Boolean);
  const syllables = countSyllables(text);

  const readability = calculateReadability(
    words.length,
    sentences.length,
    syllables
  );
  const complexity = calculateComplexity(text);
  const sentiment = calculateSentiment(text);
  const engagement = calculateEngagement(text);

  const metrics: TextMetrics = {
    readability,
    complexity,
    sentiment,
    engagement,
  };

  const suggestions = generateSuggestions(metrics, text);

  return {
    id: Date.now(), // Generate a unique ID
    projectId,
    type: AnalysisCategory.COGNITIVE,
    timestamp: new Date().toISOString(),
    data: {
      confidence: 0.85,
      summary: 'Text analysis results',
      details: {
        wordCount: words.length,
        sentenceCount: sentences.length,
        syllableCount: syllables,
      },
      recommendations: suggestions.map(s => s.message),
    },
    metrics,
    suggestions,
  };
}

function countSyllables(text: string): number {
  const words = text.toLowerCase().split(/\s+/);
  let count = 0;

  for (const word of words) {
    count +=
      word
        .replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '')
        .match(/[aeiouy]{1,2}/g)?.length || 1;
  }

  return count;
}

function calculateReadability(
  wordCount: number,
  sentenceCount: number,
  syllableCount: number
): number {
  if (wordCount === 0 || sentenceCount === 0) {return 0;}

  const wordsPerSentence = wordCount / sentenceCount;
  const syllablesPerWord = syllableCount / wordCount;

  // Flesch-Kincaid Grade Level formula
  const score = 0.39 * wordsPerSentence + 11.8 * syllablesPerWord - 15.59;

  // Convert to 0-100 scale
  return Math.min(Math.max(((100 - score) / 18) * 100, 0), 100);
}

function calculateComplexity(text: string): {
  vocabulary: number;
  structure: number;
} {
  const words = text.toLowerCase().split(/\s+/);
  const sentences = text.split(/[.!?]+/).filter(Boolean);
  const uniqueWords = new Set(words.map(w => w.toLowerCase()));

  // Vocabulary complexity (0-100)
  const vocabularyComplexity = Math.min(
    100,
    (uniqueWords.size / words.length) * 100 * 2
  );

  // Structure complexity based on sentence length variation (0-100)
  const sentenceLengths = sentences.map(s => s.trim().split(/\s+/).length);
  const avgLength =
    sentenceLengths.reduce((a, b) => a + b, 0) / sentences.length;
  const variance =
    sentenceLengths.reduce((a, b) => a + Math.pow(b - avgLength, 2), 0) /
    sentences.length;
  const structureComplexity = Math.min(
    100,
    (Math.sqrt(variance) / avgLength) * 100
  );

  return {
    vocabulary: Math.round(vocabularyComplexity),
    structure: Math.round(structureComplexity),
  };
}

function calculateSentiment(text: string): number {
  const positiveWords = [
    'good',
    'great',
    'excellent',
    'happy',
    'love',
    'wonderful',
    'best',
    'beautiful',
    'trust',
    'respect',
    'admire',
    'support',
    'help',
  ];
  const negativeWords = [
    'bad',
    'terrible',
    'awful',
    'hate',
    'worst',
    'poor',
    'horrible',
    'ugly',
    'distrust',
    'dislike',
    'oppose',
    'fight',
    'argue',
  ];

  const words = text.toLowerCase().split(/\s+/);
  let score = 50; // Neutral starting point

  words.forEach(word => {
    if (positiveWords.includes(word)) {score += 5;}
    if (negativeWords.includes(word)) {score -= 5;}
  });

  return Math.min(Math.max(score, 0), 100);
}

function calculateEngagement(text: string): number {
  // Calculate engagement based on various factors
  const sentences = text.split(/[.!?]+/).filter(Boolean);
  const words = text.trim().split(/\s+/);
  const dialogueCount = (text.match(/["'].*?["']/g) || []).length;
  const descriptiveWords = words.filter(
    word => word.endsWith('ly') || word.endsWith('ing') || word.endsWith('ed')
  ).length;

  const factors = {
    sentenceVariation: Math.min(
      1,
      sentences.map(s => s.length).reduce((a, b) => Math.max(a, b), 0) / 100
    ),
    dialogueDensity: Math.min(1, dialogueCount / sentences.length),
    descriptiveDensity: Math.min(1, (descriptiveWords / words.length) * 3),
  };

  const engagementScore =
    (factors.sentenceVariation * 0.4 +
      factors.dialogueDensity * 0.3 +
      factors.descriptiveDensity * 0.3) *
    100;

  return Math.round(engagementScore);
}

function generateSuggestions(
  metrics: TextMetrics,
  text: string
): TextSuggestion[] {
  const suggestions: TextSuggestion[] = [];

  if (metrics.readability < 60) {
    suggestions.push({
      type: 'improvement',
      message: 'Consider simplifying your sentences to improve readability.',
      details: 'Use shorter sentences and simpler words where possible.',
    });
  }

  if (metrics.complexity.vocabulary > 80) {
    suggestions.push({
      type: 'warning',
      message: 'Your vocabulary might be too complex for some readers.',
      details: 'Consider using more common words to improve understanding.',
    });
  }

  if (metrics.complexity.structure > 80) {
    suggestions.push({
      type: 'warning',
      message: 'Your sentence structure is quite complex.',
      details: 'Try varying sentence length and structure for better flow.',
    });
  }

  if (metrics.engagement < 50) {
    suggestions.push({
      type: 'improvement',
      message: 'Your text could be more engaging.',
      details: 'Try adding more descriptive language and dialogue.',
    });
  }

  if (text.length < 100) {
    suggestions.push({
      type: 'info',
      message: 'Add more content to get a more accurate analysis.',
    });
  }

  return suggestions;
}
