import { EventEmitter } from 'events';
import { dramaticaSchema } from '../schema/DramaticaSchema';

export interface ValidationResult {
  isValid: boolean;
  missingComponents: string[];
  invalidRelationships: string[];
  warnings: string[];
  details: {
    [key: string]: {
      valid: boolean;
      errors: string[];
      warnings: string[];
    };
  };
}

export interface ValidationRule {
  id: string;
  description: string;
  validate: (data: any) => { valid: boolean; errors: string[]; warnings: string[] };
}

export interface ConsistencyRule {
  id: string;
  description: string;
  check: (data: any) => { isConsistent: boolean; issues: string[] };
}

class ValidationService extends EventEmitter {
  private requiredComponents = {
    throughlines: ['Overall Story', 'Main Character', 'Impact Character', 'Relationship Story'],
    characterDynamics: ['Resolve', 'Growth', 'Approach', 'Mental Sex'],
    plotDynamics: ['Goal', 'Requirements', 'Consequences', 'Forewarnings'],
    themeDynamics: ['Range', 'Counterpoint', 'Thematic Conflict', 'Resolution'],
  };

  private validationRules: ValidationRule[] = [
    {
      id: 'quad-completeness',
      description: 'Each quad must have exactly four elements',
      validate: (quad: any) => {
        const valid = quad.elements?.length === 4;
        return {
          valid,
          errors: valid ? [] : ['Quad must have exactly four elements'],
          warnings: [],
        };
      },
    },
    {
      id: 'relationship-validity',
      description: 'All relationships must reference valid elements',
      validate: (data: any) => {
        const errors: string[] = [];
        const warnings: string[] = [];

        if (data.relationships) {
          const elementIds = new Set(data.elements?.map((e: any) => e.id));
          data.relationships.forEach((rel: any) => {
            if (!elementIds.has(rel.source) || !elementIds.has(rel.target)) {
              errors.push(`Invalid relationship: ${rel.source} -> ${rel.target}`);
            }
          });
        }

        return {
          valid: errors.length === 0,
          errors,
          warnings,
        };
      },
    },
    {
      id: 'throughline-completeness',
      description: 'Each throughline must have all required components',
      validate: (throughline: any) => {
        const errors: string[] = [];
        const warnings: string[] = [];
        const requiredFields = ['domain', 'concern', 'issue', 'problem'];

        requiredFields.forEach(field => {
          if (!throughline[field]) {
            errors.push(`Missing required field: ${field}`);
          }
        });

        if (!throughline.symptom) {
          warnings.push('Optional field missing: symptom');
        }

        return {
          valid: errors.length === 0,
          errors,
          warnings,
        };
      },
    },
  ];

  private consistencyRules: ConsistencyRule[] = [
    {
      id: 'character-arc',
      description: 'Character arcs must be complete and consistent',
      check: (character: any) => {
        const issues: string[] = [];

        if (!character.arc?.initialState) {
          issues.push('Missing initial character state');
        }
        if (!character.arc?.progression || character.arc.progression.length === 0) {
          issues.push('No character progression defined');
        }
        if (!character.arc?.resolution) {
          issues.push('Missing character resolution state');
        }

        return {
          isConsistent: issues.length === 0,
          issues,
        };
      },
    },
    {
      id: 'theme-progression',
      description: 'Theme development must be consistent throughout the story',
      check: (theme: any) => {
        const issues: string[] = [];

        if (!theme.progression || theme.progression.length === 0) {
          issues.push('No theme progression defined');
        }

        // Check for thematic consistency
        if (theme.progression) {
          let previousWeight = theme.progression[0]?.weight;
          theme.progression.forEach((point: any, index: number) => {
            if (index > 0) {
              const weightDiff = Math.abs(point.weight - previousWeight);
              if (weightDiff > 0.5) {
                issues.push(`Abrupt theme change at point ${index}`);
              }
              previousWeight = point.weight;
            }
          });
        }

        return {
          isConsistent: issues.length === 0,
          issues,
        };
      },
    },
    {
      id: 'plot-coherence',
      description: 'Plot points must form a coherent causal chain',
      check: (plot: any) => {
        const issues: string[] = [];

        if (!plot.points || plot.points.length === 0) {
          issues.push('No plot points defined');
          return { isConsistent: false, issues };
        }

        // Check causal relationships
        plot.points.forEach((point: any, index: number) => {
          if (index > 0) {
            const previousPoint = plot.points[index - 1];
            if (!point.causedBy || !point.causedBy.includes(previousPoint.id)) {
              issues.push(`Plot point ${point.id} lacks causal connection to previous events`);
            }
          }
        });

        return {
          isConsistent: issues.length === 0,
          issues,
        };
      },
    },
  ];

