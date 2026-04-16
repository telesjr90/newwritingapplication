import { NLPUtils } from '../../utils/nlpUtils';
import { logger } from '../../utils/logger';
import {
  DetectedCharacter,
  AnalyzedRelationship,
  RelationshipAnalysisResult,
  RelationshipGraph,
  RelationshipMetrics,
  NetworkMetrics,
  Interaction,
  RelationshipType,
  RelationshipAnalysisError
} from '../../types/dramatica';

export class RelationshipAnalyzer {
  private nlpUtils: NLPUtils;
  private readonly INTERACTION_WINDOW = 100; // Characters around mention
  private readonly RELATIONSHIP_THRESHOLD = 0.3;
  private readonly SENTIMENT_THRESHOLD = 0.2;

  constructor() {
    this.nlpUtils = new NLPUtils();
    logger.info('RelationshipAnalyzer initialized');
  }

  async analyzeRelationships(characters: DetectedCharacter[]): Promise<RelationshipAnalysisResult> {
    try {
      logger.info('Starting relationship analysis');
      const startTime = Date.now();

      // Find interactions between characters
      const interactions = await this.findInteractions(characters);
      logger.info(`Found ${interactions.length} interactions between characters`);

      // Analyze relationships based on interactions
      const relationships = await this.buildRelationships(characters, interactions);
      logger.info(`Built ${relationships.length} relationships`);

      // Create relationship graph
      const graph = this.createRelationshipGraph(relationships);

      // Calculate relationship metrics
      const metrics = this.calculateRelationshipMetrics(relationships);

      const processingTime = Date.now() - startTime;
      logger.info(`Relationship analysis completed in ${processingTime}ms`);

      return {
        relationships,
        graph,
        metrics: {
          ...metrics,
          processingTime,
          characterCount: characters.length,
          relationshipCount: relationships.length
        }
      };
    } catch (error) {
      logger.error('Error during relationship analysis:', error);
      throw new RelationshipAnalysisError('Failed to analyze relationships');
    }
  }

  async findStrongestRelationships(character: DetectedCharacter): Promise<AnalyzedRelationship[]> {
    try {
      logger.info(`Finding strongest relationships for character: ${character.name}`);

      // Get all relationships involving the character
      const relationships = await this.analyzeCharacterRelationships(character);

      // Sort by relationship strength
      const sortedRelationships = relationships.sort((a, b) => b.strength - a.strength);

      return sortedRelationships;
    } catch (error) {
      logger.error(`Error finding strongest relationships for ${character.name}:`, error);
      throw new RelationshipAnalysisError(`Failed to find strongest relationships for ${character.name}`);
    }
  }

  async calculateNetworkMetrics(): Promise<NetworkMetrics> {
    try {
      logger.info('Calculating network metrics');

      // Calculate centrality measures
      const centrality = this.calculateCentralityMeasures();

      // Calculate clustering coefficient
      const clustering = this.calculateClusteringCoefficient();

      // Calculate network density
      const density = this.calculateNetworkDensity();

      return {
        centrality,
        clustering,
        density,
        timestamp: Date.now()
      };
    } catch (error) {
      logger.error('Error calculating network metrics:', error);
      throw new RelationshipAnalysisError('Failed to calculate network metrics');
    }
  }

  private async findInteractions(characters: DetectedCharacter[]): Promise<Interaction[]> {
    const interactions: Interaction[] = [];

    for (let i = 0; i < characters.length; i++) {
      for (let j = i + 1; j < characters.length; j++) {
        const char1 = characters[i];
        const char2 = characters[j];

        const charInteractions = await this.findCharacterInteractions(char1, char2);
        interactions.push(...charInteractions);
      }
    }

    return interactions;
  }

  private async findCharacterInteractions(char1: DetectedCharacter, char2: DetectedCharacter): Promise<Interaction[]> {
    const interactions: Interaction[] = [];

    for (const mention1 of char1.mentions) {
      for (const mention2 of char2.mentions) {
        if (this.areInteracting(mention1, mention2)) {
          const context = this.extractInteractionContext(mention1, mention2);
          const sentiment = await this.analyzeSentiment(context);
          
          interactions.push({
            sourceId: char1.id,
            targetId: char2.id,
            context,
            sentiment,
            confidence: Math.min(mention1.confidence, mention2.confidence),
            timestamp: Date.now()
          });
        }
      }
    }

    return interactions;
  }

