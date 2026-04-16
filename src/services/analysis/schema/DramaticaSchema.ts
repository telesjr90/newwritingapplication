import { EventEmitter } from 'events';

export enum ComplexityLevel {
  BASIC = 1,
  INTERMEDIATE = 2,
  ADVANCED = 3,
}

export interface CharacterMention {
  id: string;
  position: number;
  context: string;
  confidence: number;
}

export interface DramaticaElement {
  name: string;
  description?: string;
  relationships: string[];
  examples: string[];
  complexityLevel: ComplexityLevel;
}

export interface DramaticaClass {
  name: string;
  elements: DramaticaElement[];
  complexityLevels: number;
  description?: string;
}

export interface QuadElement {
  id: string;
  name: string;
  description: string;
  weight: number;
}

export interface QuadRelationship {
  elements: [string, string];
  type: 'dynamic' | 'companion' | 'progression';
  strength: number;
}

export interface Quad {
  id: string;
  name: string;
  elements: QuadElement[];
  relationships: QuadRelationship[];
  temporalAspects?: {
    sequence: string[];
    weights: number[];
  };
}

export interface Throughline {
  domain: 'Universe' | 'Physics' | 'Psychology' | 'Mind';
  concern: string;
  issue: string;
  problem: string;
  symptom?: string;
  response?: string;
  solution?: string;
  outcome?: 'Success' | 'Failure';
  progressionTracking?: {
    storyPoints: string[];
    elementWeights: Record<string, number[]>;
  };
}

export interface CharacterArc {
  initialState: Record<string, number>;
  progression: Array<{
    point: string;
    weights: Record<string, number>;
    context?: string;
  }>;
  resolution: Record<string, number>;
}

export interface ValidationRule {
  id: string;
  description: string;
  validate: (data: any) => ValidationResult;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

class DramaticaSchema extends EventEmitter {
  private classes: Map<string, DramaticaClass> = new Map();
  private quads: Map<string, Quad> = new Map();
  private validationRules: ValidationRule[] = [];

  constructor() {
    super();
    this.initializeClasses();
    this.initializeQuads();
    this.initializeValidationRules();
  }

