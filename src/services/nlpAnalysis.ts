import {
  ArcType,
  CharacterArc,
  Conflict,
  ConflictType,
  DialogueSegment,
  Emotion,
  EmotionCategory,
  EmotionalTone,
  NarrativeArc,
  SpeechPattern,
  StoryPoint,
  Theme,
  ThemeOccurrence,
  ThroughlineAnalysis,
} from '@/services/types/throughline';
import { v4 as uuidv4 } from 'uuid';

interface NLPAnalysisResponse {
  type: 'analysis_update';
  data: {
    character_traits: {
      [key: string]: {
        descriptors: string[];
        actions: string[];
        relationships: Array<{
          verb: string;
          related_entity: string[];
        }>;
      };
    };
    emotional_arcs: Array<{
      index: number;
      text: string;
      emotional_tone: {
        intensity: number;
        valence: number;
        arousal: number;
      };
      entities: Array<{
        text: string;
        label: string;
      }>;
    }>;
    themes: Array<{
      name: string;
      occurrences: Array<{
        sentence: string;
        sentiment: number;
      }>;
      related_concepts: string[];
      strength: number;
      variations: string[];
      development_stages: Array<{
        sentiment: number;
        context: string[];
        related_concepts: string[];
      }>;
      complexity: number;
      sentiment_range: number;
    }>;
    entities: Array<{
      text: string;
      label: string;
    }>;
    dialogue_analysis: {
      segments: Array<{
        text: string;
        context: string;
        start_char: number;
        end_char: number;
      }>;
      speakers: {
        [key: string]: Array<{
          dialogue: string;
          verb: string;
        }>;
      };
      patterns: {
        speech_style: {
          [key: string]: Array<{
            word_count: number;
            sentence_length: number;
            question_count: number;
            exclamation_count: number;
          }>;
        };
        emotions: {
          [key: string]: string[];
        };
        interactions: Array<{
          characters: string[];
          dialogue_count: number;
        }>;
      };
    };
    character_arcs: {
      [key: string]: {
        appearances: number[];
        emotional_progression: Array<{
          index: number;
          emotion: {
            intensity: number;
            valence: number;
            arousal: number;
          };
        }>;
        development_points: Array<{
          index: number;
          text: string;
          verb: string;
        }>;
        arc_type: string;
      };
    };
  };
}

export class NLPAnalysisService {
  private static instance: NLPAnalysisService;
  private initialized: boolean = false;

  private constructor() {
    this.initialize();
  }

  public static getInstance(): NLPAnalysisService {
    if (!NLPAnalysisService.instance) {
      NLPAnalysisService.instance = new NLPAnalysisService();
    }
    return NLPAnalysisService.instance;
  }

