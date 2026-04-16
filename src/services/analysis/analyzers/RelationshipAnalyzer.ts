import { EventEmitter } from 'events';
import type { ProcessedText } from '../text/DramaticaProcessor';

export interface RelationshipMetrics {
  intensity: number;
  duration: number;
  impact: number;
  reciprocity: number;
  stability: number;
}

export interface Interaction {
  context: string;
  position: number;
  type: string;
  intensity: number;
  sentiment: number;
  participants: string[];
}

export interface Relationship {
  source: string;
  target: string;
  type: string;
  strength: number;
  metrics: RelationshipMetrics;
  interactions: Interaction[];
  dynamics: {
    powerBalance: number;
    emotionalCharge: number;
    conflictLevel: number;
    development: number[];
  };
}

export interface RelationshipAnalysisResult {
  relationships: Relationship[];
  metrics: {
    networkDensity: number;
    averageStrength: number;
    clusterCoefficient: number;
    centralCharacters: string[];
  };
  clusters: Array<{
    characters: string[];
    cohesion: number;
    dominantDynamic: string;
  }>;
  development: {
    stages: string[];
    changes: Array<{
      stage: string;
      relationships: string[];
      type: string;
      magnitude: number;
    }>;
  };
}

class RelationshipAnalyzer extends EventEmitter {
  private relationshipTypes = new Map<string, RegExp[]>([
    [
      'mentor',
      [
        /teaches|guides|instructs|trains|mentors/i,
        /master|teacher|guide|mentor|instructor/i,
        /learn|study|practice|train|develop/i,
      ],
    ],
    [
      'ally',
      [
        /supports|helps|assists|aids|backs/i,
        /friend|companion|partner|ally|confidant/i,
        /trust|rely|depend|count on|believe in/i,
      ],
    ],
    [
      'antagonist',
      [
        /opposes|fights|confronts|battles|challenges/i,
        /enemy|opponent|adversary|antagonist|rival/i,
        /hate|despise|detest|loathe|resent/i,
      ],
    ],
    [
      'family',
      [
        /related|blood|family|kin|lineage/i,
        /parent|child|sibling|cousin|relative/i,
        /inherit|descend|belong|share|connect/i,
      ],
    ],
    [
      'romantic',
      [
        /loves|adores|cherishes|desires|yearns/i,
        /lover|partner|spouse|significant|romantic/i,
        /passion|attraction|affection|intimacy|romance/i,
      ],
    ],
  ]);

  private interactionPatterns = new Map<string, RegExp[]>([
    [
      'conflict',
      [
        /argues|fights|clashes|confronts|battles/i,
        /angry|hostile|aggressive|violent|fierce/i,
        /tension|friction|dispute|conflict|struggle/i,
      ],
    ],
    [
      'cooperation',
      [
        /helps|works|collaborates|assists|supports/i,
        /friendly|helpful|supportive|cooperative|united/i,
        /teamwork|alliance|partnership|cooperation|synergy/i,
      ],
    ],
    [
      'influence',
      [
        /persuades|convinces|influences|sways|affects/i,
        /powerful|influential|persuasive|impactful|moving/i,
        /change|shift|transform|alter|modify/i,
      ],
    ],
    [
      'emotional',
      [
        /feels|cares|worries|loves|hates/i,
        /emotional|passionate|intense|deep|strong/i,
        /bond|connection|attachment|relationship|tie/i,
      ],
    ],
  ]);

  async analyzeRelationships(processedText: ProcessedText): Promise<RelationshipAnalysisResult> {
    try {
      const relationships = await this.extractRelationships(processedText);
      const metrics = this.calculateNetworkMetrics(relationships);
      const clusters = this.identifyCharacterClusters(relationships);
      const development = this.analyzeRelationshipDevelopment(relationships, processedText);

      return {
        relationships,
        metrics,
        clusters,
        development,
      };
    } catch (error) {
      this.emit('error', error);
      throw error;
    }
  }

  private async extractRelationships(processedText: ProcessedText): Promise<Relationship[]> {
    const relationships: Relationship[] = [];
    const characters = processedText.elements.characters;

    for (let i = 0; i < characters.length; i++) {
      for (let j = i + 1; j < characters.length; j++) {
        const char1 = characters[i];
        const char2 = characters[j];

        const interactions = await this.findInteractions(char1, char2, processedText);

        if (interactions.length > 0) {
          const type = this.determineRelationshipType(interactions);
          const strength = this.calculateRelationshipStrength(interactions);
          const metrics = this.calculateRelationshipMetrics(interactions);
          const dynamics = this.calculateRelationshipDynamics(interactions, processedText);

          relationships.push({
            source: char1.text,
            target: char2.text,
            type,
            strength,
            metrics,
            interactions,
            dynamics,
          });
        }
      }
    }

    return relationships;
  }