  private initializeClasses(): void {
    // Psychology quad
    const psychologyElements: DramaticaElement[] = [
      {
        name: 'Logic',
        description: 'Rational thought processes',
        relationships: ['Feeling', 'Conscious', 'Subconscious'],
        examples: [],
        complexityLevel: ComplexityLevel.BASIC,
      },
      {
        name: 'Feeling',
        description: 'Emotional responses',
        relationships: ['Logic', 'Conscious', 'Subconscious'],
        examples: [],
        complexityLevel: ComplexityLevel.BASIC,
      },
      {
        name: 'Conscious',
        description: 'Aware thought',
        relationships: ['Logic', 'Feeling', 'Subconscious'],
        examples: [],
        complexityLevel: ComplexityLevel.BASIC,
      },
      {
        name: 'Subconscious',
        description: 'Hidden impulses',
        relationships: ['Logic', 'Feeling', 'Conscious'],
        examples: [],
        complexityLevel: ComplexityLevel.BASIC,
      },
    ];

    // Physics quad
    const physicsElements: DramaticaElement[] = [
      {
        name: 'Action',
        description: 'Physical activity',
        relationships: ['Decision', 'Inertia', 'Energy'],
        examples: [],
        complexityLevel: ComplexityLevel.BASIC,
      },
      {
        name: 'Decision',
        description: 'Choice points',
        relationships: ['Action', 'Inertia', 'Energy'],
        examples: [],
        complexityLevel: ComplexityLevel.BASIC,
      },
      {
        name: 'Inertia',
        description: 'Resistance to change',
        relationships: ['Action', 'Decision', 'Energy'],
        examples: [],
        complexityLevel: ComplexityLevel.BASIC,
      },
      {
        name: 'Energy',
        description: 'Drive for change',
        relationships: ['Action', 'Decision', 'Inertia'],
        examples: [],
        complexityLevel: ComplexityLevel.BASIC,
      },
    ];

    // Universe quad
    const universeElements: DramaticaElement[] = [
      {
        name: 'Space',
        description: 'Physical environment',
        relationships: ['Time', 'Static', 'Dynamic'],
        examples: [],
        complexityLevel: ComplexityLevel.BASIC,
      },
      {
        name: 'Time',
        description: 'Temporal progression',
        relationships: ['Space', 'Static', 'Dynamic'],
        examples: [],
        complexityLevel: ComplexityLevel.BASIC,
      },
      {
        name: 'Static',
        description: 'Fixed situations',
        relationships: ['Space', 'Time', 'Dynamic'],
        examples: [],
        complexityLevel: ComplexityLevel.BASIC,
      },
      {
        name: 'Dynamic',
        description: 'Changing situations',
        relationships: ['Space', 'Time', 'Static'],
        examples: [],
        complexityLevel: ComplexityLevel.BASIC,
      },
    ];

    // Mind quad
    const mindElements: DramaticaElement[] = [
      {
        name: 'Knowledge',
        description: 'Understanding',
        relationships: ['Thought', 'Memory', 'Projection'],
        examples: [],
        complexityLevel: ComplexityLevel.BASIC,
      },
      {
        name: 'Thought',
        description: 'Processing',
        relationships: ['Knowledge', 'Memory', 'Projection'],
        examples: [],
        complexityLevel: ComplexityLevel.BASIC,
      },
      {
        name: 'Memory',
        description: 'Retention',
        relationships: ['Knowledge', 'Thought', 'Projection'],
        examples: [],
        complexityLevel: ComplexityLevel.BASIC,
      },
      {
        name: 'Projection',
        description: 'Anticipation',
        relationships: ['Knowledge', 'Thought', 'Memory'],
        examples: [],
        complexityLevel: ComplexityLevel.BASIC,
      },
    ];

    // Initialize classes
    this.classes.set('Psychology', {
      name: 'Psychology',
      elements: psychologyElements,
      complexityLevels: 3,
      description: 'Mental processes and states',
    });

    this.classes.set('Physics', {
      name: 'Physics',
      elements: physicsElements,
      complexityLevels: 2,
      description: 'Physical manifestations and activities',
    });

    this.classes.set('Universe', {
      name: 'Universe',
      elements: universeElements,
      complexityLevels: 2,
      description: 'External environment and context',
    });

    this.classes.set('Mind', {
      name: 'Mind',
      elements: mindElements,
      complexityLevels: 3,
      description: 'Mental landscape and processes',
    });
  }