  private async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }

    try {
      // Initialize local NLP processing
      // For now, we'll use basic text processing
      this.initialized = true;
    } catch (error) {
      console.error('Failed to initialize NLP service:', error);
      throw new Error('NLP service initialization failed');
    }
  }

  private convertEmotionalTone(tone: {
    intensity: number;
    valence: number;
    arousal: number;
  }): EmotionalTone {
    const emotion: Emotion = {
      name: this.getEmotionName(tone.valence, tone.arousal),
      category: this.getEmotionCategory(tone.valence, tone.arousal),
      value: tone.intensity,
    };

    return {
      primary: emotion,
      intensity: tone.intensity,
      valence: tone.valence,
      arousal: tone.arousal,
    };
  }

  private getEmotionName(valence: number, arousal: number): string {
    if (valence > 0.3) {
      return arousal > 0.5 ? 'Joy' : 'Contentment';
    } else if (valence < -0.3) {
      return arousal > 0.5 ? 'Anger' : 'Sadness';
    } else {
      return arousal > 0.5 ? 'Surprise' : 'Neutral';
    }
  }

  private getEmotionCategory(valence: number, arousal: number): EmotionCategory {
    if (valence > 0.3) {
      return EmotionCategory.Joy;
    } else if (valence < -0.3) {
      return arousal > 0.5 ? EmotionCategory.Anger : EmotionCategory.Sadness;
    } else {
      return arousal > 0.5 ? EmotionCategory.Surprise : EmotionCategory.Trust;
    }
  }

  private convertThemes(themes: NLPAnalysisResponse['data']['themes']): Theme[] {
    return themes.map(theme => ({
      id: uuidv4(),
      name: theme.name,
      description: `Theme extracted from text with ${Math.round(theme.strength * 100)}% strength`,
      strength: theme.strength,
      parentId: undefined,
      occurrences: theme.occurrences.map(
        (occurrence): ThemeOccurrence => ({
          storyPointId: uuidv4(),
          strength: (occurrence.sentiment + 1) / 2,
          context: occurrence.sentence,
          characters: [],
        })
      ),
      relatedThemes: theme.related_concepts.map(concept => ({
        id: uuidv4(),
        name: concept,
        strength: theme.strength * 0.5,
      })),
      development: {
        progression: theme.development_stages.map((stage, index) => ({
          storyPointId: uuidv4(),
          value: (stage.sentiment + 1) / 2,
          description: stage.context.join(' '),
          relatedConcepts: stage.related_concepts,
        })),
        impact: theme.complexity * theme.sentiment_range,
        variations: theme.variations,
      },
    }));
  }

  private convertDialogueAnalysis(
    dialogueAnalysis: NLPAnalysisResponse['data']['dialogue_analysis']
  ): {
    segments: DialogueSegment[];
    patterns: SpeechPattern[];
    characterInteractions: Array<{
      characters: string[];
      intensity: number;
    }>;
  } {
    const segments = dialogueAnalysis.segments.map(
      (segment): DialogueSegment => ({
        id: uuidv4(),
        text: segment.text,
        context: segment.context,
        speaker: this.findSpeaker(segment.text, dialogueAnalysis.speakers),
        startChar: segment.start_char,
        endChar: segment.end_char,
      })
    );

    const patterns = Object.entries(dialogueAnalysis.patterns.speech_style).map(
      ([character, styles]): SpeechPattern => ({
        character,
        averageWordCount: styles.reduce((sum, s) => sum + s.word_count, 0) / styles.length,
        averageSentenceLength:
          styles.reduce((sum, s) => sum + s.sentence_length, 0) / styles.length,
        questionFrequency:
          styles.reduce((sum, s) => sum + s.question_count, 0) /
          styles.reduce((sum, s) => sum + s.word_count, 0),
        exclamationFrequency:
          styles.reduce((sum, s) => sum + s.exclamation_count, 0) /
          styles.reduce((sum, s) => sum + s.word_count, 0),
        emotions: dialogueAnalysis.patterns.emotions[character] || [],
      })
    );

    const characterInteractions = dialogueAnalysis.patterns.interactions.map(interaction => ({
      characters: interaction.characters,
      intensity: interaction.dialogue_count / segments.length,
    }));

    return {
      segments,
      patterns,
      characterInteractions,
    };
  }

  private findSpeaker(
    text: string,
    speakers: NLPAnalysisResponse['data']['dialogue_analysis']['speakers']
  ): string | undefined {
    for (const [speaker, dialogues] of Object.entries(speakers)) {
      if (dialogues.some(d => d.dialogue === text)) {
        return speaker;
      }
    }
    return undefined;
  }

  private convertCharacterArcs(
    characterArcs: NLPAnalysisResponse['data']['character_arcs']
  ): Record<string, CharacterArc> {
    const arcs: Record<string, CharacterArc> = {};

    for (const [character, arc] of Object.entries(characterArcs)) {
      arcs[character] = {
        appearances: arc.appearances,
        emotionalProgression: arc.emotional_progression.map(point => ({
          index: point.index,
          emotion: this.convertEmotionalTone(point.emotion),
        })),
        developmentPoints: arc.development_points.map(point => ({
          index: point.index,
          description: point.text,
          verb: point.verb,
        })),
        arcType: arc.arc_type as ArcType,
      };
    }

    return arcs;
  }

  private createConflictsFromRelationships(
    characterTraits: NLPAnalysisResponse['data']['character_traits'],
    characterArcs: NLPAnalysisResponse['data']['character_arcs']
  ): Conflict[] {
    const conflicts: Conflict[] = [];

    Object.entries(characterTraits).forEach(([character, traits]) => {
      traits.relationships.forEach(relationship => {
        if (relationship.related_entity.length > 0) {
          const verb = relationship.verb.toLowerCase();
          // Check if the verb indicates conflict
          if (verb.match(/fight|argue|oppose|conflict|disagree|hate|resist|challenge|confront/)) {
            const intensity = this.calculateConflictIntensity(
              character,
              relationship.related_entity[0],
              characterArcs
            );

            conflicts.push({
              id: uuidv4(),
              type: ConflictType.Interpersonal,
              description: `Conflict between ${character} and ${relationship.related_entity.join(
                ', '
              )} involving "${verb}"`,
              parties: [character, ...relationship.related_entity],
              stakes: 'Character relationship and dynamics',
              intensity,
              relatedThemes: [],
            });
          }
        }
      });
    });

    return conflicts;
  }

  private calculateConflictIntensity(
    character1: string,
    character2: string,
    characterArcs: NLPAnalysisResponse['data']['character_arcs']
  ): number {
    const arc1 = characterArcs[character1];
    const arc2 = characterArcs[character2];

    if (!arc1 || !arc2) {
      return 0.7;
    } // Default intensity if we don't have arc data

    // Calculate emotional divergence between characters
    const emotionalDivergence =
      arc1.emotional_progression.reduce((sum, point, i) => {
        const point2 = arc2.emotional_progression.find(p => p.index === point.index);
        if (point2) {
          return (
            sum +
            Math.abs(point.emotion.valence - point2.emotion.valence) +
            Math.abs(point.emotion.arousal - point2.emotion.arousal)
          );
        }
        return sum;
      }, 0) / Math.min(arc1.emotional_progression.length, arc2.emotional_progression.length);

    return Math.min(1, emotionalDivergence);
  }

  public processAnalysisResponse(response: NLPAnalysisResponse): Partial<ThroughlineAnalysis> {
    const themes = this.convertThemes(response.data.themes);
    const dialogueAnalysis = this.convertDialogueAnalysis(response.data.dialogue_analysis);
    const characterArcs = this.convertCharacterArcs(response.data.character_arcs);
    const conflicts = this.createConflictsFromRelationships(
      response.data.character_traits,
      response.data.character_arcs
    );

    // Create story points from emotional arcs
    const storyPoints: StoryPoint[] = response.data.emotional_arcs.map(arc => ({
      id: uuidv4(),
      title: `Scene ${arc.index + 1}`,
      description: arc.text,
      timestamp: Date.now() + arc.index * 1000,
      type: 'scene',
      characters: arc.entities
        .filter(entity => entity.label === 'PERSON')
        .map(entity => entity.text),
      emotionalTone: this.convertEmotionalTone(arc.emotional_tone),
      themes: [],
      conflicts: [],
      dialogue: dialogueAnalysis.segments.filter(
        segment => segment.startChar >= arc.index * 1000 && segment.endChar < (arc.index + 1) * 1000
      ),
    }));

    // Create the main narrative arc
    const mainArc: NarrativeArc = {
      id: uuidv4(),
      title: 'Main Plot',
      description: 'Automatically extracted from text analysis',
      type: 'main_plot',
      storyPoints,
      characters: Array.from(
        new Set(
          response.data.entities
            .filter(entity => entity.label === 'PERSON')
            .map(entity => entity.text)
        )
      ),
      themes,
      conflicts,
      emotionalProgression: storyPoints.map((point, index) => ({
        storyPointId: point.id,
        emotion: point.emotionalTone,
        characters: new Map(
          point.characters.map(char => [
            char,
            characterArcs[char]?.emotionalProgression.find(p => p.index === index)?.emotion ||
              point.emotionalTone,
          ])
        ),
      })),
      characterArcs,
      dialoguePatterns: dialogueAnalysis.patterns,
      characterInteractions: dialogueAnalysis.characterInteractions,
      subplots: [],
    };

    return {
      arcs: [mainArc],
      globalThemes: themes,
      version: '1.0.0',
      lastUpdated: Date.now(),
    };
  }

  public async analyzeText(text: string): Promise<void> {
    if (!this.initialized) {
      await this.initialize();
    }

    // Basic text analysis implementation
    // This will be enhanced with more sophisticated NLP processing
    return Promise.resolve();
  }
}

// Export singleton instance
export const nlpAnalysisService = NLPAnalysisService.getInstance();