  private async findInteractions(
    char1: any,
    char2: any,
    processedText: ProcessedText
  ): Promise<Interaction[]> {
    const interactions: Interaction[] = [];
    const stages = processedText.temporalFlow.stages;

    stages.forEach((stage, index) => {
      const position = index / stages.length;
      const text = stage.text.toLowerCase();
      const char1Name = char1.text.toLowerCase();
      const char2Name = char2.text.toLowerCase();

      if (text.includes(char1Name) && text.includes(char2Name)) {
        for (const [type, patterns] of this.interactionPatterns.entries()) {
          if (patterns.some(pattern => pattern.test(text))) {
            interactions.push({
              context: stage.text,
              position,
              type,
              intensity: this.calculateInteractionIntensity(text, type),
              sentiment: this.calculateInteractionSentiment(text),
              participants: [char1.text, char2.text],
            });
          }
        }
      }
    });

    return interactions;
  }

  private calculateInteractionIntensity(text: string, type: string): number {
    let intensity = 0.5;

    const intensityMarkers = {
      high: /extremely|intensely|violently|passionately|deeply/i,
      medium: /very|really|quite|notably|significantly/i,
      low: /somewhat|slightly|mildly|partially|barely/i,
    };

    if (intensityMarkers.high.test(text)) intensity += 0.3;
    else if (intensityMarkers.medium.test(text)) intensity += 0.2;
    else if (intensityMarkers.low.test(text)) intensity += 0.1;

    if (type === 'conflict' || type === 'emotional') intensity += 0.1;

    return Math.min(1, Math.max(0, intensity));
  }

  private calculateInteractionSentiment(text: string): number {
    let sentiment = 0;

    const sentimentPatterns = {
      positive: [
        /happy|joy|pleased|delighted|satisfied/i,
        /love|adore|cherish|admire|appreciate/i,
        /trust|respect|support|help|care/i,
      ],
      negative: [
        /angry|upset|frustrated|annoyed|irritated/i,
        /hate|despise|detest|loathe|resent/i,
        /distrust|doubt|suspect|fear|worry/i,
      ],
    };

    sentimentPatterns.positive.forEach(pattern => {
      if (pattern.test(text)) sentiment += 0.2;
    });

    sentimentPatterns.negative.forEach(pattern => {
      if (pattern.test(text)) sentiment -= 0.2;
    });

    return Math.min(1, Math.max(-1, sentiment));
  }

  private determineRelationshipType(interactions: Interaction[]): string {
    const typeCounts = new Map<string, number>();

    interactions.forEach(interaction => {
      for (const [type, patterns] of this.relationshipTypes.entries()) {
        if (patterns.some(pattern => pattern.test(interaction.context))) {
          typeCounts.set(type, (typeCounts.get(type) || 0) + 1);
        }
      }
    });

    let dominantType = 'neutral';
    let maxCount = 0;

    typeCounts.forEach((count, type) => {
      if (count > maxCount) {
        maxCount = count;
        dominantType = type;
      }
    });

    return dominantType;
  }

  private calculateRelationshipStrength(interactions: Interaction[]): number {
    if (interactions.length === 0) return 0;

    const intensitySum = interactions.reduce((sum, interaction) => {
      return sum + interaction.intensity;
    }, 0);

    return intensitySum / interactions.length;
  }

  private calculateRelationshipMetrics(interactions: Interaction[]): RelationshipMetrics {
    if (interactions.length === 0) {
      return {
        intensity: 0,
        duration: 0,
        impact: 0,
        reciprocity: 0,
        stability: 0,
      };
    }

    const intensity = interactions.reduce((sum, i) => sum + i.intensity, 0) / interactions.length;

    const positions = interactions.map(i => i.position);
    const duration = Math.max(...positions) - Math.min(...positions);

    const impact =
      interactions.reduce((sum, i) => {
        return sum + Math.abs(i.intensity * i.sentiment);
      }, 0) / interactions.length;

    const participationCounts = new Map<string, number>();
    interactions.forEach(i => {
      i.participants.forEach(p => {
        participationCounts.set(p, (participationCounts.get(p) || 0) + 1);
      });
    });
    const counts = Array.from(participationCounts.values());
    const reciprocity = 1 - Math.abs(counts[0] - counts[1]) / (counts[0] + counts[1]);

    const sentiments = interactions.map(i => i.sentiment);
    const avgSentiment = sentiments.reduce((sum, s) => sum + s, 0) / sentiments.length;
    const sentimentVariance =
      sentiments.reduce((sum, s) => {
        return sum + Math.pow(s - avgSentiment, 2);
      }, 0) / sentiments.length;
    const stability = 1 - Math.min(1, sentimentVariance);

    return {
      intensity,
      duration,
      impact,
      reciprocity,
      stability,
    };
  }

