import * as natural from 'natural';
import { logger } from '@/utils/logger';

interface NamedEntity {
  text: string;
  type: string;
  startIndex: number;
  endIndex: number;
  confidence: number;
  context?: string;
}

interface KeyPhrase {
  text: string;
  confidence: number;
}

interface SentimentResult {
  text: string;
  score: number;
}

interface ClassificationResult {
  category: string;
  confidence: number;
}

interface ClassificationOptions {
  categories: string[];
}

interface TrainingExample {
  text: string;
  category: string;
  features?: string[];
}

const trainingExamples: TrainingExample[] = [
  // Character Development Examples
  {
    text: "Sarah's hands trembled as she faced her fear of heights, determined to overcome it.",
    category: "character_development",
    features: ["emotion", "internal_conflict", "growth"]
  },
  {
    text: "Despite his past failures, John decided to trust again, opening his heart to new possibilities.",
    category: "character_development",
    features: ["emotional_growth", "decision", "change"]
  },

  // Plot Development Examples
  {
    text: "The ancient map revealed a hidden passage beneath the city, changing everything they knew.",
    category: "plot_development",
    features: ["discovery", "revelation", "setting"]
  },
  {
    text: "War erupted between the two kingdoms, forcing allies to choose sides.",
    category: "plot_development",
    features: ["conflict", "tension", "stakes"]
  },

  // Theme Examples
  {
    text: "In saving his enemy, he discovered the true meaning of redemption.",
    category: "theme",
    features: ["redemption", "moral", "transformation"]
  },
  {
    text: "The walls between them crumbled as they realized love transcends all boundaries.",
    category: "theme",
    features: ["love", "barriers", "universal_truth"]
  },

  // Dialogue Examples
  {
    text: "'I can't go back,' she whispered, her voice breaking with emotion.",
    category: "dialogue",
    features: ["spoken_words", "emotion", "subtext"]
  },
  {
    text: "'Sometimes,' he said carefully, 'the truth isn't what we want to hear.'",
    category: "dialogue",
    features: ["spoken_words", "tension", "wisdom"]
  }
];

interface FeatureVector {
  [feature: string]: number;
}

function extractFeatures(text: string): FeatureVector {
  const features: FeatureVector = {};

  // Word-based features
  const words = text.toLowerCase().split(/\W+/);
  words.forEach(word => {
    if (word) {features[`word_${word}`] = (features[`word_${word}`] || 0) + 1;}
  });

  // Emotional words
  const emotionalWords = ['love', 'hate', 'fear', 'joy', 'anger', 'hope', 'despair'];
  emotionalWords.forEach(word => {
    if (text.toLowerCase().includes(word)) {
      features[`emotion_${word}`] = 1;
    }
  });

  // Structural features
  features.has_dialogue = text.includes("'") || text.includes('"') ? 1 : 0;
  features.sentence_length = text.split(/[.!?]+/).length;
  features.word_count = words.length;

  // Action indicators
  const actionVerbs = ['ran', 'jumped', 'fought', 'moved', 'changed', 'decided'];
  actionVerbs.forEach(verb => {
    if (text.toLowerCase().includes(verb)) {
      features[`action_${verb}`] = 1;
    }
  });

  return features;
}

class TextClassifier {
  private model: Map<string, FeatureVector>;
  private categories: Set<string>;

  constructor() {
    this.model = new Map();
    this.categories = new Set();
  }

  train(examples: TrainingExample[]): void {
    examples.forEach(example => {
      this.categories.add(example.category);
      const features = extractFeatures(example.text);

      if (!this.model.has(example.category)) {
        this.model.set(example.category, {});
      }

      const categoryFeatures = this.model.get(example.category)!;
      Object.entries(features).forEach(([feature, value]) => {
        categoryFeatures[feature] = (categoryFeatures[feature] || 0) + value;
      });
    });
  }

  predict(text: string): string {
    const features = extractFeatures(text);
    let bestCategory = '';
    let bestScore = -Infinity;

    this.categories.forEach(category => {
      const categoryFeatures = this.model.get(category)!;
      let score = 0;

      Object.entries(features).forEach(([feature, value]) => {
        if (categoryFeatures[feature]) {
          score += value * Math.log(categoryFeatures[feature]);
        }
      });

      if (score > bestScore) {
        bestScore = score;
        bestCategory = category;
      }
    });

    return bestCategory;
  }
}

