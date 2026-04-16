interface StyleMetricsResult {
  // Basic Text Analysis
  basicMetrics: {
    wordCount: number;
    sentenceCount: number;
    averageWordsPerSentence: number;
    lexicalDensity: number;
    readabilityScores: {
      fleschKincaid: number;
    };
    clauseAnalysis: {
      simpleCount: number;
      complexCount: number;
      compoundCount: number;
    };
    subordinationIndex: number;
  };

  // Stylometric Analysis
  stylometricMetrics: {
    sentenceVariation: number;
    punctuationDensity: number;
    functionWordRatio: number;
    vocabularyComplexity: number;
  };

  // Pacing Analysis
  pacing: {
    fastPaced: number;
    mediumPaced: number;
    slowPaced: number;
  };
}

export const styleMetrics = {
  analyze: async (content: string): Promise<StyleMetricsResult> => {
    if (!content) {
      throw new Error('No content provided for analysis');
    }

    // Split content into words and sentences
    const words = content.split(/\s+/).filter(word => word.length > 0);
    const sentences = content.split(/[.!?]+\s*/).filter(sentence => sentence.length > 0);
    const uniqueWords = new Set(words.map(word => word.toLowerCase()));

    // Basic Text Analysis
    const wordCount = words.length;
    const sentenceCount = sentences.length;
    const averageWordsPerSentence = sentenceCount > 0 ? wordCount / sentenceCount : 0;

    // Calculate lexical density
    const functionWords = new Set([
      'the',
      'be',
      'to',
      'of',
      'and',
      'a',
      'in',
      'that',
      'have',
      'i',
      'it',
      'for',
      'not',
      'on',
      'with',
      'he',
      'as',
      'you',
      'do',
      'at',
    ]);
    const contentWords = words.filter(word => !functionWords.has(word.toLowerCase())).length;
    const lexicalDensity = wordCount > 0 ? contentWords / wordCount : 0;

    // Calculate Flesch-Kincaid readability score
    const syllableCount = words.reduce((count, word) => count + countSyllables(word), 0);
    const fleschKincaid =
      206.835 - 1.015 * averageWordsPerSentence - 84.6 * (syllableCount / wordCount);

    // Analyze clause structure
    const simpleCount = sentences.filter(s => !s.includes(',') && !s.includes(';')).length;
    const complexCount = sentences.filter(
      s => s.includes('because') || s.includes('although') || s.includes('if')
    ).length;
    const compoundCount = sentences.filter(
      s => s.includes(',') || s.includes(';') || s.includes('and')
    ).length;

    // Calculate subordination index
    const subordinationIndex = sentenceCount > 0 ? complexCount / sentenceCount : 0;

    // Stylometric Analysis
    const sentenceLengths = sentences.map(s => s.split(/\s+/).filter(w => w.length > 0).length);
    const sentenceLengthVariation = calculateStandardDeviation(sentenceLengths);
    const sentenceVariation = sentenceLengthVariation / averageWordsPerSentence;

    const punctuationCount = (content.match(/[.,!?;:]/g) || []).length;
    const punctuationDensity = wordCount > 0 ? punctuationCount / wordCount : 0;

    const functionWordCount = words.filter(word => functionWords.has(word.toLowerCase())).length;
    const functionWordRatio = wordCount > 0 ? functionWordCount / wordCount : 0;

    const vocabularyComplexity = wordCount > 0 ? uniqueWords.size / wordCount : 0;

    // Pacing Analysis
    const shortSentences = sentenceLengths.filter(length => length < 10).length;
    const mediumSentences = sentenceLengths.filter(length => length >= 10 && length <= 20).length;
    const longSentences = sentenceLengths.filter(length => length > 20).length;
    const totalSentences = sentences.length || 1;

    return {
      basicMetrics: {
        wordCount,
        sentenceCount,
        averageWordsPerSentence,
        lexicalDensity,
        readabilityScores: {
          fleschKincaid: Math.max(0, Math.min(100, fleschKincaid)),
        },
        clauseAnalysis: {
          simpleCount,
          complexCount,
          compoundCount,
        },
        subordinationIndex,
      },
      stylometricMetrics: {
        sentenceVariation,
        punctuationDensity,
        functionWordRatio,
        vocabularyComplexity,
      },
      pacing: {
        fastPaced: shortSentences / totalSentences,
        mediumPaced: mediumSentences / totalSentences,
        slowPaced: longSentences / totalSentences,
      },
    };
  },
};

// Helper function to count syllables in a word
function countSyllables(word: string): number {
  word = word.toLowerCase();
  word = word.replace(/(?:[^laeiouy]|ed|[^laeiouy]e)$/, '');
  word = word.replace(/^y/, '');
  const syllables = word.match(/[aeiouy]{1,2}/g);
  return syllables ? syllables.length : 1;
}

// Helper function to calculate standard deviation
function calculateStandardDeviation(values: number[]): number {
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const squareDiffs = values.map(value => Math.pow(value - mean, 2));
  const avgSquareDiff = squareDiffs.reduce((sum, value) => sum + value, 0) / values.length;
  return Math.sqrt(avgSquareDiff);
}
