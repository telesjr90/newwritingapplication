import { EventEmitter } from 'events';
import { dramaticaSchema } from '../schema/DramaticaSchema';

export interface DramaticaPattern {
  type: 'STORYMIND' | 'CHARACTER' | 'PLOTDYNAMIC' | 'THEME';
  terms: string[];
  weight: number;
}

export interface TextElement {
  text: string;
  start: number;
  end: number;
  type: string;
  context: string;
  confidence: number;
}

export interface TemporalMarker {
  stage: 'setup' | 'development' | 'crisis' | 'resolution';
  position: number;
  text: string;
  context: string;
}

export interface ProcessedText {
  elements: {
    storymind: TextElement[];
    characters: TextElement[];
    plotDynamics: TextElement[];
    themes: TextElement[];
  };
  temporalFlow: {
    stages: TemporalMarker[];
    progression: Array<{
      stage: string;
      elements: Record<string, number>;
    }>;
  };
  metrics: {
    coherence: number;
    tension: number;
    pacing: number;
  };
}

class DramaticaProcessor extends EventEmitter {
  private patterns: Record<string, DramaticaPattern[]> = {
    STORYMIND: [
      { type: 'STORYMIND', terms: ['mind', 'psychology', 'physics', 'universe'], weight: 1.0 },
      { type: 'STORYMIND', terms: ['thought', 'feeling', 'action', 'situation'], weight: 0.8 },
    ],
    CHARACTER: [
      {
        type: 'CHARACTER',
        terms: ['protagonist', 'antagonist', 'guardian', 'contagonist'],
        weight: 1.0,
      },
      { type: 'CHARACTER', terms: ['hero', 'villain', 'mentor', 'sidekick'], weight: 0.8 },
    ],
    PLOTDYNAMIC: [
      { type: 'PLOTDYNAMIC', terms: ['steadfast', 'change', 'start', 'stop'], weight: 1.0 },
      { type: 'PLOTDYNAMIC', terms: ['growth', 'decay', 'transformation', 'stasis'], weight: 0.8 },
    ],
    THEME: [
      { type: 'THEME', terms: ['faith', 'disbelief', 'pursuit', 'avoid'], weight: 1.0 },
      { type: 'THEME', terms: ['truth', 'falsehood', 'good', 'evil'], weight: 0.8 },
    ],
  };

  private temporalMarkers: Record<string, string[]> = {
    setup: ['beginning', 'initially', 'at first', 'once', 'start'],
    development: ['later', 'as time passed', 'gradually', 'then', 'next'],
    crisis: ['suddenly', 'at the climax', 'when', 'finally', 'ultimately'],
    resolution: ['in the end', 'eventually', 'at last', 'finally', 'conclusion'],
  };

  constructor() {
    super();
    this.initializePatterns();
  }

  private initializePatterns(): void {
    // Add patterns from Dramatica schema
    for (const [className, classData] of dramaticaSchema['classes']) {
      const terms = classData.elements.map(e => e.name.toLowerCase());
      this.patterns.STORYMIND.push({
        type: 'STORYMIND',
        terms,
        weight: 0.9,
      });

      // Add element descriptions as patterns
      classData.elements.forEach(element => {
        if (element.description) {
          const descriptionTerms = element.description.toLowerCase().split(/\s+/);
          this.patterns.STORYMIND.push({
            type: 'STORYMIND',
            terms: descriptionTerms,
            weight: 0.6,
          });
        }
      });
    }
  }

  processText(text: string): ProcessedText {
    const elements = this.extractElements(text);
    const temporalFlow = this.analyzeTemporalFlow(text);
    const metrics = this.calculateMetrics(text, elements, temporalFlow);

    return {
      elements,
      temporalFlow,
      metrics,
    };
  }

