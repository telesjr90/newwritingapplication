import { IDBPDatabase, openDB } from 'idb';

interface StyleMetrics {
  id: string;
  documentId: string;
  timestamp: number;
  wordCount: number;
  sentenceCount: number;
  paragraphCount: number;
  averageWordLength: number;
  averageWordsPerSentence: number;
  averageSentencesPerParagraph: number;
  readabilityScores: ReadabilityScores;
  wordFrequency: Map<string, number>;
  sentenceVariety: SentenceVariety;
  pacing: PacingMetrics;
}

interface ReadabilityScores {
  fleschKincaid: number;
  gunningFog: number;
  colemanLiau: number;
}

interface SentenceVariety {
  types: {
    simple: number;
    compound: number;
    complex: number;
    compoundComplex: number;
  };
  openings: {
    subject: number;
    adverb: number;
    preposition: number;
    gerund: number;
    infinitive: number;
  };
}

interface PacingMetrics {
  fastPaced: number; // Percentage of short sentences
  mediumPaced: number; // Percentage of medium sentences
  slowPaced: number; // Percentage of long sentences
  dialogueFrequency: number; // Dialogue lines per paragraph
}

const DB_NAME = 'writing-assistant-style-db';
const DB_VERSION = 1;
const STYLE_STORE = 'style-metrics';

class StyleMetricsService {
  private db: IDBPDatabase | null = null;

