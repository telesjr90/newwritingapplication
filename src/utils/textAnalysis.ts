import { HighlightInfo, Suggestion, WritingMetrics } from '@/utils/types/writing';
import { HighlightRule } from '@/utils/types/highlightRules';

export const calculateReadabilityMetrics = (text: string): WritingMetrics => {
  if (!text.trim()) {
    return {
      readabilityScore: 0,
      wordCount: 0,
      sentenceCount: 0,
      paragraphCount: 0,
      readingTime: 0,
      averageWordsPerSentence: 0,
      criteria: {
        sentenceComplexity: 0,
        wordVariety: 0,
        styleConsistency: 0,
        grammarAccuracy: 100,
      },
    };
  }

  const words = text.trim().split(/\s+/);
  const sentences = text.split(/[.!?]+/).filter(Boolean);
  const paragraphs = text.split(/\n\s*\n/).filter(Boolean);
  
  const wordCount = words.length;
  const sentenceCount = sentences.length;
  const paragraphCount = paragraphs.length;
  const averageWordsPerSentence = sentenceCount > 0 ? wordCount / sentenceCount : 0;
  
  // Calculate reading time (assuming 200 words per minute)
  const readingTime = wordCount / 200;

  // Calculate unique words ratio for word variety
  const uniqueWords = new Set(words.map(w => w.toLowerCase()));
  const wordVariety = (uniqueWords.size / wordCount) * 100;

  // Calculate sentence complexity based on average words per sentence
  const sentenceComplexity = Math.min(
    100,
    Math.max(0, 100 - Math.abs(averageWordsPerSentence - 15) * 5)
  );

  // Calculate style consistency based on paragraph length variation
  const paragraphLengths = paragraphs.map(p => p.split(/\s+/).length);
  const avgParagraphLength = paragraphLengths.reduce((a, b) => a + b, 0) / paragraphCount;
  const paragraphVariation = paragraphLengths.reduce(
    (acc, len) => acc + Math.abs(len - avgParagraphLength),
    0
  ) / paragraphCount;
  const styleConsistency = Math.max(0, 100 - paragraphVariation * 5);

  // Calculate overall readability score
  const readabilityScore = (
    sentenceComplexity * 0.3 +
    wordVariety * 0.2 +
    styleConsistency * 0.2 +
    100 * 0.3 // Grammar accuracy (placeholder)
  );

  return {
    readabilityScore,
    wordCount,
    sentenceCount,
    paragraphCount,
    readingTime,
    averageWordsPerSentence,
    criteria: {
      sentenceComplexity,
      wordVariety,
      styleConsistency,
      grammarAccuracy: 100, // Placeholder value
    },
  };
};

export const analyzeText = (
  text: string,
  rules: HighlightRule[]
): { highlights: HighlightInfo[]; suggestions: Suggestion[] } => {
  const highlights: HighlightInfo[] = [];
  const suggestions: Suggestion[] = [];

  if (!text.trim()) {
    return { highlights, suggestions };
  }

  rules.forEach(rule => {
    const matches = Array.from(text.matchAll(rule.pattern));
    
    matches.forEach((match, index) => {
      if (match.index === undefined) {return;}

      const start = match.index;
      const end = start + match[0].length;
      const id = `${rule.id}-${index}`;

      highlights.push({
        id,
        start,
        end,
        type: rule.type,
        severity: rule.severity,
        message: rule.message,
      });

      if (rule.suggestion) {
        suggestions.push({
          id,
          type: rule.type,
          content: rule.message,
          start,
          end,
          replacement: rule.suggestion(match[0]),
          severity: rule.severity,
          range: [start, end],
        });
      }
    });
  });

  return {
    highlights: highlights.sort((a, b) => a.start - b.start),
    suggestions: suggestions.sort((a, b) => a.start - b.start),
  };
};