  private extractElements(text: string): ProcessedText['elements'] {
    const result: ProcessedText['elements'] = {
      storymind: [],
      characters: [],
      plotDynamics: [],
      themes: [],
    };

    // Convert text to lowercase for pattern matching
    const lowerText = text.toLowerCase();
    const sentences = this.splitIntoSentences(text);

    // Process each pattern type
    for (const [patternType, patterns] of Object.entries(this.patterns)) {
      const typeKey = patternType.toLowerCase() as keyof typeof result;

      patterns.forEach(pattern => {
        pattern.terms.forEach(term => {
          let startIndex = 0;
          while ((startIndex = lowerText.indexOf(term, startIndex)) !== -1) {
            // Find the containing sentence for context
            const containingSentence = sentences.find(
              s => startIndex >= s.start && startIndex < s.end
            );

            if (containingSentence) {
              result[typeKey].push({
                text: text.slice(startIndex, startIndex + term.length),
                start: startIndex,
                end: startIndex + term.length,
                type: pattern.type,
                context: containingSentence.text,
                confidence: pattern.weight,
              });
            }

            startIndex += term.length;
          }
        });
      });
    }

    return result;
  }

  private analyzeTemporalFlow(text: string): ProcessedText['temporalFlow'] {
    const stages: TemporalMarker[] = [];
    const sentences = this.splitIntoSentences(text);
    const lowerText = text.toLowerCase();

    // Find temporal markers
    sentences.forEach((sentence, index) => {
      for (const [stage, markers] of Object.entries(this.temporalMarkers)) {
        for (const marker of markers) {
          if (sentence.text.toLowerCase().includes(marker)) {
            stages.push({
              stage: stage as 'setup' | 'development' | 'crisis' | 'resolution',
              position: index / sentences.length,
              text: marker,
              context: sentence.text,
            });
            break;
          }
        }
      }
    });

    // Calculate element progression
    const progression = stages.map(stage => {
      const elementWeights: Record<string, number> = {};

      // Calculate element weights for each stage based on proximity to temporal markers
      for (const [className, classData] of dramaticaSchema['classes']) {
        classData.elements.forEach(element => {
          const elementName = element.name.toLowerCase();
          const occurrences = this.findOccurrences(lowerText, elementName);

          // Weight occurrences based on proximity to the stage marker
          const weight = occurrences.reduce((sum, pos) => {
            const distance = Math.abs(pos - stage.position);
            return sum + 1 / (1 + distance);
          }, 0);

          elementWeights[element.name] = weight;
        });
      }

      return {
        stage: stage.stage,
        elements: elementWeights,
      };
    });

    return {
      stages,
      progression,
    };
  }

  private calculateMetrics(
    text: string,
    elements: ProcessedText['elements'],
    temporalFlow: ProcessedText['temporalFlow']
  ): ProcessedText['metrics'] {
    // Calculate coherence based on element distribution and relationships
    const coherence = this.calculateCoherence(elements, temporalFlow);

    // Calculate tension based on conflict patterns and emotional markers
    const tension = this.calculateTension(elements, temporalFlow);

    // Calculate pacing based on temporal markers and scene transitions
    const pacing = this.calculatePacing(temporalFlow);

    return {
      coherence,
      tension,
      pacing,
    };
  }

  private calculateCoherence(
    elements: ProcessedText['elements'],
    temporalFlow: ProcessedText['temporalFlow']
  ): number {
    // Calculate how well elements connect and progress through the story
    const elementConnectivity = this.calculateElementConnectivity(elements);
    const progressionConsistency = this.calculateProgressionConsistency(temporalFlow);

    return (elementConnectivity + progressionConsistency) / 2;
  }

  private calculateTension(
    elements: ProcessedText['elements'],
    temporalFlow: ProcessedText['temporalFlow']
  ): number {
    // Calculate story tension based on conflict patterns and character dynamics
    const conflictIntensity = this.calculateConflictIntensity(elements);
    const emotionalIntensity = this.calculateEmotionalIntensity(elements);
    const progressionIntensity = this.calculateProgressionIntensity(temporalFlow);

    return (conflictIntensity + emotionalIntensity + progressionIntensity) / 3;
  }

  private calculatePacing(temporalFlow: ProcessedText['temporalFlow']): number {
    // Calculate story pacing based on temporal marker distribution
    const stageDistribution = this.calculateStageDistribution(temporalFlow.stages);
    const progressionBalance = this.calculateProgressionBalance(temporalFlow.progression);

    return (stageDistribution + progressionBalance) / 2;
  }

  // Helper methods
  private splitIntoSentences(text: string): Array<{ text: string; start: number; end: number }> {
    const sentenceRegex = /[^.!?]+[.!?]+/g;
    const sentences: Array<{ text: string; start: number; end: number }> = [];
    let match: RegExpExecArray | null;

    while ((match = sentenceRegex.exec(text)) !== null) {
      sentences.push({
        text: match[0].trim(),
        start: match.index,
        end: match.index + match[0].length,
      });
    }

    return sentences;
  }