  async initialize(): Promise<void> {
    this.db = await openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STYLE_STORE)) {
          const store = db.createObjectStore(STYLE_STORE, { keyPath: 'id' });
          store.createIndex('documentId', 'documentId');
          store.createIndex('timestamp', 'timestamp');
        }
      },
    });
  }

  private generateMetricsId(documentId: string): string {
    return `${documentId}_style_${Date.now()}`;
  }

  private countWords(text: string): number {
    return text.trim().split(/\s+/).length;
  }

  private countSentences(text: string): number {
    return text.split(/[.!?]+/).filter(Boolean).length;
  }

  private countParagraphs(text: string): number {
    return text.split(/\n\s*\n/).filter(Boolean).length;
  }

  private calculateWordFrequency(text: string): Map<string, number> {
    const words = text.toLowerCase().match(/\b\w+\b/g) || [];
    const frequency = new Map<string, number>();

    words.forEach(word => {
      frequency.set(word, (frequency.get(word) || 0) + 1);
    });

    return frequency;
  }

  private analyzeSentenceVariety(text: string): SentenceVariety {
    const sentences = text.split(/[.!?]+/).filter(Boolean);
    const variety: SentenceVariety = {
      types: {
        simple: 0,
        compound: 0,
        complex: 0,
        compoundComplex: 0,
      },
      openings: {
        subject: 0,
        adverb: 0,
        preposition: 0,
        gerund: 0,
        infinitive: 0,
      },
    };

    sentences.forEach(sentence => {
      // Basic sentence type analysis
      if (sentence.includes(' and ') || sentence.includes(' but ')) {
        if (sentence.includes(' because ') || sentence.includes(' although ')) {
          variety.types.compoundComplex++;
        } else {
          variety.types.compound++;
        }
      } else if (sentence.includes(' because ') || sentence.includes(' although ')) {
        variety.types.complex++;
      } else {
        variety.types.simple++;
      }

      // Basic sentence opening analysis
      const trimmed = sentence.trim().toLowerCase();
      if (trimmed.match(/^(the|a|an|he|she|it|they|we|i)\b/)) {
        variety.openings.subject++;
      } else if (trimmed.match(/^[a-z]+ly\b/)) {
        variety.openings.adverb++;
      } else if (trimmed.match(/^(in|on|at|by|with|under|over)\b/)) {
        variety.openings.preposition++;
      } else if (trimmed.match(/^[a-z]+ing\b/)) {
        variety.openings.gerund++;
      } else if (trimmed.match(/^to\s/)) {
        variety.openings.infinitive++;
      }
    });

    return variety;
  }

  private analyzePacing(text: string): PacingMetrics {
    const sentences = text.split(/[.!?]+/).filter(Boolean);
    const paragraphs = text.split(/\n\s*\n/).filter(Boolean);
    const dialogueCount = text.match(/["'].*?["']/g)?.length || 0;

    let shortSentences = 0;
    let mediumSentences = 0;
    let longSentences = 0;

    sentences.forEach(sentence => {
      const wordCount = this.countWords(sentence);
      if (wordCount < 10) {shortSentences++;}
      else if (wordCount < 20) {mediumSentences++;}
      else {longSentences++;}
    });

    return {
      fastPaced: shortSentences / sentences.length,
      mediumPaced: mediumSentences / sentences.length,
      slowPaced: longSentences / sentences.length,
      dialogueFrequency: dialogueCount / paragraphs.length,
    };
  }

  private calculateReadabilityScores(text: string): ReadabilityScores {
    const words = text.split(/\s+/).filter(Boolean);
    const sentences = text.split(/[.!?]+/).filter(Boolean);
    const syllables = words.reduce((count, word) =>
      count + this.countSyllables(word), 0);

    // Flesch-Kincaid Grade Level
    const fleschKincaid = 0.39 * (words.length / sentences.length) +
      11.8 * (syllables / words.length) - 15.59;

    // Gunning Fog Index
    const complexWords = words.filter(word => this.countSyllables(word) > 2).length;
    const gunningFog = 0.4 * ((words.length / sentences.length) +
      100 * (complexWords / words.length));

    // Coleman-Liau Index
    const letters = text.replace(/[^a-zA-Z]/g, '').length;
    const colemanLiau = 0.0588 * (letters * 100 / words.length) -
      0.296 * (sentences.length * 100 / words.length) - 15.8;

    return {
      fleschKincaid: Math.round(fleschKincaid * 10) / 10,
      gunningFog: Math.round(gunningFog * 10) / 10,
      colemanLiau: Math.round(colemanLiau * 10) / 10,
    };
  }

  private countSyllables(word: string): number {
    word = word.toLowerCase();
    if (word.length <= 3) {return 1;}

    word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
    word = word.replace(/^y/, '');

    const syllables = word.match(/[aeiouy]{1,2}/g);
    return syllables ? syllables.length : 1;
  }

  async analyzeDocument(documentId: string, content: string): Promise<StyleMetrics> {
    if (!this.db) {await this.initialize();}

    const metrics: StyleMetrics = {
      id: this.generateMetricsId(documentId),
      documentId,
      timestamp: Date.now(),
      wordCount: this.countWords(content),
      sentenceCount: this.countSentences(content),
      paragraphCount: this.countParagraphs(content),
      averageWordLength: content.replace(/[^a-zA-Z]/g, '').length / this.countWords(content),
      averageWordsPerSentence: this.countWords(content) / this.countSentences(content),
      averageSentencesPerParagraph: this.countSentences(content) / this.countParagraphs(content),
      readabilityScores: this.calculateReadabilityScores(content),
      wordFrequency: this.calculateWordFrequency(content),
      sentenceVariety: this.analyzeSentenceVariety(content),
      pacing: this.analyzePacing(content),
    };

    await this.db!.put(STYLE_STORE, metrics);
    return metrics;
  }

  async getLatestMetrics(documentId: string): Promise<StyleMetrics | undefined> {
    if (!this.db) {await this.initialize();}

    const metrics = await this.db!.getAllFromIndex(STYLE_STORE, 'documentId', documentId);
    return metrics.sort((a, b) => b.timestamp - a.timestamp)[0];
  }

  async getAllMetrics(documentId: string): Promise<StyleMetrics[]> {
    if (!this.db) {await this.initialize();}
    return this.db!.getAllFromIndex(STYLE_STORE, 'documentId', documentId);
  }

  async deleteMetrics(documentId: string): Promise<void> {
    if (!this.db) {await this.initialize();}
    const metrics = await this.getAllMetrics(documentId);
    await Promise.all(
      metrics.map(metric => this.db!.delete(STYLE_STORE, metric.id))
    );
  }
}

export const styleMetrics = new StyleMetricsService();
export type { StyleMetrics, ReadabilityScores, SentenceVariety, PacingMetrics };

