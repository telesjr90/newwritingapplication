export enum EmotionCategory {
  Joy = 'joy',
  Sadness = 'sadness',
  Anger = 'anger',
  Fear = 'fear',
  Surprise = 'surprise',
  Trust = 'trust',
  Anticipation = 'anticipation',
  Disgust = 'disgust',
}

export interface Emotion {
  name: string;
  category: EmotionCategory;
  value: number;
}

export interface EmotionalTone {
  primary: Emotion;
  intensity: number;
  valence: number;
  arousal: number;
}

export interface ThemeOccurrence {
  storyPointId: string;
  strength: number;
  context: string;
  characters: string[];
}

export interface Theme {
  id: string;
  name: string;
  description: string;
  strength: number;
  parentId?: string;
  occurrences: ThemeOccurrence[];
  relatedThemes: Array<{
    id: string;
    name: string;
    strength: number;
  }>;
  development: {
    progression: Array<{
      storyPointId: string;
      value: number;
      description: string;
      relatedConcepts: string[];
    }>;
    impact: number;
    variations: string[];
  };
}

export interface DialogueSegment {
  id: string;
  text: string;
  context: string;
  speaker?: string;
  startChar: number;
  endChar: number;
}

export interface SpeechPattern {
  character: string;
  averageWordCount: number;
  averageSentenceLength: number;
  questionFrequency: number;
  exclamationFrequency: number;
  emotions: string[];
}

export enum ConflictType {
  Internal = 'internal',
  Interpersonal = 'interpersonal',
  Environmental = 'environmental',
  Societal = 'societal',
}

export interface Conflict {
  id: string;
  type: ConflictType;
  description: string;
  parties: string[];
  stakes: string;
  intensity: number;
  relatedThemes: string[];
}

export interface StoryPoint {
  id: string;
  title: string;
  description: string;
  timestamp: number;
  type: string;
  characters: string[];
  emotionalTone: EmotionalTone;
  themes: string[];
  conflicts: string[];
  dialogue: DialogueSegment[];
}

export enum ArcType {
  Positive = 'positive',
  Negative = 'negative',
  Flat = 'flat',
  Complex = 'complex',
}

export interface CharacterArc {
  appearances: number[];
  emotionalProgression: Array<{
    index: number;
    emotion: EmotionalTone;
  }>;
  developmentPoints: Array<{
    index: number;
    description: string;
    verb: string;
  }>;
  arcType: ArcType;
}

export interface NarrativeArc {
  id: string;
  title: string;
  description: string;
  type: string;
  storyPoints: StoryPoint[];
  characters: string[];
  themes: Theme[];
  conflicts: Conflict[];
  emotionalProgression: Array<{
    storyPointId: string;
    emotion: EmotionalTone;
    characters: Map<string, EmotionalTone>;
  }>;
  characterArcs: Record<string, CharacterArc>;
  dialoguePatterns: SpeechPattern[];
  characterInteractions: Array<{
    characters: string[];
    intensity: number;
  }>;
  subplots: NarrativeArc[];
}

export interface ThroughlineAnalysis {
  arcs: NarrativeArc[];
  globalThemes: Theme[];
  version: string;
  lastUpdated: number;
}