  private findOccurrences(text: string, searchTerm: string): number[] {
    const positions: number[] = [];
    let index = 0;
    while ((index = text.indexOf(searchTerm, index)) !== -1) {
      positions.push(index / text.length); // Normalize position to 0-1 range
      index += searchTerm.length;
    }
    return positions;
  }

  private calculateElementConnectivity(elements: ProcessedText['elements']): number {
    // Calculate how well elements are connected based on their proximity and relationships
    let connectivity = 0;
    let totalConnections = 0;

    // Get all elements in a flat array with their types
    const allElements = Object.entries(elements).flatMap(([type, elems]) =>
      elems.map(elem => ({ ...elem, elementType: type }))
    );

    // Sort elements by position
    allElements.sort((a, b) => a.start - b.start);

    // Calculate connectivity based on element proximity and relationships
    for (let i = 0; i < allElements.length - 1; i++) {
      for (let j = i + 1; j < allElements.length; j++) {
        const elem1 = allElements[i];
        const elem2 = allElements[j];

        // Calculate positional proximity (0-1)
        const textLength = Math.max(...allElements.map(e => e.end));
        const distance = (elem2.start - elem1.end) / textLength;
        const proximity = Math.max(0, 1 - distance);

        // Calculate relationship strength based on element types
        let relationshipStrength = 0;

        // Strong relationships between certain element types
        if (
          (elem1.elementType === 'characters' && elem2.elementType === 'plotDynamics') ||
          (elem1.elementType === 'themes' && elem2.elementType === 'storymind')
        ) {
          relationshipStrength = 1.0;
        }
        // Moderate relationships
        else if (
          (elem1.elementType === 'characters' && elem2.elementType === 'themes') ||
          (elem1.elementType === 'plotDynamics' && elem2.elementType === 'storymind')
        ) {
          relationshipStrength = 0.7;
        }
        // Weak relationships
        else {
          relationshipStrength = 0.4;
        }

        // Combine proximity and relationship strength
        const connection = proximity * 0.6 + relationshipStrength * 0.4;
        connectivity += connection;
        totalConnections++;
      }
    }

    return totalConnections > 0 ? connectivity / totalConnections : 0;
  }

  private calculateProgressionConsistency(temporalFlow: ProcessedText['temporalFlow']): number {
    if (temporalFlow.stages.length < 2) {
      return 0;
    }

    const consistency = 0;
    const totalComparisons = 0;

    // Check stage sequence consistency
    const expectedStages = ['setup', 'development', 'crisis', 'resolution'];
    const actualStages = temporalFlow.stages.map(s => s.stage);

    // Calculate sequence alignment
    let sequenceScore = 0;
    let foundStages = 0;
    for (const expected of expectedStages) {
      const index = actualStages.indexOf(expected);
      if (index !== -1) {
        foundStages++;
        // Higher score for correct order
        sequenceScore +=
          1 -
          (index / actualStages.length - expectedStages.indexOf(expected) / expectedStages.length);
      }
    }
    const stageSequenceConsistency = foundStages > 0 ? sequenceScore / foundStages : 0;

    // Check element progression consistency
    const progressionConsistency = temporalFlow.progression.reduce((acc, curr, index, arr) => {
      if (index === 0) return acc;

      const prev = arr[index - 1];
      let elementConsistency = 0;
      let elementCount = 0;

      // Compare element weights between consecutive stages
      for (const [element, weight] of Object.entries(curr.elements)) {
        if (prev.elements[element] !== undefined) {
          // Calculate how smoothly the element transitions
          const change = Math.abs(weight - prev.elements[element]);
          elementConsistency += 1 - Math.min(change, 1);
          elementCount++;
        }
      }

      return acc + (elementCount > 0 ? elementConsistency / elementCount : 0);
    }, 0);

    const normalizedProgressionConsistency =
      temporalFlow.progression.length > 1
        ? progressionConsistency / (temporalFlow.progression.length - 1)
        : 0;

    // Combine both metrics with weights
    return stageSequenceConsistency * 0.4 + normalizedProgressionConsistency * 0.6;
  }

