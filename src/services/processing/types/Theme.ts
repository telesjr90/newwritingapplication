export interface Theme {
  id: string;
  name: string;
  description: string;
  strength: number;
  mentions: ThemeMention[];
  relatedThemes: string[];
  metadata: ThemeMetadata;
}

export interface ThemeMention {
  text: string;
  startIndex: number;
  endIndex: number;
  confidence: number;
  context: string;
}

export interface ThemeMetadata {
  firstMention: number;
  lastMention: number;
  frequency: number;
  importance: number;
}

export interface ThemeContext {
  activeThemes: Theme[];
  recentMentions: ThemeMention[];
  globalThemes: Map<string, number>;
  confidence: number;
}