export const classifier = new TextClassifier();
classifier.train(trainingExamples);

export function analyzeText(text: string): {
  category: string;
  features: FeatureVector;
} {
  return {
    category: classifier.predict(text),
    features: extractFeatures(text)
  };
}

export class NLPUtils {
  private tokenizer: natural.WordTokenizer;
  private tfidf: natural.TfIdf;
  private classifier: natural.BayesClassifier;
  private sentimentAnalyzer: natural.SentimentAnalyzer;
  private stemmer: natural.PorterStemmer;
  private nGrams: natural.NGrams;

  constructor() {
    this.tokenizer = new natural.WordTokenizer();
    this.tfidf = new natural.TfIdf();
    this.classifier = new natural.BayesClassifier();
    this.sentimentAnalyzer = new natural.SentimentAnalyzer('English', this.stemmer, 'afinn');
    this.stemmer = natural.PorterStemmer;
    this.nGrams = natural.NGrams;

    logger.info('NLPUtils initialized');
  }

  async cleanText(text: string): Promise<string> {
    try {
      // Remove special characters and normalize whitespace
      let cleaned = text.replace(/[^\w\s.,!?-]/g, ' ');
      cleaned = cleaned.replace(/\s+/g, ' ');
      cleaned = cleaned.trim();

      // Normalize case for processing
      cleaned = cleaned.toLowerCase();

      return cleaned;
    } catch (error) {
      logger.error('Error cleaning text:', error);
      throw new Error('Failed to clean text');
    }
  }

  async extractDialogue(text: string): Promise<string> {
    try {
      // Extract text within quotes
      const dialoguePattern = /"([^"]*?)"/g;
      const matches = text.match(dialoguePattern) || [];

      // Include some context around dialogue
      const contextSize = 100; // characters
      const dialogueWithContext = matches.map(match => {
        const index = text.indexOf(match);
        const start = Math.max(0, index - contextSize);
        const end = Math.min(text.length, index + match.length + contextSize);
        return text.slice(start, end);
      });