  private areInteracting(mention1: any, mention2: any): boolean {
    const distance = Math.abs(mention1.startIndex - mention2.startIndex);
    return distance <= this.INTERACTION_WINDOW;
  }

  private extractInteractionContext(mention1: any, mention2: any): string {
    const start = Math.min(mention1.startIndex, mention2.startIndex);
    const end = Math.max(mention1.endIndex, mention2.endIndex);
    
    // Get surrounding context
    const contextStart = Math.max(0, start - this.INTERACTION_WINDOW / 2);
    const contextEnd = end + this.INTERACTION_WINDOW / 2;

    return mention1.context.substring(contextStart, contextEnd);
  }

  private async analyzeSentiment(context: string): Promise<number> {
    const sentiments = await this.nlpUtils.analyzeSentiment(context);
    return sentiments.reduce((sum, s) => sum + s.score, 0) / sentiments.length;
  }

  private async buildRelationships(
    characters: DetectedCharacter[],
    interactions: Interaction[]
  ): Promise<AnalyzedRelationship[]> {
    const relationships: AnalyzedRelationship[] = [];
    const relationshipMap = new Map<string, Interaction[]>();

    // Group interactions by character pair
    for (const interaction of interactions) {
      const key = this.getRelationshipKey(interaction.sourceId, interaction.targetId);
      if (!relationshipMap.has(key)) {
        relationshipMap.set(key, []);
      }
      relationshipMap.get(key)!.push(interaction);
    }

    // Build relationships from grouped interactions
    for (const [key, groupedInteractions] of relationshipMap) {
      if (groupedInteractions.length < 2) continue;

      const [sourceId, targetId] = key.split('-');
      const relationship = await this.buildRelationship(sourceId, targetId, groupedInteractions);
      
      if (relationship.strength >= this.RELATIONSHIP_THRESHOLD) {
        relationships.push(relationship);
      }
    }

    return relationships;
  }

  private getRelationshipKey(id1: string, id2: string): string {
    return [id1, id2].sort().join('-');
  }

  private async buildRelationship(
    sourceId: string,
    targetId: string,
    interactions: Interaction[]
  ): Promise<AnalyzedRelationship> {
    // Calculate relationship strength based on interaction frequency and confidence
    const strength = this.calculateRelationshipStrength(interactions);

    // Calculate overall sentiment
    const sentiment = this.calculateOverallSentiment(interactions);

    // Determine relationship type
    const type = await this.determineRelationshipType(interactions);

    return {
      sourceId,
      targetId,
      type,
      strength,
      sentiment,
      interactions
    };
  }

  private calculateRelationshipStrength(interactions: Interaction[]): number {
    const frequencyScore = Math.min(interactions.length / 10, 1); // Cap at 10 interactions
    const confidenceScore = interactions.reduce((sum, i) => sum + i.confidence, 0) / interactions.length;
    
    return (frequencyScore * 0.7 + confidenceScore * 0.3);
  }

  private calculateOverallSentiment(interactions: Interaction[]): number {
    const sentiments = interactions.map(i => i.sentiment);
    const weightedSum = sentiments.reduce((sum, sentiment, index) => {
      const recency = (index + 1) / sentiments.length; // More recent interactions weighted higher
      return sum + (sentiment * recency);
    }, 0);

    return weightedSum / sentiments.length;
  }

  private async determineRelationshipType(interactions: Interaction[]): Promise<RelationshipType> {
    const context = interactions.map(i => i.context).join(' ');
    const sentiment = this.calculateOverallSentiment(interactions);

    // Analyze interaction patterns
    const classification = await this.nlpUtils.classifyText(context, {
      categories: [
        'friendly',
        'hostile',
        'romantic',
        'professional',
        'familial',
        'mentor',
        'rival'
      ]
    });

    // Determine type based on classification and sentiment
    if (classification.category === 'friendly' && sentiment > this.SENTIMENT_THRESHOLD) {
      return 'friend';
    } else if (classification.category === 'hostile' && sentiment < -this.SENTIMENT_THRESHOLD) {
      return 'enemy';
    } else if (classification.category === 'romantic' && sentiment > this.SENTIMENT_THRESHOLD) {
      return 'romantic';
    } else if (classification.category === 'professional') {
      return 'colleague';
    } else if (classification.category === 'familial') {
      return 'family';
    } else if (classification.category === 'mentor') {
      return 'mentor';
    } else if (classification.category === 'rival') {
      return 'rival';
    }

    return 'unknown';
  }

