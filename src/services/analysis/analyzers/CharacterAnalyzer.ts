import { EventEmitter } from 'events';
import type { CharacterAnalysisResult, GraphLink, GraphNode } from 'src/types/analysis';
import type { ProcessedText } from '../text/DramaticaProcessor';

interface CharacterTrait {
  name: string;
  confidence: number;
  evidence: string[];
}

interface CharacterArc {
  initialState: { [key: string]: number };
  progression: Array<{
    point: string;
    state: { [key: string]: number };
    evidence: string;
  }>;
  resolution: { [key: string]: number };
}

class CharacterAnalyzer extends EventEmitter {
  private characterTypes = new Map<string, RegExp>([
    ['protagonist', /main.*character|hero|protagonist|lead/i],
    ['antagonist', /villain|enemy|opponent|antagonist/i],
    ['mentor', /mentor|guide|teacher|advisor|sage/i],
    ['ally', /friend|ally|companion|helper|sidekick/i],
    ['love_interest', /love.*interest|romantic.*partner|beloved/i],
    ['confidant', /confidant|confessor|trusted.*friend/i],
    ['foil', /contrast|opposite|foil|counterpart/i],
    ['catalyst', /catalyst|instigator|trigger|spark/i],
  ]);

  private traitPatterns = new Map<string, RegExp>([
    ['brave', /brave|courageous|fearless|valiant|bold/i],
    ['intelligent', /intelligent|smart|clever|brilliant|wise/i],
    ['kind', /kind|gentle|caring|compassionate|benevolent/i],
    ['ambitious', /ambitious|driven|determined|focused|aspiring/i],
    ['loyal', /loyal|faithful|devoted|dedicated|steadfast/i],
    ['deceitful', /deceitful|dishonest|lying|manipulative|treacherous/i],
    ['confident', /confident|assured|self-assured|certain|poised/i],
    ['insecure', /insecure|uncertain|doubtful|hesitant|unsure/i],
    ['passionate', /passionate|intense|fervent|ardent|zealous/i],
    ['calm', /calm|composed|serene|peaceful|tranquil/i],
    ['angry', /angry|furious|enraged|wrathful|irate/i],
    ['fearful', /fearful|afraid|scared|terrified|anxious/i],
    ['charismatic', /charismatic|charming|magnetic|appealing|engaging/i],
    ['reserved', /reserved|quiet|withdrawn|introverted|shy/i],
    ['domineering', /domineering|controlling|bossy|authoritative|commanding/i],
    ['submissive', /submissive|compliant|yielding|deferential|obedient/i],
    ['honorable', /honorable|noble|righteous|virtuous|ethical/i],
    ['corrupt', /corrupt|wicked|evil|immoral|depraved/i],
    ['just', /just|fair|equitable|impartial|unbiased/i],
    ['vengeful', /vengeful|vindictive|retaliatory|spiteful|revengeful/i],
    ['analytical', /analytical|logical|rational|methodical|systematic/i],
    ['creative', /creative|imaginative|innovative|inventive|artistic/i],
    ['perceptive', /perceptive|observant|insightful|discerning|astute/i],
    ['naive', /naive|innocent|gullible|credulous|unsophisticated/i],
  ]);

  private relationshipPatterns = new Map<string, RegExp>([
    ['friendship', /friend|companion|ally|comrade|partner/i],
    ['mentorship', /mentor|guide|teach|advise|counsel/i],
    ['romance', /love|romance|passion|attraction|affection/i],
    ['family', /family|relative|parent|sibling|child/i],
    ['loyalty', /loyal|faithful|devoted|dedicated|trust/i],
    ['rivalry', /rival|competitor|opponent|adversary|nemesis/i],
    ['enmity', /enemy|foe|antagonist|hostile|hatred/i],
    ['betrayal', /betray|deceive|double-cross|backstab|treachery/i],
    ['distrust', /distrust|suspect|doubt|skeptical|wary/i],
    ['conflict', /conflict|clash|dispute|struggle|fight/i],
    ['alliance', /alliance|coalition|partnership|cooperation|collaboration/i],
    ['subordinate', /subordinate|underling|follower|servant|employee/i],
    ['superior', /superior|boss|leader|commander|authority/i],
    ['colleague', /colleague|coworker|associate|peer|equal/i],
    ['manipulation', /manipulate|control|influence|exploit|use/i],
    ['dependency', /depend|rely|need|require|cling/i],
    ['admiration', /admire|respect|look up to|revere|idolize/i],
    ['competition', /compete|contest|challenge|vie|strive/i],
  ]);

