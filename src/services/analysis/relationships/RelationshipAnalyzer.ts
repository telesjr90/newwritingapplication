import { EventEmitter } from 'events';
import { dramaticaSchema } from '../schema/DramaticaSchema';
import type { ProcessedText, TextElement } from '../text/DramaticaProcessor';

export interface RelationshipMetrics {
  intensity: number;
  duration: number;
  impact: number;
}

export interface Relationship {
  source: string;
  target: string;
  type: string;
  strength: number;
  metrics: RelationshipMetrics;
  interactions: Array<{
    context: string;
    position: number;
    type: string;
    intensity: number;
  }>;
}

export interface ThroughlineAnalysis {
  domain: string;
  concern: string;
  issue: string;
  problem: string;
  relationships: Relationship[];
}

export interface RelationshipAnalysis {
  throughlines: {
    overall_story: ThroughlineAnalysis;
    main_character: ThroughlineAnalysis;
    impact_character: ThroughlineAnalysis;
    relationship_story: ThroughlineAnalysis;
  };
  relationships: Relationship[];
  metrics: {
    overall_connectivity: number;
    relationship_density: number;
    character_interdependence: number;
  };
}

class RelationshipAnalyzer extends EventEmitter {
  private relationshipTypes = new Map<string, number>([
    ['dynamic_pair', 1.0],
    ['companion_pair', 0.8],
    ['progression_pair', 0.6],
    ['opposition', 0.9],
    ['support', 0.7],
    ['influence', 0.5],
    ['mentor_student', 0.85],
    ['rivalry', 0.75],
    ['family', 0.9],
    ['romantic', 0.8],
    ['alliance', 0.7],
    ['betrayal', 0.85],
  ]);

  private interactionPatterns = new Map<string, RegExp>([
    [
      'conflict',
      /(?:fight|argue|oppose|confront|clash|disagree|battle|struggle|resist|defy|challenge)/i,
    ],
    ['support', /(?:help|assist|support|aid|encourage|comfort|protect|defend|stand by|back up)/i],
    ['influence', /(?:teach|guide|lead|follow|learn|change|mentor|instruct|shape|mold|inspire)/i],
    ['emotional', /(?:love|hate|trust|fear|respect|resent|admire|despise|care for|yearn)/i],
    ['betrayal', /(?:betray|deceive|trick|abandon|desert|double-cross|turn against|backstab)/i],
    ['alliance', /(?:ally|partner|join|unite|team up|cooperate|collaborate|work with)/i],
    ['rivalry', /(?:compete|rival|contest|challenge|outdo|surpass|race against|vie)/i],
    ['family', /(?:parent|child|sibling|family|blood|related|raise|nurture|inherit|descend)/i],
    ['romantic', /(?:love|romance|passion|desire|attract|court|woo|date|marry|intimate)/i],
    ['power', /(?:control|dominate|rule|command|submit|obey|serve|bow|yield|resist)/i],
  ]);

  private domainPatterns = new Map<string, RegExp[]>([
    [
      'Universe',
      [
        /(?:world|space|environment|physical|situation|circumstance|condition|state)/i,
        /(?:external|objective|tangible|concrete|material|reality|actual)/i,
        /(?:position|location|place|setting|scene|surroundings|atmosphere)/i,
      ],
    ],
    [
      'Physics',
      [
        /(?:action|activity|movement|force|energy|motion|process|work|effort)/i,
        /(?:do|make|perform|execute|accomplish|achieve|complete|finish)/i,
        /(?:physical|bodily|material|tangible|concrete|actual|real)/i,
      ],
    ],
    [
      'Psychology',
      [
        /(?:think|feel|believe|perceive|understand|know|realize|recognize)/i,
        /(?:mental|emotional|psychological|cognitive|intellectual|mindset)/i,
        /(?:attitude|outlook|perspective|viewpoint|stance|position)/i,
      ],
    ],
    [
      'Mind',
      [
        /(?:memory|thought|knowledge|learning|understanding|wisdom|insight)/i,
        /(?:conscious|subconscious|unconscious|aware|unaware|mindful)/i,
        /(?:reason|logic|rationality|intellect|mind|brain|cognition)/i,
      ],
    ],
  ]);

