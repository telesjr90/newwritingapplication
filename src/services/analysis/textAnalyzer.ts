interface Chapter {
  id: string;
  title: string;
  content: string;
  wordCount: number;
  readingTime: number;
}

interface TextAnalysis {
  chapters: Chapter[];
  metadata: {
    totalWords: number;
    totalChapters: number;
    estimatedReadingTime: number;
    averageChapterLength: number;
  };
  themes: string[];
  characters: Array<{
    name: string;
    mentions: number;
    firstAppearance: string;
  }>;
}

export class TextAnalyzer {
  private static readonly WORDS_PER_MINUTE = 250;

  private static extractChapters(text: string): Chapter[] {
    // Split text into chapters based on common chapter markers
    const chapterMarkers = /Chapter \d+|CHAPTER \d+/g;
    const chapters = text.split(chapterMarkers).filter(Boolean);
    const titles = text.match(chapterMarkers) || [];

    return chapters.map((content, index) => {
      const wordCount = this.countWords(content);
      return {
        id: `chapter_${index + 1}`,
        title: titles[index] || `Chapter ${index + 1}`,
        content: content.trim(),
        wordCount,
        readingTime: Math.ceil(wordCount / this.WORDS_PER_MINUTE),
      };
    });
  }

  private static countWords(text: string): number {
    return text.trim().split(/\s+/).length;
  }

  private static extractCharacters(text: string): Array<{
    name: string;
    mentions: number;
    firstAppearance: string;
  }> {
    // This is a simplified character extraction
    // In a real app, this would use NLP to identify proper nouns and entities
    const properNouns = text.match(/[A-Z][a-z]+(?:\s[A-Z][a-z]+)*/g) || [];
    const characters = new Map<
      string,
      { mentions: number; firstAppearance: string }
    >();

    properNouns.forEach(name => {
      if (!characters.has(name)) {
        const firstAppearance = text.substring(
          Math.max(0, text.indexOf(name) - 50),
          text.indexOf(name) + 50
        );
        characters.set(name, { mentions: 1, firstAppearance });
      } else {
        const char = characters.get(name)!;
        characters.set(name, { ...char, mentions: char.mentions + 1 });
      }
    });

    return Array.from(characters.entries())
      .filter(([_, data]) => data.mentions > 3) // Filter out likely non-characters
      .map(([name, data]) => ({
        name,
        ...data,
      }))
      .sort((a, b) => b.mentions - a.mentions);
  }

  private static identifyThemes(text: string): string[] {
    // This is a simplified theme identification
    // In a real app, this would use NLP and sentiment analysis
    const commonThemes = [
      'love',
      'death',
      'friendship',
      'betrayal',
      'hope',
      'fear',
      'power',
      'family',
      'justice',
      'redemption',
    ];

    return commonThemes.filter(theme => {
      const regex = new RegExp(`\\b${theme}\\b`, 'gi');
      const matches = text.match(regex);
      return matches && matches.length > 2;
    });
  }

  public static analyze(text: string): TextAnalysis {
    const chapters = this.extractChapters(text);
    const totalWords = chapters.reduce(
      (sum, chapter) => sum + chapter.wordCount,
      0
    );
    const characters = this.extractCharacters(text);
    const themes = this.identifyThemes(text);

    return {
      chapters,
      metadata: {
        totalWords,
        totalChapters: chapters.length,
        estimatedReadingTime: Math.ceil(totalWords / this.WORDS_PER_MINUTE),
        averageChapterLength: Math.round(totalWords / chapters.length),
      },
      themes,
      characters,
    };
  }
}