  private interactionPatterns = new Map<string, RegExp>([
    ['conversation', /talk|speak|discuss|converse|chat/i],
    ['argument', /argue|fight|dispute|quarrel|debate/i],
    ['confession', /confess|admit|reveal|disclose|share/i],
    ['command', /command|order|direct|instruct|demand/i],
    ['combat', /fight|battle|clash|struggle|confront/i],
    ['affection', /embrace|hug|kiss|touch|hold/i],
    ['aggression', /attack|strike|hit|push|shove/i],
    ['protection', /protect|defend|shield|guard|save/i],
    ['support', /support|comfort|console|encourage|help/i],
    ['conflict', /conflict|tension|discord|friction|strain/i],
    ['bonding', /bond|connect|relate|understand|share/i],
    ['rejection', /reject|dismiss|ignore|avoid|shun/i],
    ['dominance', /dominate|control|overpower|subjugate|rule/i],
    ['submission', /submit|yield|comply|obey|follow/i],
    ['resistance', /resist|oppose|defy|rebel|challenge/i],
    ['cooperation', /cooperate|collaborate|work together|assist|aid/i],
    ['alliance', /ally|team up|join forces|unite|combine/i],
    ['rivalry', /compete|contest|challenge|oppose|rival/i],
    ['mentoring', /mentor|teach|guide|instruct|train/i],
    ['betrayal', /betray|deceive|double-cross|trick|mislead/i],
  ]);

  async analyzeCharacters(processedText: ProcessedText): Promise<CharacterAnalysisResult> {
    const characters = await Promise.all(
      processedText.elements.characters.map(char => this.analyzeCharacter(char, processedText))
    );

    const relationships = this.analyzeRelationships(characters, processedText);
    const themes = this.analyzeCharacterThemes(characters, processedText);

    return {
      characters,
      relationships,
      themes,
    };
  }

  private async analyzeCharacter(character: any, processedText: ProcessedText): Promise<GraphNode> {
    const type = this.determineCharacterType(character);
    const traits = this.extractCharacterTraits(character);
    const arc = this.analyzeCharacterArc(character, processedText);
    const mentions = this.findCharacterMentions(character, processedText);

    return {
      id: character.text,
      label: character.text,
      type,
      data: {
        description: character.context,
        traits,
        arc,
        mentions,
        confidence: character.confidence,
      },
    };
  }

  private determineCharacterType(character: any): string {
    for (const [type, pattern] of this.characterTypes) {
      if (pattern.test(character.context)) {
        return type;
      }
    }
    return 'supporting';
  }

  private extractCharacterTraits(character: any): CharacterTrait[] {
    const traits: CharacterTrait[] = [];

    this.traitPatterns.forEach((pattern, traitName) => {
      const matches = character.context.match(pattern);
      if (matches) {
        const evidence = matches.map(match =>
          this.extractEvidenceContext(character.context, match)
        );
        const confidence = this.calculateTraitConfidence(evidence);
        traits.push({ name: traitName, confidence, evidence });
      }
    });

    return traits.sort((a, b) => b.confidence - a.confidence);
  }

  private extractEvidenceContext(text: string, match: string): string {
    const contextWindow = 100;
    const matchIndex = text.indexOf(match);
    const start = Math.max(0, matchIndex - contextWindow);
    const end = Math.min(text.length, matchIndex + match.length + contextWindow);
    return text.slice(start, end).trim();
  }