  private calculateConflictIntensity(elements: ProcessedText['elements']): number {
    // Define conflict-related terms and their weights
    const conflictTerms = {
      high: new Set(['battle', 'fight', 'conflict', 'confrontation', 'clash', 'struggle']),
      medium: new Set(['challenge', 'obstacle', 'problem', 'difficulty', 'tension']),
      low: new Set(['disagreement', 'difference', 'dispute', 'concern']),
    };

    let totalIntensity = 0;
    let conflictCount = 0;

    // Analyze character interactions
    const characterPairs = this.findCharacterPairs(elements.characters);
    characterPairs.forEach(pair => {
      let pairIntensity = 0;

      // Check for conflict terms in the context around character mentions
      const combinedContext = pair.context1 + ' ' + pair.context2;
      const words = combinedContext.toLowerCase().split(/\s+/);

      words.forEach(word => {
        if (conflictTerms.high.has(word)) pairIntensity += 1.0;
        else if (conflictTerms.medium.has(word)) pairIntensity += 0.6;
        else if (conflictTerms.low.has(word)) pairIntensity += 0.3;
      });

      if (pairIntensity > 0) {
        totalIntensity += Math.min(pairIntensity, 1);
        conflictCount++;
      }
    });

    // Analyze plot dynamics
    elements.plotDynamics.forEach(dynamic => {
      const words = dynamic.context.toLowerCase().split(/\s+/);
      let dynamicIntensity = 0;

      words.forEach(word => {
        if (conflictTerms.high.has(word)) dynamicIntensity += 1.0;
        else if (conflictTerms.medium.has(word)) dynamicIntensity += 0.6;
        else if (conflictTerms.low.has(word)) dynamicIntensity += 0.3;
      });

      if (dynamicIntensity > 0) {
        totalIntensity += Math.min(dynamicIntensity, 1);
        conflictCount++;
      }
    });

    return conflictCount > 0 ? totalIntensity / conflictCount : 0;
  }

  private calculateEmotionalIntensity(elements: ProcessedText['elements']): number {
    // Define emotional terms and their weights
    const emotionalTerms = {
      high: new Set(['love', 'hate', 'fury', 'despair', 'ecstasy', 'terror']),
      medium: new Set(['happy', 'sad', 'angry', 'afraid', 'excited', 'worried']),
      low: new Set(['like', 'dislike', 'concern', 'hope', 'doubt', 'wonder']),
    };

    let totalIntensity = 0;
    let emotionalMarkers = 0;

    // Function to analyze emotional content in text
    const analyzeEmotionalContent = (text: string): number => {
      const words = text.toLowerCase().split(/\s+/);
      let intensity = 0;

      words.forEach(word => {
        if (emotionalTerms.high.has(word)) intensity += 1.0;
        else if (emotionalTerms.medium.has(word)) intensity += 0.6;
        else if (emotionalTerms.low.has(word)) intensity += 0.3;
      });

      return Math.min(intensity, 1);
    };

    // Analyze character contexts
    elements.characters.forEach(character => {
      const intensity = analyzeEmotionalContent(character.context);
      if (intensity > 0) {
        totalIntensity += intensity;
        emotionalMarkers++;
      }
    });

    // Analyze theme contexts
    elements.themes.forEach(theme => {
      const intensity = analyzeEmotionalContent(theme.context);
      if (intensity > 0) {
        totalIntensity += intensity;
        emotionalMarkers++;
      }
    });

    return emotionalMarkers > 0 ? totalIntensity / emotionalMarkers : 0;
  }