  private createRelationshipGraph(relationships: AnalyzedRelationship[]): RelationshipGraph {
    const nodes = new Set<string>();
    const edges: Array<{source: string; target: string; weight: number}> = [];

    // Create nodes and edges
    for (const rel of relationships) {
      nodes.add(rel.sourceId);
      nodes.add(rel.targetId);
      edges.push({
        source: rel.sourceId,
        target: rel.targetId,
        weight: rel.strength
      });
    }

    return {
      nodes: Array.from(nodes),
      edges,
      timestamp: Date.now()
    };
  }

  private calculateRelationshipMetrics(relationships: AnalyzedRelationship[]): RelationshipMetrics {
    const sentiments = relationships.map(r => r.sentiment);
    const strengths = relationships.map(r => r.strength);

    return {
      averageSentiment: this.calculateAverage(sentiments),
      averageStrength: this.calculateAverage(strengths),
      sentimentVariance: this.calculateVariance(sentiments),
      strengthVariance: this.calculateVariance(strengths),
      relationshipTypes: this.countRelationshipTypes(relationships),
      timestamp: Date.now()
    };
  }

  private calculateAverage(numbers: number[]): number {
    if (numbers.length === 0) return 0;
    return numbers.reduce((sum, n) => sum + n, 0) / numbers.length;
  }

  private calculateVariance(numbers: number[]): number {
    if (numbers.length === 0) return 0;
    const mean = this.calculateAverage(numbers);
    const squaredDiffs = numbers.map(n => Math.pow(n - mean, 2));
    return this.calculateAverage(squaredDiffs);
  }

  private countRelationshipTypes(relationships: AnalyzedRelationship[]): Record<RelationshipType, number> {
    const counts: Record<RelationshipType, number> = {
      friend: 0,
      enemy: 0,
      romantic: 0,
      colleague: 0,
      family: 0,
      mentor: 0,
      rival: 0,
      unknown: 0
    };

    for (const rel of relationships) {
      counts[rel.type]++;
    }

    return counts;
  }

  private calculateCentralityMeasures(): any {
    // TODO: Implement centrality measures (degree, betweenness, closeness)
    return {};
  }

  private calculateClusteringCoefficient(): number {
    // TODO: Implement clustering coefficient calculation
    return 0;
  }

  private calculateNetworkDensity(): number {
    // TODO: Implement network density calculation
    return 0;
  }

  private async analyzeCharacterRelationships(character: DetectedCharacter): Promise<AnalyzedRelationship[]> {
    try {
      // Find all interactions involving this character
      const interactions = await this.findCharacterInteractionsWithAll(character);

      // Group interactions by other character
      const groupedInteractions = this.groupInteractionsByCharacter(interactions, character.id);

      // Build relationships for each group
      const relationships: AnalyzedRelationship[] = [];

      for (const [targetId, charInteractions] of groupedInteractions) {
        const relationship = await this.buildRelationship(character.id, targetId, charInteractions);
        if (relationship.strength >= this.RELATIONSHIP_THRESHOLD) {
          relationships.push(relationship);
        }
      }

      return relationships;
    } catch (error) {
      logger.error(`Error analyzing relationships for ${character.name}:`, error);
      throw new RelationshipAnalysisError(`Failed to analyze relationships for ${character.name}`);
    }
  }

  private async findCharacterInteractionsWithAll(character: DetectedCharacter): Promise<Interaction[]> {
    const interactions: Interaction[] = [];

    for (const mention of character.mentions) {
      const nearbyInteractions = await this.findNearbyInteractions(mention, character.id);
      interactions.push(...nearbyInteractions);
    }

    return interactions;
  }

  private async findNearbyInteractions(mention: any, characterId: string): Promise<Interaction[]> {
    // TODO: Implement finding nearby interactions in text
    return [];
  }

  private groupInteractionsByCharacter(
    interactions: Interaction[],
    characterId: string
  ): Map<string, Interaction[]> {
    const grouped = new Map<string, Interaction[]>();

    for (const interaction of interactions) {
      const otherId = interaction.sourceId === characterId ? interaction.targetId : interaction.sourceId;
      
      if (!grouped.has(otherId)) {
        grouped.set(otherId, []);
      }
      grouped.get(otherId)!.push(interaction);
    }

    return grouped;
  }
} 