import { useMemo } from 'react';

export interface WordCountStats {
  wordCount: number;
  charCount: number;
}

export const useWordCount = (text: string): WordCountStats => {
  return useMemo(() => {
    // Remove HTML tags and normalize whitespace
    const cleanText = text
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    // Count characters (excluding whitespace)
    const charCount = cleanText.replace(/\s/g, '').length;

    // Count words (split by whitespace)
    const wordCount = cleanText ? cleanText.split(/\s+/).length : 0;

    return {
      wordCount,
      charCount,
    };
  }, [text]);
};
