import { IDBPDatabase, openDB } from 'idb';

interface Theme {
  id: string;
  documentId: string;
  name: string;
  description: string;
  occurrences: ThemeOccurrence[];
  keywords: string[];
  strength: number; // 0-1
  relatedThemes: RelatedTheme[];
}

interface ThemeOccurrence {
  lineNumber: number;
  context: string;
  confidence: number; // 0-1
  keywords: string[];
}

interface RelatedTheme {
  themeId: string;
  strength: number; // 0-1
  sharedOccurrences: number;
}

const DB_NAME = 'writing-assistant-themes-db';
const DB_VERSION = 1;
const THEMES_STORE = 'themes';

// Common literary themes and their associated keywords
const THEME_PATTERNS = [
  {
    name: 'Love',
    keywords: ['love', 'romance', 'passion', 'heart', 'relationship', 'affection'],
    description: 'Exploration of romantic or deep emotional connections',
  },
  {
    name: 'Identity',
    keywords: ['identity', 'self', 'discovery', 'who am i', 'finding oneself', 'transformation'],
    description: 'Journey of self-discovery and personal identity',
  },
  {
    name: 'Power',
    keywords: ['power', 'control', 'authority', 'influence', 'dominance', 'strength'],
    description: 'Dynamics of power and control in relationships or society',
  },
  {
    name: 'Justice',
    keywords: ['justice', 'fairness', 'right', 'wrong', 'moral', 'ethics'],
    description: 'Exploration of morality, justice, and ethical decisions',
  },
  // Add more themes as needed
] as const;

class ThemeAnalysisService {
  private db: IDBPDatabase | null = null;

  async initialize(): Promise<void> {
    this.db = await openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(THEMES_STORE)) {
          const store = db.createObjectStore(THEMES_STORE, { keyPath: 'id' });
          store.createIndex('documentId', 'documentId');
          store.createIndex('name', 'name');
        }
      },
    });
  }

  private generateThemeId(documentId: string, name: string): string {
    return `${documentId}_theme_${name.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
  }

  private findThemeOccurrences(text: string, theme: typeof THEME_PATTERNS[number]): ThemeOccurrence[] {
    const occurrences: ThemeOccurrence[] = [];
    const lines = text.split('\n');

    lines.forEach((line, index) => {
      const lineNumber = index + 1;
      const lowerLine = line.toLowerCase();

      const foundKeywords = theme.keywords.filter(keyword =>
        lowerLine.includes(keyword.toLowerCase())
      );

      if (foundKeywords.length > 0) {
        const confidence = foundKeywords.length / theme.keywords.length;
        occurrences.push({
          lineNumber,
          context: line,
          confidence,
          keywords: foundKeywords,
        });
      }
    });

    return occurrences;
  }

  private calculateThemeStrength(occurrences: ThemeOccurrence[]): number {
    if (occurrences.length === 0) {return 0;}

    const totalConfidence = occurrences.reduce((sum, occ) => sum + occ.confidence, 0);
    return Math.min(totalConfidence / occurrences.length, 1);
  }

  private findRelatedThemes(themes: Theme[]): RelatedTheme[] {
    const relatedThemes: RelatedTheme[] = [];

    themes.forEach((theme1, i) => {
      themes.slice(i + 1).forEach(theme2 => {
        const sharedOccurrences = theme1.occurrences.filter(occ1 =>
          theme2.occurrences.some(occ2 =>
            Math.abs(occ2.lineNumber - occ1.lineNumber) < 5
          )
        ).length;

        if (sharedOccurrences > 0) {
          relatedThemes.push({
            themeId: theme2.id,
            strength: Math.min(sharedOccurrences / 5, 1),
            sharedOccurrences,
          });
        }
      });
    });

    return relatedThemes;
  }

  async analyzeDocument(documentId: string, content: string): Promise<Theme[]> {
    if (!this.db) {await this.initialize();}

    const themes: Theme[] = [];

    // Analyze each predefined theme
    THEME_PATTERNS.forEach(themePattern => {
      const occurrences = this.findThemeOccurrences(content, themePattern);

      if (occurrences.length > 0) {
        const theme: Theme = {
          id: this.generateThemeId(documentId, themePattern.name),
          documentId,
          name: themePattern.name,
          description: themePattern.description,
          occurrences,
          keywords: themePattern.keywords,
          strength: this.calculateThemeStrength(occurrences),
          relatedThemes: [],
        };
        themes.push(theme);
      }
    });

    // Find relationships between themes
    themes.forEach(theme => {
      theme.relatedThemes = this.findRelatedThemes([theme, ...themes]);
    });

    // Save to database
    await Promise.all(
      themes.map(theme => this.db!.put(THEMES_STORE, theme))
    );

    return themes;
  }

  async getThemes(documentId: string): Promise<Theme[]> {
    if (!this.db) {await this.initialize();}
    return this.db!.getAllFromIndex(THEMES_STORE, 'documentId', documentId);
  }

  async getTheme(id: string): Promise<Theme | undefined> {
    if (!this.db) {await this.initialize();}
    return this.db!.get(THEMES_STORE, id);
  }

  async deleteThemes(documentId: string): Promise<void> {
    if (!this.db) {await this.initialize();}
    const themes = await this.getThemes(documentId);
    await Promise.all(
      themes.map(theme => this.db!.delete(THEMES_STORE, theme.id))
    );
  }

  async updateTheme(theme: Theme): Promise<void> {
    if (!this.db) {await this.initialize();}
    await this.db!.put(THEMES_STORE, theme);
  }
}

export const themeAnalysis = new ThemeAnalysisService();
export type { Theme, ThemeOccurrence, RelatedTheme };