  validateStoryStructure(story: any): ValidationResult {
    const result: ValidationResult = {
      isValid: true,
      missingComponents: [],
      invalidRelationships: [],
      warnings: [],
      details: {},
    };

    // Validate required components
    this.validateRequiredComponents(story, result);

    // Validate quads
    this.validateQuads(story, result);

    // Validate throughlines
    this.validateThroughlines(story, result);

    // Validate character dynamics
    this.validateCharacterDynamics(story, result);

    // Check consistency
    this.checkConsistency(story, result);

    // Update overall validity
    result.isValid =
      result.missingComponents.length === 0 &&
      result.invalidRelationships.length === 0 &&
      Object.values(result.details).every(detail => detail.valid);

    return result;
  }

  private validateRequiredComponents(story: any, result: ValidationResult): void {
    Object.entries(this.requiredComponents).forEach(([category, components]) => {
      components.forEach(component => {
        if (!story[category]?.[component]) {
          result.missingComponents.push(`${category}.${component}`);
        }
      });
    });
  }

  private validateQuads(story: any, result: ValidationResult): void {
    if (story.quads) {
      Object.entries(story.quads).forEach(([quadName, quad]: [string, any]) => {
        result.details[`quad.${quadName}`] = this.validationRules
          .find(rule => rule.id === 'quad-completeness')
          ?.validate(quad) || { valid: false, errors: ['Validation rule not found'], warnings: [] };
      });
    }
  }

  private validateThroughlines(story: any, result: ValidationResult): void {
    if (story.throughlines) {
      Object.entries(story.throughlines).forEach(([name, throughline]: [string, any]) => {
        result.details[`throughline.${name}`] = this.validationRules
          .find(rule => rule.id === 'throughline-completeness')
          ?.validate(throughline) || {
          valid: false,
          errors: ['Validation rule not found'],
          warnings: [],
        };
      });
    }
  }

  private validateCharacterDynamics(story: any, result: ValidationResult): void {
    if (story.characters) {
      story.characters.forEach((character: any, index: number) => {
        const characterResult = this.validateCharacter(character);
        result.details[`character.${index}`] = characterResult;

        if (!characterResult.valid) {
          result.invalidRelationships.push(
            ...characterResult.errors.map(error => `Character ${character.name || index}: ${error}`)
          );
        }
      });
    }
  }

  private validateCharacter(character: any): {
    valid: boolean;
    errors: string[];
    warnings: string[];
  } {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Check basic character properties
    if (!character.name) {
      errors.push('Missing character name');
    }

    // Check character relationships
    if (character.relationships) {
      const relationshipResult = this.validationRules
        .find(rule => rule.id === 'relationship-validity')
        ?.validate(character);

      if (relationshipResult) {
        errors.push(...relationshipResult.errors);
        warnings.push(...relationshipResult.warnings);
      }
    }

    // Check character arc
    const arcConsistency = this.consistencyRules
      .find(rule => rule.id === 'character-arc')
      ?.check(character);

    if (arcConsistency && !arcConsistency.isConsistent) {
      warnings.push(...arcConsistency.issues);
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }

  private checkConsistency(story: any, result: ValidationResult): void {
    // Check theme consistency
    if (story.themes) {
      story.themes.forEach((theme: any, index: number) => {
        const themeConsistency = this.consistencyRules
          .find(rule => rule.id === 'theme-progression')
          ?.check(theme);

        if (themeConsistency && !themeConsistency.isConsistent) {
          result.warnings.push(
            ...themeConsistency.issues.map(issue => `Theme ${index + 1}: ${issue}`)
          );
        }
      });
    }

    // Check plot coherence
    if (story.plot) {
      const plotCoherence = this.consistencyRules
        .find(rule => rule.id === 'plot-coherence')
        ?.check(story.plot);

      if (plotCoherence && !plotCoherence.isConsistent) {
        result.warnings.push(...plotCoherence.issues);
      }
    }
  }

  addValidationRule(rule: ValidationRule): void {
    this.validationRules.push(rule);
  }

  addConsistencyRule(rule: ConsistencyRule): void {
    this.consistencyRules.push(rule);
  }

  validateQuad(elements: string[]): boolean {
    return dramaticaSchema.validateQuad(elements);
  }
}

export const validationService = new ValidationService();
export default ValidationService;