      return dialogueWithContext.join('\n');
    } catch (error) {
      logger.error('Error extracting dialogue:', error);
      throw new Error('Failed to extract dialogue');
    }
  }

  async findNamedEntities(text: string): Promise<NamedEntity[]> {
    try {
      const entities: NamedEntity[] = [];
      const tokens = this.tokenizer.tokenize(text);
      const contextWindow = 5; // words before/after

      for (let i = 0; i < tokens.length; i++) {
        const token = tokens[i];

        // Check for capitalized words (potential proper nouns)
        if (this.isProperNoun(token)) {
          // Look for multi-word entities
          let entityText = token;
          let endIndex = i;

          while (endIndex + 1 < tokens.length && this.isProperNoun(tokens[endIndex + 1])) {
            entityText += ' ' + tokens[endIndex + 1];
            endIndex++;
          }

          // Get context
          const contextStart = Math.max(0, i - contextWindow);
          const contextEnd = Math.min(tokens.length, endIndex + contextWindow + 1);
          const context = tokens.slice(contextStart, contextEnd).join(' ');

          // Calculate confidence based on features
          const confidence = this.calculateEntityConfidence(entityText, context);

          // Determine entity type
          const type = this.determineEntityType(entityText, context);

          entities.push({
            text: entityText,
            type,
            startIndex: i,
            endIndex,
            confidence,
            context
          });

          i = endIndex; // Skip processed tokens
        }
      }

      return entities;
    } catch (error) {
      logger.error('Error finding named entities:', error);
      throw new Error('Failed to find named entities');
    }
  }

  async findKeyPhrases(text: string): Promise<KeyPhrase[]> {
    try {
      const keyPhrases: KeyPhrase[] = [];
      const sentences = this.splitIntoSentences(text);

      // Calculate TF-IDF for all terms
      this.tfidf.addDocument(text);
      const terms = new Set(this.tokenizer.tokenize(text));

      // Extract n-grams (1 to 3 words)
      const allNGrams = [];
      for (let n = 1; n <= 3; n++) {
        const nGrams = this.nGrams.ngrams(text, n);
        allNGrams.push(...nGrams);
      }

      // Score phrases based on TF-IDF and position
      for (const phrase of allNGrams) {
        const phraseText = phrase.join(' ');
        const tfidfScore = this.calculateTfIdf(phraseText, sentences);
        const positionScore = this.calculatePositionScore(phraseText, text);
        const confidence = (tfidfScore * 0.7 + positionScore * 0.3);

        if (confidence > 0.3) { // Threshold for key phrases
          keyPhrases.push({
            text: phraseText,
            confidence
          });
        }
      }

      // Sort by confidence and remove duplicates
      return this.removeDuplicatePhrases(
        keyPhrases.sort((a, b) => b.confidence - a.confidence)
      );
    } catch (error) {
      logger.error('Error finding key phrases:', error);
      throw new Error('Failed to find key phrases');
    }
  }

  async analyzeSentiment(text: string): Promise<SentimentResult[]> {
    try {
      const sentences = this.splitIntoSentences(text);
      const results: SentimentResult[] = [];

      for (const sentence of sentences) {
        const tokens = this.tokenizer.tokenize(sentence);
        const score = this.sentimentAnalyzer.getSentiment(tokens);

        results.push({
          text: sentence,
          score: this.normalizeSentimentScore(score)
        });
      }

      return results;
    } catch (error) {
      logger.error('Error analyzing sentiment:', error);
      throw new Error('Failed to analyze sentiment');
    }
  }

  async classifyText(text: string, options: ClassificationOptions): Promise<ClassificationResult> {
    try {
      // Train classifier with examples if not already trained
      if (!this.classifier.trained) {
        await this.trainClassifier(options.categories);
      }

      const classification = this.classifier.classify(text);
      const confidence = this.classifier.getClassifications(text)[0].value;

      return {
        category: classification,
        confidence
      };
    } catch (error) {
      logger.error('Error classifying text:', error);
      throw new Error('Failed to classify text');
    }
  }

  calculateStringSimilarity(str1: string, str2: string): number {
    try {
      return natural.JaroWinklerDistance(str1, str2);
    } catch (error) {
      logger.error('Error calculating string similarity:', error);
      return 0;
    }
  }

  calculateTextSimilarity(text1: string, text2: string): number {
    try {
      // Use TF-IDF vectors for longer text comparison
      this.tfidf.addDocument(text1);
      this.tfidf.addDocument(text2);

      const vector1 = this.tfidf.listTerms(0);
      const vector2 = this.tfidf.listTerms(1);

      return this.calculateCosineSimilarity(vector1, vector2);
    } catch (error) {
      logger.error('Error calculating text similarity:', error);
      return 0;
    }
  }

  private isProperNoun(token: string): boolean {
    return /^[A-Z][a-zA-Z]*$/.test(token);
  }

  private calculateEntityConfidence(entity: string, context: string): number {
    let confidence = 0;

    // Length factor (longer entities are more likely to be valid)
    confidence += Math.min(entity.split(' ').length * 0.2, 0.4);

    // Context factor
    if (this.hasNameIndicators(context)) {
      confidence += 0.3;
    }

    // Frequency factor
    const frequency = this.calculateTermFrequency(entity, context);
    confidence += Math.min(frequency * 0.1, 0.3);

    return Math.min(confidence, 1);
  }

  private determineEntityType(entity: string, context: string): string {
    // Simple heuristics for entity type determination
    if (this.hasPersonIndicators(context)) {
      return 'PERSON';
    } else if (this.hasLocationIndicators(context)) {
      return 'LOCATION';
    } else if (this.hasOrganizationIndicators(context)) {
      return 'ORGANIZATION';
    }
    return 'UNKNOWN';
  }

  private hasNameIndicators(context: string): boolean {
    const indicators = ['Mr.', 'Mrs.', 'Ms.', 'Dr.', 'said', 'called', 'named'];
    return indicators.some(indicator => context.includes(indicator));
  }

  private hasPersonIndicators(context: string): boolean {
    const indicators = ['he', 'she', 'his', 'her', 'said', 'told', 'asked'];
    return indicators.some(indicator => context.toLowerCase().includes(indicator));
  }

  private hasLocationIndicators(context: string): boolean {
    const indicators = ['in', 'at', 'near', 'from', 'to', 'street', 'city', 'country'];
    return indicators.some(indicator => context.toLowerCase().includes(indicator));
  }

  private hasOrganizationIndicators(context: string): boolean {
    const indicators = ['company', 'corp', 'inc', 'organization', 'ltd', 'agency'];
    return indicators.some(indicator => context.toLowerCase().includes(indicator));
  }

  private calculateTermFrequency(term: string, text: string): number {
    const regex = new RegExp(term, 'gi');
    const matches = text.match(regex);
    return matches ? matches.length : 0;
  }

  private splitIntoSentences(text: string): string[] {
    return text.match(/[^.!?]+[.!?]+/g) || [text];
  }

  private calculateTfIdf(phrase: string, sentences: string[]): number {
    let score = 0;
    const phraseTerms = this.tokenizer.tokenize(phrase);

    for (const term of phraseTerms) {
      const tf = this.calculateTermFrequency(term, phrase);
      const idf = Math.log(sentences.length / sentences.filter(s => s.includes(term)).length);
      score += tf * idf;
    }

    return score / phraseTerms.length;
  }

  private calculatePositionScore(phrase: string, text: string): number {
    const position = text.indexOf(phrase);
    if (position === -1) {return 0;}

    // Higher score for phrases appearing earlier in the text
    return 1 - (position / text.length);
  }

  private removeDuplicatePhrases(phrases: KeyPhrase[]): KeyPhrase[] {
    const unique: KeyPhrase[] = [];
    const seen = new Set<string>();

    for (const phrase of phrases) {
      const normalized = phrase.text.toLowerCase();
      if (!seen.has(normalized)) {
        seen.add(normalized);
        unique.push(phrase);
      }
    }

    return unique;
  }

  private normalizeSentimentScore(score: number): number {
    // Convert AFINN sentiment scores (-5 to 5) to range -1 to 1
    return score / 5;
  }

  private async trainClassifier(categories: string[]): Promise<void> {
    try {
      // Add training examples for each category
      for (const example of trainingExamples) {
        if (categories.includes(example.category)) {
          this.classifier.addDocument(example.text, example.category);
        }
      }

      // Add additional training examples based on features
      for (const example of trainingExamples) {
        if (categories.includes(example.category) && example.features) {
          // Create variations of the example using its features
          example.features.forEach(feature => {
            const variation = `${example.text} with focus on ${feature}`;
            this.classifier.addDocument(variation, example.category);
          });

          // Create combinations of features
          if (example.features.length > 1) {
            for (let i = 0; i < example.features.length - 1; i++) {
              for (let j = i + 1; j < example.features.length; j++) {
                const variation = `${example.text} combining ${example.features[i]} and ${example.features[j]}`;
                this.classifier.addDocument(variation, example.category);
              }
            }
          }
        }
      }

      // Train the classifier with the expanded dataset
      await new Promise<void>((resolve, reject) => {
        try {
          this.classifier.train();
          resolve();
        } catch (error) {
          reject(error);
        }
      });

      logger.info('Classifier training completed successfully');
    } catch (error) {
      logger.error('Failed to train classifier:', error);
      throw new Error('Failed to train classifier');
    }
  }

  private calculateCosineSimilarity(vector1: any[], vector2: any[]): number {
    try {
      const dotProduct = vector1.reduce((sum, term1) => {
        const term2 = vector2.find(t => t.term === term1.term);
        return sum + (term2 ? term1.tfidf * term2.tfidf : 0);
      }, 0);

      const magnitude1 = Math.sqrt(vector1.reduce((sum, term) => sum + term.tfidf * term.tfidf, 0));
      const magnitude2 = Math.sqrt(vector2.reduce((sum, term) => sum + term.tfidf * term.tfidf, 0));

      if (magnitude1 === 0 || magnitude2 === 0) {return 0;}
      return dotProduct / (magnitude1 * magnitude2);
    } catch (error) {
      logger.error('Error calculating cosine similarity:', error);
      return 0;
    }
  }
}
