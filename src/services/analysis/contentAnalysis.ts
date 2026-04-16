import {
    CharacterRelationship,
    EmotionalPoint,
    ThemeProgression,
    analyzeCharacterRelationships,
    analyzeEmotionalArcs,
    analyzeThemeProgressions
} from '@/services/analysis/advancedAnalysis';

export interface Character {
  name: string;
  mentions: number;
  firstMention: number;
  contexts: string[];
}

export interface Theme {
  name: string;
  keywords: string[];
  strength: number;
  paragraphs: number[];
}

export interface ContentAnalysis {
  characters: Character[];
  themes: Theme[];
  plotPoints: string[];
  emotionalArcs: EmotionalPoint[];
  characterRelationships: CharacterRelationship[];
  themeProgressions: ThemeProgression[];
}

const COMMON_TITLES = ['mr', 'mrs', 'ms', 'dr', 'prof', 'sir', 'lady', 'lord'];

export function analyzeContent(text: string): ContentAnalysis {
  const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0);

  // Basic analysis
  const characters = detectCharacters(paragraphs);
  const themes = analyzeThemes(paragraphs);
  const plotPoints = detectPlotPoints(paragraphs);

  // Advanced analysis
  const emotionalArcs = analyzeEmotionalArcs(text);
  const characterRelationships = analyzeCharacterRelationships(characters, text);
  const themeProgressions = analyzeThemeProgressions(
    text,
    themes.map(t => t.name)
  );

  return {
    characters,
    themes,
    plotPoints,
    emotionalArcs,
    characterRelationships,
    themeProgressions
  };
}

function detectCharacters(paragraphs: string[]): Character[] {
  const characters: Map<string, Character> = new Map();

  paragraphs.forEach((paragraph, paragraphIndex) => {
    // Find potential names (capitalized words preceded by titles or standalone)
    const words = paragraph.split(/\s+/);

    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      const prevWord = words[i - 1]?.toLowerCase();

      // Check if word is capitalized and either follows a title or stands alone
      if (word.match(/^[A-Z][a-z]+$/)) {
        if (!prevWord || COMMON_TITLES.includes(prevWord.replace(/[.,!?]$/, ''))) {
          const name = word.replace(/[.,!?]$/, '');

          if (!characters.has(name)) {
            characters.set(name, {
              name,
              mentions: 1,
              firstMention: paragraphIndex,
              contexts: [extractContext(paragraph, word)]
            });
          } else {
            const char = characters.get(name)!;
            char.mentions++;
            if (char.contexts.length < 5) { // Limit context examples
              char.contexts.push(extractContext(paragraph, word));
            }
          }
        }
      }
    }
  });

  // Filter out likely false positives (single mentions, common words)
  return Array.from(characters.values())
    .filter(char => char.mentions > 1)
    .sort((a, b) => b.mentions - a.mentions);
}

function analyzeThemes(paragraphs: string[]): Theme[] {
  const themeKeywords = {
    love: ['love', 'heart', 'passion', 'romance', 'relationship'],
    conflict: ['fight', 'battle', 'struggle', 'conflict', 'war'],
    identity: ['self', 'identity', 'discover', 'become', 'change'],
    power: ['power', 'control', 'influence', 'authority', 'strength'],
    justice: ['justice', 'fair', 'right', 'wrong', 'truth'],
    // Add more themes as needed
  };

  const themes: Theme[] = [];

  for (const [themeName, keywords] of Object.entries(themeKeywords)) {
    let occurrences = 0;
    const relevantParagraphs: number[] = [];

    paragraphs.forEach((paragraph, index) => {
      const paragraphLower = paragraph.toLowerCase();
      const hasTheme = keywords.some(keyword => paragraphLower.includes(keyword));

      if (hasTheme) {
        occurrences++;
        relevantParagraphs.push(index);
      }
    });

    if (occurrences > 0) {
      themes.push({
        name: themeName,
        keywords,
        strength: occurrences / paragraphs.length,
        paragraphs: relevantParagraphs
      });
    }
  }

  return themes.sort((a, b) => b.strength - a.strength);
}

function detectPlotPoints(paragraphs: string[]): string[] {
  const plotIndicators = [
    'suddenly',
    'realized',
    'discovered',
    'decided',
    'changed',
    'finally',
    'but then',
    'however'
  ];

  const plotPoints: string[] = [];

  paragraphs.forEach(paragraph => {
    const sentences = paragraph.match(/[^.!?]+[.!?]+/g) || [];

    sentences.forEach(sentence => {
      const lower = sentence.toLowerCase();
      if (plotIndicators.some(indicator => lower.includes(indicator))) {
        plotPoints.push(sentence.trim());
      }
    });
  });

  return plotPoints.slice(0, 10); // Limit to top 10 plot points
}

function extractContext(paragraph: string, word: string): string {
  const wordIndex = paragraph.indexOf(word);
  const start = Math.max(0, wordIndex - 50);
  const end = Math.min(paragraph.length, wordIndex + 50);
  return paragraph.slice(start, end).trim();
}