  private throughlinePatterns = new Map<string, RegExp[]>([
    [
      'overall_story',
      [
        /(?:plot|story|narrative|arc|journey|quest|mission|goal)/i,
        /(?:conflict|challenge|obstacle|problem|issue|crisis|dilemma)/i,
        /(?:resolution|outcome|result|consequence|end|conclusion)/i,
      ],
    ],
    [
      'main_character',
      [
        /(?:protagonist|hero|main character|central figure|lead)/i,
        /(?:growth|development|change|transformation|evolution|progress)/i,
        /(?:decision|choice|path|direction|way|course|route)/i,
      ],
    ],
    [
      'impact_character',
      [
        /(?:influence|impact|affect|change|shape|guide|mentor|teacher)/i,
        /(?:challenge|test|push|drive|motivate|inspire|provoke)/i,
        /(?:relationship|connection|bond|link|tie|association)/i,
      ],
    ],
    [
      'relationship_story',
      [
        /(?:dynamic|interaction|exchange|interplay|relationship|connection)/i,
        /(?:emotional|personal|intimate|private|inner|deep|close)/i,
        /(?:growth|development|evolution|progression|change|shift)/i,
      ],
    ],
  ]);

  constructor() {
    super();
  }

  analyzeRelationships(processedText: ProcessedText): RelationshipAnalysis {
    // Extract relationships from text elements
    const relationships = this.extractRelationships(processedText);

    // Analyze throughlines
    const throughlines = this.analyzeThroughlines(processedText, relationships);

    // Calculate overall metrics
    const metrics = this.calculateMetrics(relationships);

    return {
      throughlines,
      relationships,
      metrics,
    };
  }

  private extractRelationships(processedText: ProcessedText): Relationship[] {
    const relationships: Relationship[] = [];
    const characters = processedText.elements.characters;

    // Analyze character pairs
    for (let i = 0; i < characters.length - 1; i++) {
      for (let j = i + 1; j < characters.length; j++) {
        const char1 = characters[i];
        const char2 = characters[j];

        // Find interactions between these characters
        const interactions = this.findInteractions(char1, char2, processedText);

        if (interactions.length > 0) {
          // Calculate relationship metrics
          const metrics = this.calculateRelationshipMetrics(interactions);

          // Determine relationship type and strength
          const { type, strength } = this.determineRelationshipType(interactions);

          relationships.push({
            source: char1.text,
            target: char2.text,
            type,
            strength,
            metrics,
            interactions,
          });
        }
      }
    }

    return relationships;
  }

  private findInteractions(
    char1: TextElement,
    char2: TextElement,
    processedText: ProcessedText
  ): Array<{
    context: string;
    position: number;
    type: string;
    intensity: number;
  }> {
    const interactions: Array<{
      context: string;
      position: number;
      type: string;
      intensity: number;
    }> = [];

    // Find sentences containing both characters
    const sentences = this.findSharedSentences(char1, char2, processedText);

    sentences.forEach(sentence => {
      // Analyze interaction patterns in the sentence
      for (const [type, pattern] of this.interactionPatterns) {
        if (pattern.test(sentence.text)) {
          // Calculate interaction intensity based on context
          const intensity = this.calculateInteractionIntensity(sentence.text, type);

          interactions.push({
            context: sentence.text,
            position: sentence.start,
            type,
            intensity,
          });
        }
      }
    });

    return interactions;
  }

  private findSharedSentences(
    char1: TextElement,
    char2: TextElement,
    processedText: ProcessedText
  ): Array<{ text: string; start: number }> {
    const sharedSentences: Array<{ text: string; start: number }> = [];

    // Get all sentences containing either character
    const sentences = [...new Set([char1.context, char2.context])];

    sentences.forEach(sentence => {
      if (
        sentence.toLowerCase().includes(char1.text.toLowerCase()) &&
        sentence.toLowerCase().includes(char2.text.toLowerCase())
      ) {
        sharedSentences.push({
          text: sentence,
          start: Math.min(char1.start, char2.start),
        });
      }
    });

    return sharedSentences;
  }

