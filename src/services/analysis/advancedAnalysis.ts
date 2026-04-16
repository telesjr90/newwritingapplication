import { Character } from '@/services/analysis/contentAnalysis';

export interface EmotionalPoint {
  index: number;  // paragraph index
  emotion: string;
  intensity: number;  // 0-1 scale
  context: string;
}

export interface CharacterRelationship {
  character1: string;
  character2: string;
  strength: number;  // 0-1 scale
  interactions: string[];
  sentiment: number;  // -1 to 1 scale
}

export interface ThemeProgression {
  theme: string;
  progression: Array<{
    index: number;  // paragraph index
    strength: number;
    context: string;
  }>;
  arc: 'rising' | 'falling' | 'fluctuating' | 'steady';
}

export interface AdvancedAnalysis {
  emotionalArcs: EmotionalPoint[];
  characterRelationships: CharacterRelationship[];
  themeProgressions: ThemeProgression[];
}

const EMOTION_KEYWORDS = {
  joy: ['happy', 'delighted', 'excited', 'joyful', 'pleased'],
  sadness: ['sad', 'depressed', 'miserable', 'gloomy', 'unhappy'],
  anger: ['angry', 'furious', 'enraged', 'irritated', 'annoyed'],
  fear: ['afraid', 'scared', 'terrified', 'anxious', 'worried'],
  surprise: ['surprised', 'shocked', 'amazed', 'astonished', 'startled'],
  // Add more emotions as needed
};

export function analyzeEmotionalArcs(text: string): EmotionalPoint[] {
  const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0);
  const emotionalPoints: EmotionalPoint[] = [];

  paragraphs.forEach((paragraph, index) => {
    const paragraphLower = paragraph.toLowerCase();
    let dominantEmotion = '';
    let maxIntensity = 0;

    for (const [emotion, keywords] of Object.entries(EMOTION_KEYWORDS)) {
      const intensity = keywords.reduce((count, keyword) => {
        const matches = paragraphLower.match(new RegExp(keyword, 'g'));
        return count + (matches ? matches.length : 0);
      }, 0) / (paragraph.split(/\s+/).length);

      if (intensity > maxIntensity) {
        maxIntensity = intensity;
        dominantEmotion = emotion;
      }
    }

    if (maxIntensity > 0) {
      emotionalPoints.push({
        index,
        emotion: dominantEmotion,
        intensity: maxIntensity,
        context: paragraph
      });
    }
  });

  return emotionalPoints;
}

export function analyzeCharacterRelationships(
  characters: Character[],
  text: string
): CharacterRelationship[] {
  const relationships: CharacterRelationship[] = [];
  const paragraphs = text.split(/\n\s*\n/);

  // Create a map of character names for quick lookup
  const characterNames = new Set(characters.map(c => c.name.toLowerCase()));

  // Analyze each pair of characters
  for (let i = 0; i < characters.length; i++) {
    for (let j = i + 1; j < characters.length; j++) {
      const char1 = characters[i];
      const char2 = characters[j];
      const interactions: string[] = [];
      let interactionCount = 0;
      let sentimentSum = 0;

      // Look for paragraphs where both characters appear
      paragraphs.forEach(paragraph => {
        const paragraphLower = paragraph.toLowerCase();
        if (
          paragraphLower.includes(char1.name.toLowerCase()) &&
          paragraphLower.includes(char2.name.toLowerCase())
        ) {
          interactionCount++;
          interactions.push(paragraph);

          // Simple sentiment analysis based on surrounding words
          const sentiment = analyzeSentiment(paragraph);
          sentimentSum += sentiment;
        }
      });

      if (interactionCount > 0) {
        relationships.push({
          character1: char1.name,
          character2: char2.name,
          strength: interactionCount / paragraphs.length,
          interactions: interactions.slice(0, 3), // Keep only top 3 interactions
          sentiment: sentimentSum / interactionCount
        });
      }
    }
  }

  return relationships.sort((a, b) => b.strength - a.strength);
}

export function analyzeThemeProgressions(
  text: string,
  existingThemes: string[]
): ThemeProgression[] {
  const paragraphs = text.split(/\n\s*\n/);
  const progressions: ThemeProgression[] = [];

  existingThemes.forEach(theme => {
    const progression: Array<{
      index: number;
      strength: number;
      context: string;
    }> = [];

    paragraphs.forEach((paragraph, index) => {
      const strength = calculateThemeStrength(paragraph, theme);
      if (strength > 0) {
        progression.push({
          index,
          strength,
          context: paragraph
        });
      }
    });

    if (progression.length > 0) {
      const arc = determineThemeArc(progression);
      progressions.push({
        theme,
        progression,
        arc
      });
    }
  });

  return progressions;
}

function analyzeSentiment(text: string): number {
  const positiveWords = ['love', 'trust', 'respect', 'admire', 'support', 'help'];
  const negativeWords = ['hate', 'distrust', 'dislike', 'oppose', 'fight', 'argue'];

  const textLower = text.toLowerCase();
  let sentiment = 0;

  positiveWords.forEach(word => {
    const matches = textLower.match(new RegExp(word, 'g'));
    if (matches) {sentiment += matches.length;}
  });

  negativeWords.forEach(word => {
    const matches = textLower.match(new RegExp(word, 'g'));
    if (matches) {sentiment -= matches.length;}
  });

  // Normalize to -1 to 1 range
  const maxPossible = Math.max(positiveWords.length, negativeWords.length);
  return Math.max(-1, Math.min(1, sentiment / maxPossible));
}

function calculateThemeStrength(text: string, theme: string): number {
  // This is a simplified version - could be enhanced with ML/NLP
  const themeWords = getThemeRelatedWords(theme);
  const textLower = text.toLowerCase();
  let matches = 0;

  themeWords.forEach(word => {
    const wordMatches = textLower.match(new RegExp(word, 'g'));
    if (wordMatches) {matches += wordMatches.length;}
  });

  return matches / text.split(/\s+/).length;
}

function getThemeRelatedWords(theme: string): string[] {
  // This could be expanded with a more comprehensive theme-word mapping
  const themeWords: Record<string, string[]> = {
    love: ['love', 'heart', 'passion', 'romance', 'affection'],
    conflict: ['fight', 'battle', 'struggle', 'conflict', 'clash'],
    identity: ['self', 'identity', 'discover', 'become', 'change'],
    power: ['power', 'control', 'influence', 'authority', 'strength'],
    justice: ['justice', 'fair', 'right', 'wrong', 'truth']
  };

  return themeWords[theme.toLowerCase()] || [];
}

function determineThemeArc(
  progression: Array<{ strength: number }>
): 'rising' | 'falling' | 'fluctuating' | 'steady' {
  if (progression.length < 2) {return 'steady';}

  const changes = progression.slice(1).map((point, i) =>
    point.strength - progression[i].strength
  );

  const rising = changes.filter(c => c > 0).length;
  const falling = changes.filter(c => c < 0).length;
  const total = changes.length;

  if (rising / total > 0.6) {return 'rising';}
  if (falling / total > 0.6) {return 'falling';}
  if (Math.abs(rising - falling) / total < 0.2) {return 'fluctuating';}
  return 'steady';
}