  private initializeQuads(): void {
    // Universe Quad
    this.quads.set('universe', {
      id: 'universe',
      name: 'Universe Quad',
      elements: [
        { id: 'past', name: 'Past', description: 'What has been', weight: 0.25 },
        { id: 'progress', name: 'Progress', description: 'Moving forward', weight: 0.25 },
        { id: 'present', name: 'Present', description: 'What is now', weight: 0.25 },
        { id: 'future', name: 'Future', description: 'What will be', weight: 0.25 },
      ],
      relationships: [
        { elements: ['past', 'future'], type: 'dynamic', strength: 1.0 },
        { elements: ['progress', 'present'], type: 'dynamic', strength: 1.0 },
        { elements: ['past', 'progress'], type: 'companion', strength: 0.8 },
        { elements: ['present', 'future'], type: 'companion', strength: 0.8 },
        { elements: ['past', 'present'], type: 'progression', strength: 0.6 },
        { elements: ['progress', 'future'], type: 'progression', strength: 0.6 },
      ],
      temporalAspects: {
        sequence: ['past', 'progress', 'present', 'future'],
        weights: [0.25, 0.25, 0.25, 0.25],
      },
    });

    // Physics Quad
    this.quads.set('physics', {
      id: 'physics',
      name: 'Physics Quad',
      elements: [
        {
          id: 'understanding',
          name: 'Understanding',
          description: 'Comprehension of physical reality',
          weight: 0.25,
        },
        { id: 'doing', name: 'Doing', description: 'Physical action', weight: 0.25 },
        {
          id: 'learning',
          name: 'Learning',
          description: 'Acquiring knowledge through experience',
          weight: 0.25,
        },
        {
          id: 'obtaining',
          name: 'Obtaining',
          description: 'Acquiring physical things',
          weight: 0.25,
        },
      ],
      relationships: [
        { elements: ['understanding', 'obtaining'], type: 'dynamic', strength: 1.0 },
        { elements: ['doing', 'learning'], type: 'dynamic', strength: 1.0 },
        { elements: ['understanding', 'doing'], type: 'companion', strength: 0.8 },
        { elements: ['learning', 'obtaining'], type: 'companion', strength: 0.8 },
      ],
    });

    // Psychology Quad
    this.quads.set('psychology', {
      id: 'psychology',
      name: 'Psychology Quad',
      elements: [
        { id: 'free', name: 'Free', description: 'Unconstrained thought', weight: 0.25 },
        { id: 'bound', name: 'Bound', description: 'Limited by mental constraints', weight: 0.25 },
        { id: 'control', name: 'Control', description: 'Mental discipline', weight: 0.25 },
        { id: 'uncontrolled', name: 'Uncontrolled', description: 'Mental chaos', weight: 0.25 },
      ],
      relationships: [
        { elements: ['free', 'bound'], type: 'dynamic', strength: 1.0 },
        { elements: ['control', 'uncontrolled'], type: 'dynamic', strength: 1.0 },
        { elements: ['free', 'control'], type: 'companion', strength: 0.8 },
        { elements: ['bound', 'uncontrolled'], type: 'companion', strength: 0.8 },
      ],
    });

    // Mind Quad
    this.quads.set('mind', {
      id: 'mind',
      name: 'Mind Quad',
      elements: [
        { id: 'memory', name: 'Memory', description: 'Stored knowledge', weight: 0.25 },
        { id: 'contemplation', name: 'Contemplation', description: 'Active thought', weight: 0.25 },
        { id: 'knowledge', name: 'Knowledge', description: 'Understanding', weight: 0.25 },
        { id: 'thought', name: 'Thought', description: 'Processing information', weight: 0.25 },
      ],
      relationships: [
        { elements: ['memory', 'thought'], type: 'dynamic', strength: 1.0 },
        { elements: ['contemplation', 'knowledge'], type: 'dynamic', strength: 1.0 },
        { elements: ['memory', 'contemplation'], type: 'companion', strength: 0.8 },
        { elements: ['knowledge', 'thought'], type: 'companion', strength: 0.8 },
      ],
    });
  }

  private initializeValidationRules(): void {
    this.validationRules = [
      {
        id: 'quad-completeness',
        description: 'Each quad must have exactly four elements',
        validate: (quad: Quad): ValidationResult => {
          const isValid = quad.elements.length === 4;
          return {
            isValid,
            errors: isValid ? [] : ['Quad must have exactly four elements'],
            warnings: [],
          };
        },
      },
      {
        id: 'relationship-validity',
        description: 'All relationships must reference valid elements',
        validate: (quad: Quad): ValidationResult => {
          const elementIds = new Set(quad.elements.map(e => e.id));
          const errors: string[] = [];

          quad.relationships.forEach(rel => {
            if (!elementIds.has(rel.elements[0]) || !elementIds.has(rel.elements[1])) {
              errors.push(`Invalid relationship: ${rel.elements[0]} -> ${rel.elements[1]}`);
            }
          });

          return {
            isValid: errors.length === 0,
            errors,
            warnings: [],
          };
        },
      },
      {
        id: 'weight-distribution',
        description: 'Element weights must sum to 1.0',
        validate: (quad: Quad): ValidationResult => {
          const sum = quad.elements.reduce((acc, el) => acc + el.weight, 0);
          const isValid = Math.abs(sum - 1.0) < 0.001;

          return {
            isValid,
            errors: isValid ? [] : [`Element weights sum to ${sum}, expected 1.0`],
            warnings: [],
          };
        },
      },
    ];
  }

  // Public methods
  getQuad(id: string): Quad | undefined {
    return this.quads.get(id);
  }

  getAllQuads(): Quad[] {
    return Array.from(this.quads.values());
  }

  validateQuad(quad: Quad): ValidationResult {
    const results = this.validationRules.map(rule => rule.validate(quad));

    return {
      isValid: results.every(r => r.isValid),
      errors: results.flatMap(r => r.errors),
      warnings: results.flatMap(r => r.warnings),
    };
  }