  private calculateTraitConfidence(evidence: string[]): number {
    let confidence = 0.5; // Base confidence

    // Adjust based on evidence quantity
    confidence += Math.min(0.2, evidence.length * 0.05);

    // Adjust based on evidence quality
    const qualityIndicators = [
      /clearly|obviously|definitely|certainly|undoubtedly/i,
      /always|consistently|repeatedly|frequently|often/i,
      /very|extremely|highly|deeply|intensely/i,
    ];

    evidence.forEach(context => {
      qualityIndicators.forEach(indicator => {
        if (indicator.test(context)) {
          confidence += 0.05;
        }
      });
    });

    return Math.min(1, confidence);
  }

  private analyzeCharacterArc(character: any, processedText: ProcessedText): CharacterArc {
    const arc: CharacterArc = {
      initialState: {},
      progression: [],
      resolution: {},
    };

    // Analyze temporal stages for character development
    processedText.temporalFlow.stages.forEach((stage, index) => {
      const stageText = stage.text;
      const characterMentions = this.findCharacterMentionsInText(character.text, stageText);

      if (characterMentions.length > 0) {
        const state = this.analyzeCharacterState(stageText);

        if (index === 0) {
          arc.initialState = state;
        } else if (index === processedText.temporalFlow.stages.length - 1) {
          arc.resolution = state;
        } else {
          arc.progression.push({
            point: `stage_${index}`,
            state,
            evidence: stageText,
          });
        }
      }
    });

    return arc;
  }

  private findCharacterMentions(
    character: any,
    processedText: ProcessedText
  ): Array<{
    position: number;
    context: string;
  }> {
    const mentions: Array<{ position: number; context: string }> = [];
    const characterRegex = new RegExp(character.text, 'gi');
    let match;

    processedText.temporalFlow.stages.forEach(stage => {
      while ((match = characterRegex.exec(stage.text)) !== null) {
        mentions.push({
          position: match.index / stage.text.length,
          context: this.extractEvidenceContext(stage.text, match[0]),
        });
      }
    });

    return mentions.sort((a, b) => a.position - b.position);
  }

  private findCharacterMentionsInText(characterName: string, text: string): string[] {
    const sentences = text.split(/[.!?]+/);
    return sentences.filter(sentence => sentence.toLowerCase().includes(characterName));
  }

  private analyzeCharacterState(text: string): { [key: string]: number } {
    const state: { [key: string]: number } = {};

    // Analyze emotional state
    state.emotional = this.calculateEmotionalState(text);
    // Analyze power/influence
    state.power = this.calculatePowerState(text);
    // Analyze relationship status
    state.relationships = this.calculateRelationshipState(text);
    // Analyze character development
    state.development = this.calculateDevelopmentState(text);

    return state;
  }

  private calculateEmotionalState(text: string): number {
    const emotionalIndicators = {
      positive: /happy|joyful|content|pleased|satisfied|excited|hopeful/i,
      negative: /sad|angry|frustrated|fearful|anxious|depressed|worried/i,
      neutral: /calm|steady|balanced|composed|controlled|stable/i,
    };

    let state = 0.5; // Neutral baseline

    if (emotionalIndicators.positive.test(text)) state += 0.2;
    if (emotionalIndicators.negative.test(text)) state -= 0.2;
    if (emotionalIndicators.neutral.test(text)) state = 0.5;

    return Math.max(0, Math.min(1, state));
  }

  private calculatePowerState(text: string): number {
    const powerIndicators = {
      high: /powerful|strong|dominant|controlling|authoritative|commanding/i,
      low: /weak|powerless|submissive|controlled|helpless|vulnerable/i,
      neutral: /balanced|equal|fair|mutual|reciprocal/i,
    };

    let state = 0.5; // Neutral baseline

    if (powerIndicators.high.test(text)) state += 0.2;
    if (powerIndicators.low.test(text)) state -= 0.2;
    if (powerIndicators.neutral.test(text)) state = 0.5;

    return Math.max(0, Math.min(1, state));
  }

