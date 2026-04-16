export interface TextContext {
  previousText: string;
  currentChapter: number;
  totalChapters: number;
  characters: CharacterContext;
  settings: Set<string>;
  metadata?: TextMetadata;
  currentPosition?: number;
}

export interface CharacterContext {
  active: Set<string>;
  all: Set<string>;
  relationships?: Map<string, string[]>;
}

export interface TextMetadata {
  title?: string;
  author?: string;
  genre?: string;
  language?: string;
  createdAt?: Date;
  lastModified?: Date;
  wordCount?: number;
  chapterCount?: number;
  version?: string;
}

export interface TextAnalysisContext extends TextContext {
  themes: Set<string>;
  emotions: Map<string, number>;
  relationships: Map<string, string[]>;
  timeline: TimelineEvent[];
  annotations: TextAnnotation[];
}

export interface TimelineEvent {
  id: string;
  chapter: number;
  position: number;
  description: string;
  characters: string[];
  type: EventType;
  importance: number;
}

export interface TextAnnotation {
  id: string;
  type: AnnotationType;
  startPosition: number;
  endPosition: number;
  content: string;
  metadata: Record<string, unknown>;
}

export enum EventType {
  PLOT_POINT = 'plot_point',
  CHARACTER_DEVELOPMENT = 'character_development',
  SETTING_CHANGE = 'setting_change',
  THEME_DEVELOPMENT = 'theme_development',
  CONFLICT = 'conflict',
  RESOLUTION = 'resolution',
}

export enum AnnotationType {
  COMMENT = 'comment',
  HIGHLIGHT = 'highlight',
  REVISION = 'revision',
  REFERENCE = 'reference',
  ANALYSIS = 'analysis',
}

export class TextContextBuilder {
  private context: Partial<TextAnalysisContext> = {};

  withPreviousText(text: string): TextContextBuilder {
    this.context.previousText = text;
    return this;
  }

  withChapter(current: number, total: number): TextContextBuilder {
    this.context.currentChapter = current;
    this.context.totalChapters = total;
    return this;
  }

  withCharacters(
    characters: string[],
    activeCharacters?: string[]
  ): TextContextBuilder {
    this.context.characters = {
      active: new Set(activeCharacters || characters),
      all: new Set(characters),
    };
    return this;
  }

  withSettings(settings: string[]): TextContextBuilder {
    this.context.settings = new Set(settings);
    return this;
  }

  withMetadata(metadata: TextMetadata): TextContextBuilder {
    this.context.metadata = metadata;
    return this;
  }

  withThemes(themes: string[]): TextContextBuilder {
    this.context.themes = new Set(themes);
    return this;
  }

  withEmotions(emotions: [string, number][]): TextContextBuilder {
    this.context.emotions = new Map(emotions);
    return this;
  }

  withCharacterRelationships(
    relationships: [string, string[]][]
  ): TextContextBuilder {
    if (!this.context.characters) {
      this.context.characters = {
        active: new Set(),
        all: new Set(),
      };
    }
    (this.context.characters as CharacterContext).relationships = new Map(
      relationships
    );
    return this;
  }

  withTimeline(events: TimelineEvent[]): TextContextBuilder {
    this.context.timeline = events;
    return this;
  }

  withAnnotations(annotations: TextAnnotation[]): TextContextBuilder {
    this.context.annotations = annotations;
    return this;
  }

  withPosition(position: number): TextContextBuilder {
    this.context.currentPosition = position;
    return this;
  }

  build(): TextAnalysisContext {
    if (!this.context.previousText) {this.context.previousText = '';}
    if (!this.context.currentChapter) {this.context.currentChapter = 1;}
    if (!this.context.totalChapters) {this.context.totalChapters = 1;}
    if (!this.context.characters) {
      this.context.characters = {
        active: new Set(),
        all: new Set(),
      };
    }
    if (!this.context.settings) {this.context.settings = new Set();}
    if (!this.context.themes) {this.context.themes = new Set();}
    if (!this.context.emotions) {this.context.emotions = new Map();}
    if (!this.context.relationships) {this.context.relationships = new Map();}
    if (!this.context.timeline) {this.context.timeline = [];}
    if (!this.context.annotations) {this.context.annotations = [];}
    if (typeof this.context.currentPosition !== 'number')
      {this.context.currentPosition = 0;}

    return this.context as TextAnalysisContext;
  }

  static createEmpty(): TextAnalysisContext {
    return new TextContextBuilder().build();
  }

  static from(context: Partial<TextAnalysisContext>): TextContextBuilder {
    const builder = new TextContextBuilder();
    Object.assign(builder.context, context);
    return builder;
  }
}