  private calculateProgressionIntensity(temporalFlow: ProcessedText['temporalFlow']): number {
    if (temporalFlow.stages.length < 2) {
      return 0;
    }

    let totalIntensity = 0;
    let measurementPoints = 0;

    // Calculate rate of change between stages
    for (let i = 1; i < temporalFlow.progression.length; i++) {
      const current = temporalFlow.progression[i];
      const previous = temporalFlow.progression[i - 1];

      // Calculate average change in element weights
      let stageChange = 0;
      let elementCount = 0;

      for (const [element, weight] of Object.entries(current.elements)) {
        if (previous.elements[element] !== undefined) {
          const change = Math.abs(weight - previous.elements[element]);
          stageChange += change;
          elementCount++;
        }
      }

      if (elementCount > 0) {
        const averageChange = stageChange / elementCount;
        totalIntensity += averageChange;
        measurementPoints++;
      }
    }

    // Calculate stage distribution intensity
    const stagePositions = temporalFlow.stages.map(s => s.position);
    let distributionIntensity = 0;

    if (stagePositions.length >= 2) {
      for (let i = 1; i < stagePositions.length; i++) {
        const gap = stagePositions[i] - stagePositions[i - 1];
        // Reward evenly spaced stages with some variation
        distributionIntensity += 1 - Math.abs(gap - 1 / (stagePositions.length - 1));
      }
      distributionIntensity /= stagePositions.length - 1;
    }

    // Combine progression and distribution intensity
    const progressionIntensity = measurementPoints > 0 ? totalIntensity / measurementPoints : 0;
    return progressionIntensity * 0.7 + distributionIntensity * 0.3;
  }

  private calculateStageDistribution(stages: TemporalMarker[]): number {
    if (stages.length < 2) {
      return 0;
    }

    // Calculate ideal stage positions
    const idealPositions = {
      setup: 0.0,
      development: 0.33,
      crisis: 0.66,
      resolution: 1.0,
    };

    // Calculate how well stages align with ideal positions
    let totalDeviation = 0;
    let stageCount = 0;

    stages.forEach(stage => {
      const idealPosition = idealPositions[stage.stage];
      const deviation = Math.abs(stage.position - idealPosition);
      totalDeviation += 1 - Math.min(deviation * 2, 1); // Normalize deviation to 0-1
      stageCount++;
    });

    // Calculate coverage of all stage types
    const stageTypes = new Set(stages.map(s => s.stage));
    const coverageScore = stageTypes.size / Object.keys(idealPositions).length;

    // Combine position accuracy and coverage
    return stageCount > 0 ? (totalDeviation / stageCount) * 0.7 + coverageScore * 0.3 : 0;
  }

  private calculateProgressionBalance(
    progression: Array<{ stage: string; elements: Record<string, number> }>
  ): number {
    if (progression.length < 2) {
      return 0;
    }

    let totalBalance = 0;
    let measurementPoints = 0;

    // Calculate element balance within each stage
    progression.forEach(stage => {
      const weights = Object.values(stage.elements);
      if (weights.length > 0) {
        const average = weights.reduce((a, b) => a + b, 0) / weights.length;
        const variance =
          weights.reduce((acc, weight) => acc + Math.pow(weight - average, 2), 0) / weights.length;
        const balance = 1 - Math.min(Math.sqrt(variance), 1);
        totalBalance += balance;
        measurementPoints++;
      }
    });

    // Calculate progression smoothness
    let progressionSmoothness = 0;
    let smoothnessPoints = 0;

    for (let i = 1; i < progression.length; i++) {
      const current = progression[i];
      const previous = progression[i - 1];

      let stageTransition = 0;
      let elementCount = 0;

      for (const [element, weight] of Object.entries(current.elements)) {
        if (previous.elements[element] !== undefined) {
          const change = Math.abs(weight - previous.elements[element]);
          stageTransition += 1 - Math.min(change, 1);
          elementCount++;
        }
      }

      if (elementCount > 0) {
        progressionSmoothness += stageTransition / elementCount;
        smoothnessPoints++;
      }
    }

    const balanceScore = measurementPoints > 0 ? totalBalance / measurementPoints : 0;
    const smoothnessScore = smoothnessPoints > 0 ? progressionSmoothness / smoothnessPoints : 0;

    // Combine balance and smoothness scores
    return balanceScore * 0.6 + smoothnessScore * 0.4;
  }

  // Helper method for conflict intensity calculation
  private findCharacterPairs(characters: TextElement[]): Array<{
    char1: TextElement;
    char2: TextElement;
    context1: string;
    context2: string;
  }> {
    const pairs: Array<{
      char1: TextElement;
      char2: TextElement;
      context1: string;
      context2: string;
    }> = [];

    for (let i = 0; i < characters.length - 1; i++) {
      for (let j = i + 1; j < characters.length; j++) {
        pairs.push({
          char1: characters[i],
          char2: characters[j],
          context1: characters[i].context,
          context2: characters[j].context,
        });
      }
    }

    return pairs;
  }
}

export const dramaticaProcessor = new DramaticaProcessor();
export default DramaticaProcessor;