  private calculateInteractionIntensity(context: string, type: string): number {
    // Base intensity by type
    const baseIntensity =
      {
        conflict: 0.8,
        support: 0.6,
        influence: 0.5,
        emotional: 0.7,
        betrayal: 0.9,
        alliance: 0.7,
        rivalry: 0.75,
        family: 0.8,
        romantic: 0.85,
        power: 0.8,
      }[type] || 0.5;

    // Intensity modifiers
    const intensityModifiers = {
      high: /(?:very|extremely|intensely|deeply|strongly|absolutely|completely|totally)/i,
      medium: /(?:quite|rather|fairly|somewhat|moderately|relatively|partially)/i,
      low: /(?:slightly|barely|hardly|mildly|faintly|weakly|minimally)/i,
    };

    // Additional context modifiers
    const contextModifiers = {
      high: /(?:life|death|destiny|fate|forever|never|always|ultimate)/i,
      medium: /(?:important|significant|meaningful|substantial|considerable)/i,
      low: /(?:temporary|brief|passing|momentary|fleeting)/i,
    };

    let intensityMultiplier = 1.0;

    // Check word modifiers
    if (intensityModifiers.high.test(context)) intensityMultiplier *= 1.5;
    else if (intensityModifiers.medium.test(context)) intensityMultiplier *= 1.0;
    else if (intensityModifiers.low.test(context)) intensityMultiplier *= 0.5;

    // Check context modifiers
    if (contextModifiers.high.test(context)) intensityMultiplier *= 1.3;
    else if (contextModifiers.medium.test(context)) intensityMultiplier *= 1.1;
    else if (contextModifiers.low.test(context)) intensityMultiplier *= 0.8;

    return Math.min(baseIntensity * intensityMultiplier, 1.0);
  }

  private calculateRelationshipMetrics(
    interactions: Array<{
      context: string;
      position: number;
      type: string;
      intensity: number;
    }>
  ): RelationshipMetrics {
    // Calculate intensity (average of interaction intensities)
    const intensity =
      interactions.reduce((sum, interaction) => sum + interaction.intensity, 0) /
      interactions.length;

    // Calculate duration (span of interactions)
    const positions = interactions.map(i => i.position);
    const duration = Math.max(...positions) - Math.min(...positions);

    // Calculate impact (combination of intensity and interaction frequency)
    const impact = (intensity * Math.log(interactions.length + 1)) / 2;

    return {
      intensity,
      duration,
      impact,
    };
  }

  private determineRelationshipType(
    interactions: Array<{
      type: string;
      intensity: number;
    }>
  ): { type: string; strength: number } {
    // Count interaction types
    const typeCounts = new Map<string, number>();
    const typeIntensities = new Map<string, number>();

    interactions.forEach(interaction => {
      typeCounts.set(interaction.type, (typeCounts.get(interaction.type) || 0) + 1);
      typeIntensities.set(
        interaction.type,
        (typeIntensities.get(interaction.type) || 0) + interaction.intensity
      );
    });

    // Find dominant interaction type
    let dominantType = '';
    let maxCount = 0;

    for (const [type, count] of typeCounts) {
      if (count > maxCount) {
        maxCount = count;
        dominantType = type;
      }
    }

    // Calculate overall strength
    const strength = (typeIntensities.get(dominantType) || 0) / (typeCounts.get(dominantType) || 1);

    return {
      type: dominantType,
      strength,
    };
  }

  private analyzeThroughlines(
    processedText: ProcessedText,
    relationships: Relationship[]
  ): RelationshipAnalysis['throughlines'] {
    // Helper function to create throughline analysis
    const createThroughline = (domain: string, throughlineType: string): ThroughlineAnalysis => {
      // Get relevant relationships
      const relevantRelationships = relationships.filter(
        r =>
          this.isRelationshipRelevantToDomain(r, domain, processedText) ||
          this.isRelationshipRelevantToThroughline(r, throughlineType, processedText)
      );

      // Analyze domain-specific concerns and issues
      const { concern, issue, problem } = this.analyzeDomainSpecifics(
        domain,
        throughlineType,
        processedText,
        relevantRelationships
      );

      return {
        domain,
        concern,
        issue,
        problem,
        relationships: relevantRelationships,
      };
    };

    return {
      overall_story: createThroughline('Universe', 'overall_story'),
      main_character: createThroughline('Physics', 'main_character'),
      impact_character: createThroughline('Psychology', 'impact_character'),
      relationship_story: createThroughline('Mind', 'relationship_story'),
    };
  }