  private calculateRelationshipDynamics(
    interactions: Interaction[],
    processedText: ProcessedText
  ): Relationship['dynamics'] {
    if (interactions.length === 0) {
      return {
        powerBalance: 0.5,
        emotionalCharge: 0,
        conflictLevel: 0,
        development: new Array(processedText.temporalFlow.stages.length).fill(0),
      };
    }

    const powerBalance = this.calculatePowerBalance(interactions);
    const emotionalCharge = this.calculateEmotionalCharge(interactions);
    const conflictLevel = this.calculateConflictLevel(interactions);
    const development = this.calculateDevelopment(interactions, processedText);

    return {
      powerBalance,
      emotionalCharge,
      conflictLevel,
      development,
    };
  }

  private calculatePowerBalance(interactions: Interaction[]): number {
    let powerScore = 0;

    const powerPatterns = {
      dominant: /commands|orders|controls|leads|directs/i,
      submissive: /follows|obeys|accepts|yields|submits/i,
    };

    interactions.forEach(interaction => {
      if (powerPatterns.dominant.test(interaction.context)) {
        powerScore += interaction.intensity;
      } else if (powerPatterns.submissive.test(interaction.context)) {
        powerScore -= interaction.intensity;
      }
    });

    return 0.5 + Math.tanh(powerScore / interactions.length) / 2;
  }

  private calculateEmotionalCharge(interactions: Interaction[]): number {
    return (
      interactions.reduce((sum, interaction) => {
        return sum + Math.abs(interaction.sentiment) * interaction.intensity;
      }, 0) / interactions.length
    );
  }

  private calculateConflictLevel(interactions: Interaction[]): number {
    return (
      interactions.reduce((sum, interaction) => {
        return sum + (interaction.type === 'conflict' ? interaction.intensity : 0);
      }, 0) / interactions.length
    );
  }

  private calculateDevelopment(
    interactions: Interaction[],
    processedText: ProcessedText
  ): number[] {
    const numStages = processedText.temporalFlow.stages.length;
    const development = new Array(numStages).fill(0);

    interactions.sort((a, b) => a.position - b.position);

    interactions.forEach(interaction => {
      const stageIndex = Math.floor(interaction.position * (numStages - 1));
      development[stageIndex] = (interaction.intensity * (1 + interaction.sentiment)) / 2;
    });

    // Interpolate missing values
    for (let i = 1; i < numStages - 1; i++) {
      if (development[i] === 0) {
        development[i] = (development[i - 1] + development[i + 1]) / 2;
      }
    }

    return development;
  }

  private calculateNetworkMetrics(
    relationships: Relationship[]
  ): RelationshipAnalysisResult['metrics'] {
    if (relationships.length === 0) {
      return {
        networkDensity: 0,
        averageStrength: 0,
        clusterCoefficient: 0,
        centralCharacters: [],
      };
    }

    const characters = new Set(relationships.flatMap(r => [r.source, r.target]));
    const maxPossibleRelationships = (characters.size * (characters.size - 1)) / 2;
    const networkDensity = relationships.length / maxPossibleRelationships;

    const averageStrength =
      relationships.reduce((sum, r) => sum + r.strength, 0) / relationships.length;

    const clusterCoefficient = this.calculateClusteringCoefficient(relationships);

    const centralCharacters = this.identifyCentralCharacters(relationships);

    return {
      networkDensity,
      averageStrength,
      clusterCoefficient,
      centralCharacters,
    };
  }

  private calculateClusteringCoefficient(relationships: Relationship[]): number {
    const characters = new Set(relationships.flatMap(r => [r.source, r.target]));
    let totalCoefficient = 0;
    let connectedCharacters = 0;

    characters.forEach(character => {
      const neighbors = relationships
        .filter(r => r.source === character || r.target === character)
        .map(r => (r.source === character ? r.target : r.source));

      if (neighbors.length < 2) return;

      let neighborConnections = 0;
      for (let i = 0; i < neighbors.length; i++) {
        for (let j = i + 1; j < neighbors.length; j++) {
          if (
            relationships.some(
              r =>
                (r.source === neighbors[i] && r.target === neighbors[j]) ||
                (r.source === neighbors[j] && r.target === neighbors[i])
            )
          ) {
            neighborConnections++;
          }
        }
      }

      const maxPossibleConnections = (neighbors.length * (neighbors.length - 1)) / 2;
      if (maxPossibleConnections > 0) {
        totalCoefficient += neighborConnections / maxPossibleConnections;
        connectedCharacters++;
      }
    });

    return connectedCharacters > 0 ? totalCoefficient / connectedCharacters : 0;
  }