  validateThroughline(throughline: Throughline): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!this.quads.has(throughline.domain.toLowerCase())) {
      errors.push(`Invalid domain: ${throughline.domain}`);
    }

    if (!throughline.concern) {
      errors.push('Concern is required');
    }

    if (!throughline.issue) {
      errors.push('Issue is required');
    }

    if (!throughline.problem) {
      errors.push('Problem is required');
    }

    if (throughline.progressionTracking) {
      if (throughline.progressionTracking.storyPoints.length === 0) {
        warnings.push('Progression tracking has no story points');
      }

      Object.values(throughline.progressionTracking.elementWeights).forEach(weights => {
        if (weights.length !== throughline.progressionTracking!.storyPoints.length) {
          errors.push('Element weights must match story points length');
        }
      });
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }

  validateCharacterArc(arc: CharacterArc): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Check initial state
    if (Object.keys(arc.initialState).length === 0) {
      errors.push('Initial state must have at least one element');
    }

    // Check progression
    if (arc.progression.length === 0) {
      warnings.push('Character arc has no progression points');
    }

    // Check resolution
    if (Object.keys(arc.resolution).length === 0) {
      errors.push('Resolution state must have at least one element');
    }

    // Check consistency
    const elements = new Set([
      ...Object.keys(arc.initialState),
      ...arc.progression.flatMap(p => Object.keys(p.weights)),
      ...Object.keys(arc.resolution),
    ]);

    elements.forEach(element => {
      if (!arc.initialState[element]) {
        warnings.push(`Element ${element} missing from initial state`);
      }
      if (!arc.resolution[element]) {
        warnings.push(`Element ${element} missing from resolution state`);
      }
    });

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }

  validateQuad(elements: string[]): boolean {
    if (elements.length !== 4) {
      return false;
    }

    // Find which class these elements belong to
    let elementClass: DramaticaClass | undefined;
    for (const [_, classData] of this.classes) {
      if (elements.every(elem => classData.elements.some(e => e.name === elem))) {
        elementClass = classData;
        break;
      }
    }

    if (!elementClass) {
      return false;
    }

    // Get the ordered elements from the class
    const classElements = elementClass.elements.map(e => e.name);

    // Check if the provided elements match the class elements (order doesn't matter)
    if (!elements.every(e => classElements.includes(e))) {
      return false;
    }

    // Verify relationships
    for (const element of elements) {
      // Get the element object
      const elementObj = elementClass.elements.find(e => e.name === element);
      if (!elementObj) continue;

      // Each element should have relationships with all other elements in the quad
      const otherElements = elements.filter(e => e !== element);
      if (!otherElements.every(other => elementObj.relationships.includes(other))) {
        return false;
      }
    }

    return true;
  }

  getElementClass(elementName: string): string | undefined {
    for (const [className, classData] of this.classes) {
      if (classData.elements.some(e => e.name === elementName)) {
        return className;
      }
    }
    return undefined;
  }

  getElement(elementName: string): DramaticaElement | undefined {
    for (const classData of this.classes.values()) {
      const element = classData.elements.find(e => e.name === elementName);
      if (element) {
        return element;
      }
    }
    return undefined;
  }

  toJSON(): Record<string, unknown> {
    return {
      classes: Object.fromEntries(
        Array.from(this.classes.entries()).map(([name, classData]) => [
          name,
          {
            elements: classData.elements,
            complexityLevels: classData.complexityLevels,
            description: classData.description,
          },
        ])
      ),
    };
  }

  static fromJSON(data: Record<string, any>): DramaticaSchema {
    const schema = new DramaticaSchema();
    schema.classes.clear();

    for (const [name, classData] of Object.entries(data.classes)) {
      schema.classes.set(name, {
        name,
        elements: classData.elements.map((e: any) => ({
          name: e.name,
          description: e.description,
          relationships: e.relationships || [],
          examples: e.examples || [],
          complexityLevel: e.complexityLevel || ComplexityLevel.BASIC,
        })),
        complexityLevels: classData.complexityLevels,
        description: classData.description,
      });
    }

    return schema;
  }
}

export const dramaticaSchema = new DramaticaSchema();
export default DramaticaSchema;