  private isRelationshipRelevantToDomain(
    relationship: Relationship,
    domain: string,
    processedText: ProcessedText
  ): boolean {
    // Check domain-specific patterns
    const domainPatterns = this.domainPatterns.get(domain) || [];
    const hasMatchingPattern = relationship.interactions.some(interaction =>
      domainPatterns.some(pattern => pattern.test(interaction.context))
    );

    // Check domain elements from schema
    const domainElements = dramaticaSchema['classes'].get(domain)?.elements || [];
    const domainTerms = new Set(domainElements.map(e => e.name.toLowerCase()));
    const hasMatchingTerm = relationship.interactions.some(interaction =>
      Array.from(domainTerms).some(term => interaction.context.toLowerCase().includes(term))
    );

    return hasMatchingPattern || hasMatchingTerm;
  }

  private isRelationshipRelevantToThroughline(
    relationship: Relationship,
    throughlineType: string,
    processedText: ProcessedText
  ): boolean {
    const patterns = this.throughlinePatterns.get(throughlineType) || [];
    return relationship.interactions.some(interaction =>
      patterns.some(pattern => pattern.test(interaction.context))
    );
  }

  private analyzeDomainSpecifics(
    domain: string,
    throughlineType: string,
    processedText: ProcessedText,
    relationships: Relationship[]
  ): { concern: string; issue: string; problem: string } {
    // Get domain elements and patterns
    const domainElements = dramaticaSchema['classes'].get(domain)?.elements || [];
    const domainPatterns = this.domainPatterns.get(domain) || [];
    const throughlinePatterns = this.throughlinePatterns.get(throughlineType) || [];

    // Analyze all relevant text elements
    const relevantElements = [
      ...processedText.elements.storymind,
      ...processedText.elements.plotDynamics,
      ...processedText.elements.themes,
    ];

    // Find the most significant elements for each aspect
    const findMostSignificant = (elements: typeof relevantElements, patterns: RegExp[]): string => {
      const matches = elements
        .filter(
          element =>
            patterns.some(pattern => pattern.test(element.context)) ||
            domainElements.some(e => element.context.toLowerCase().includes(e.name.toLowerCase()))
        )
        .sort((a, b) => b.confidence - a.confidence);

      return matches.length > 0 ? matches[0].text : '';
    };

    // Analyze relationships for additional context
    const relationshipContexts = relationships.flatMap(r => r.interactions.map(i => i.context));

    // Determine concern (overall focus)
    const concern = findMostSignificant(
      relevantElements.filter(e => e.type === 'STORYMIND'),
      domainPatterns
    );

    // Determine issue (specific conflict)
    const issue = findMostSignificant(
      relevantElements.filter(e => e.type === 'PLOTDYNAMIC'),
      throughlinePatterns
    );

    // Determine problem (root cause)
    const problem = findMostSignificant(
      relevantElements.filter(e => relationshipContexts.some(context => context.includes(e.text))),
      [...domainPatterns, ...throughlinePatterns]
    );

    return {
      concern: concern || 'Unknown',
      issue: issue || 'Unknown',
      problem: problem || 'Unknown',
    };
  }

  private calculateMetrics(relationships: Relationship[]): RelationshipAnalysis['metrics'] {
    // Calculate overall connectivity (average relationship strength)
    const overall_connectivity =
      relationships.reduce((sum, r) => sum + r.strength, 0) / relationships.length;

    // Calculate relationship density (relationships per character)
    const uniqueCharacters = new Set(relationships.flatMap(r => [r.source, r.target])).size;
    const relationship_density = relationships.length / (uniqueCharacters * (uniqueCharacters - 1));

    // Calculate character interdependence (average impact across relationships)
    const character_interdependence =
      relationships.reduce((sum, r) => sum + r.metrics.impact, 0) / relationships.length;

    return {
      overall_connectivity,
      relationship_density,
      character_interdependence,
    };
  }
}

export const relationshipAnalyzer = new RelationshipAnalyzer();
export default RelationshipAnalyzer;