  private identifyCentralCharacters(relationships: Relationship[]): string[] {
    const characterScores = new Map<string, number>();

    relationships.forEach(relationship => {
      const score = relationship.strength * relationship.metrics.impact;
      characterScores.set(
        relationship.source,
        (characterScores.get(relationship.source) || 0) + score
      );
      characterScores.set(
        relationship.target,
        (characterScores.get(relationship.target) || 0) + score
      );
    });

    return Array.from(characterScores.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([character]) => character);
  }

  private identifyCharacterClusters(
    relationships: Relationship[]
  ): RelationshipAnalysisResult['clusters'] {
    if (relationships.length === 0) return [];

    const clusters: RelationshipAnalysisResult['clusters'] = [];
    const characters = new Set(relationships.flatMap(r => [r.source, r.target]));
    const unassigned = new Set(characters);

    while (unassigned.size > 0) {
      const seed = Array.from(unassigned)[0];
      const cluster = this.expandCluster(seed, relationships, unassigned);

      if (cluster.characters.length > 0) {
        clusters.push(cluster);
      }
    }

    return clusters;
  }

  private expandCluster(
    seed: string,
    relationships: Relationship[],
    unassigned: Set<string>
  ): RelationshipAnalysisResult['clusters'][0] {
    const clusterCharacters = new Set([seed]);
    const clusterRelationships: Relationship[] = [];
    unassigned.delete(seed);

    let changed = true;
    while (changed) {
      changed = false;

      relationships.forEach(relationship => {
        const { source, target } = relationship;
        if (
          (clusterCharacters.has(source) && unassigned.has(target)) ||
          (clusterCharacters.has(target) && unassigned.has(source))
        ) {
          if (this.shouldAddToCluster(relationship, clusterRelationships)) {
            clusterCharacters.add(source);
            clusterCharacters.add(target);
            clusterRelationships.push(relationship);
            unassigned.delete(source);
            unassigned.delete(target);
            changed = true;
          }
        }
      });
    }

    return {
      characters: Array.from(clusterCharacters),
      cohesion: this.calculateClusterCohesion(clusterRelationships),
      dominantDynamic: this.identifyDominantDynamic(clusterRelationships),
    };
  }

  private shouldAddToCluster(
    relationship: Relationship,
    clusterRelationships: Relationship[]
  ): boolean {
    if (clusterRelationships.length === 0) return true;

    const avgStrength =
      clusterRelationships.reduce((sum, r) => sum + r.strength, 0) / clusterRelationships.length;
    return relationship.strength >= avgStrength * 0.7;
  }

  private calculateClusterCohesion(relationships: Relationship[]): number {
    if (relationships.length === 0) return 0;

    const avgStrength =
      relationships.reduce((sum, r) => sum + r.strength, 0) / relationships.length;
    const avgStability =
      relationships.reduce((sum, r) => sum + r.metrics.stability, 0) / relationships.length;

    return (avgStrength + avgStability) / 2;
  }

  private identifyDominantDynamic(relationships: Relationship[]): string {
    if (relationships.length === 0) return 'neutral';

    const dynamics = relationships.flatMap(r => r.interactions.map(i => i.type));
    const counts = new Map<string, number>();

    dynamics.forEach(dynamic => {
      counts.set(dynamic, (counts.get(dynamic) || 0) + 1);
    });

    let dominantDynamic = 'neutral';
    let maxCount = 0;

    counts.forEach((count, dynamic) => {
      if (count > maxCount) {
        maxCount = count;
        dominantDynamic = dynamic;
      }
    });

    return dominantDynamic;
  }

  private analyzeRelationshipDevelopment(
    relationships: Relationship[],
    processedText: ProcessedText
  ): RelationshipAnalysisResult['development'] {
    const stages = processedText.temporalFlow.stages.map(s => s.type);
    const changes: RelationshipAnalysisResult['development']['changes'] = [];

    for (let i = 1; i < stages.length; i++) {
      const prevStage = stages[i - 1];
      const currentStage = stages[i];

      relationships.forEach(relationship => {
        const prevDev = relationship.dynamics.development[i - 1];
        const currentDev = relationship.dynamics.development[i];
        const change = currentDev - prevDev;

        if (Math.abs(change) > 0.2) {
          changes.push({
            stage: currentStage,
            relationships: [relationship.source, relationship.target],
            type: change > 0 ? 'strengthen' : 'weaken',
            magnitude: Math.abs(change),
          });
        }
      });
    }

    return {
      stages,
      changes,
    };
  }
}

export const relationshipAnalyzer = new RelationshipAnalyzer();
export default RelationshipAnalyzer;