  private calculateRelationshipState(text: string): number {
    const relationshipIndicators = {
      positive: /friendly|close|connected|bonded|allied|united/i,
      negative: /hostile|distant|disconnected|alienated|opposed/i,
      neutral: /professional|formal|casual|acquainted/i,
    };

    let state = 0.5; // Neutral baseline

    if (relationshipIndicators.positive.test(text)) state += 0.2;
    if (relationshipIndicators.negative.test(text)) state -= 0.2;
    if (relationshipIndicators.neutral.test(text)) state = 0.5;

    return Math.max(0, Math.min(1, state));
  }

  private calculateDevelopmentState(text: string): number {
    const developmentIndicators = {
      growth: /grow|learn|change|develop|improve|progress|evolve/i,
      regression: /regress|decline|deteriorate|worsen|devolve/i,
      stable: /stable|constant|unchanged|consistent|steady/i,
    };

    let state = 0.5; // Neutral baseline

    if (developmentIndicators.growth.test(text)) state += 0.2;
    if (developmentIndicators.regression.test(text)) state -= 0.2;
    if (developmentIndicators.stable.test(text)) state = 0.5;

    return Math.max(0, Math.min(1, state));
  }

  private analyzeRelationships(characters: GraphNode[], processedText: ProcessedText): GraphLink[] {
    const relationships: GraphLink[] = [];

    for (let i = 0; i < characters.length; i++) {
      for (let j = i + 1; j < characters.length; j++) {
        const char1 = characters[i];
        const char2 = characters[j];

        const relationship = this.findRelationship(char1, char2, processedText);
        if (relationship) {
          relationships.push(relationship);
        }
      }
    }

    return relationships;
  }

  private findRelationship(
    char1: GraphNode,
    char2: GraphNode,
    processedText: ProcessedText
  ): GraphLink | null {
    for (const stage of processedText.temporalFlow.stages) {
      const text = stage.text;
      if (text.includes(char1.label) && text.includes(char2.label)) {
        for (const [type, pattern] of this.relationshipPatterns) {
          if (pattern.test(text)) {
            return {
              source: char1.id,
              target: char2.id,
              type,
              value: this.calculateRelationshipStrength(text, char1.label, char2.label),
            };
          }
        }
      }
    }

    return null;
  }

  private calculateRelationshipStrength(text: string, char1: string, char2: string): number {
    // Calculate relationship strength based on:
    // 1. Frequency of interaction
    const interactions = this.countInteractions(text, char1, char2);

    // 2. Emotional intensity
    const emotionalIntensity = this.calculateEmotionalIntensity(text);

    // 3. Proximity in text
    const proximity = this.calculateCharacterProximity(text, char1, char2);

    // Combine factors with weights
    return interactions * 0.4 + emotionalIntensity * 0.3 + proximity * 0.3;
  }

  private countInteractions(text: string, char1: string, char2: string): number {
    // Count instances where characters appear close to each other
    const window = 50; // Characters
    let count = 0;
    let pos = 0;

    while (pos < text.length) {
      const segment = text.slice(pos, pos + window);
      if (segment.includes(char1) && segment.includes(char2)) {
        count++;
      }
      pos += window / 2; // Overlapping windows
    }

    return Math.min(count / 5, 1); // Normalize to 0-1
  }

  private calculateEmotionalIntensity(text: string): number {
    // Implementation of emotional intensity calculation
    return 0.5;
  }

  private calculateCharacterProximity(text: string, char1: string, char2: string): number {
    // Implementation of character proximity calculation
    return 0.5;
  }

  private analyzeCharacterThemes(
    characters: GraphNode[],
    processedText: ProcessedText
  ): {
    [key: string]: {
      strength: number;
      occurrences: number;
    };
  } {
    const themes: { [key: string]: { strength: number; occurrences: number } } = {};

    processedText.elements.themes.forEach(theme => {
      const characterMentions = characters.filter(char =>
        theme.context.includes(char.label)
      ).length;

      if (characterMentions > 0) {
        themes[theme.text] = {
          strength: theme.confidence * (characterMentions / characters.length),
          occurrences: characterMentions,
        };
      }
    });

    return themes;
  }
}

export const characterAnalyzer = new CharacterAnalyzer();
export default CharacterAnalyzer;
