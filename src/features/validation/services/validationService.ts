import { DramaticaStoryFile } from '../../../integrations/dramatica/types/dramatica.types';
import { createLogger } from '../../../integrations/dramatica/utils/logger';
import { DramaticaValidator } from '../../../integrations/dramatica/utils/validationUtil';

const logger = createLogger('ValidationService');

export interface ValidationResult {
  isValid: boolean;
  structuralIssues: ValidationIssue[];
  dramaticaIssues: ValidationIssue[];
  metrics: ValidationMetrics;
}

export interface ValidationIssue {
  type: 'error' | 'warning' | 'info';
  code: string;
  message: string;
  location: string;
  suggestion?: string;
  impact: 'high' | 'medium' | 'low';
}

export interface ValidationMetrics {
  throughlineCompleteness: number;
  characterDevelopment: number;
  thematicCoherence: number;
  plotProgression: number;
  overallScore: number;
}

export class ValidationService {
  private dramaticaValidator: DramaticaValidator;

  constructor() {
    this.dramaticaValidator = new DramaticaValidator();
  }

  async validateNarrativeStructure(
    content: string,
    dramaticaFile: DramaticaStoryFile
  ): Promise<ValidationResult> {
    logger.info('Starting narrative structure validation');

    try {
      // Validate basic Dramatica structure
      const dramaticaValidation = this.dramaticaValidator.validateStoryFile(dramaticaFile);

      // Validate structural elements
      const structuralIssues = await this.validateStructuralElements(content, dramaticaFile);

      // Validate Dramatica-specific elements
      const dramaticaIssues = this.processDramaticaValidation(dramaticaValidation);

      // Calculate validation metrics
      const metrics = this.calculateValidationMetrics(
        structuralIssues,
        dramaticaIssues,
        dramaticaFile
      );

      return {
        isValid: structuralIssues.every(issue => issue.type !== 'error') &&
                 dramaticaIssues.every(issue => issue.type !== 'error'),
        structuralIssues,
        dramaticaIssues,
        metrics
      };
    } catch (error) {
      logger.error(`Validation failed: ${error.message}`);
      throw error;
    }
  }

  private async validateStructuralElements(
    content: string,
    dramaticaFile: DramaticaStoryFile
  ): Promise<ValidationIssue[]> {
    const issues: ValidationIssue[] = [];

    // Validate throughlines
    this.validateThroughlines(dramaticaFile, issues);

    // Validate character arcs
    this.validateCharacterArcs(dramaticaFile, issues);

    // Validate thematic elements
    this.validateThematicElements(dramaticaFile, issues);

    // Validate plot progression
    await this.validatePlotProgression(content, dramaticaFile, issues);

    return issues;
  }

  private validateThroughlines(
    dramaticaFile: DramaticaStoryFile,
    issues: ValidationIssue[]
  ): void {
    const { throughlines } = dramaticaFile.storyform;

    // Check main character throughline
    if (!throughlines.mainCharacter) {
      issues.push({
        type: 'error',
        code: 'MISSING_MC_THROUGHLINE',
        message: 'Main character throughline is missing',
        location: 'storyform.throughlines.mainCharacter',
        impact: 'high',
        suggestion: 'Define the main character\'s personal journey and perspective'
      });
    }

    // Check impact character throughline
    if (!throughlines.impactCharacter) {
      issues.push({
        type: 'error',
        code: 'MISSING_IC_THROUGHLINE',
        message: 'Impact character throughline is missing',
        location: 'storyform.throughlines.impactCharacter',
        impact: 'high',
        suggestion: 'Define the impact character\'s influence on the story'
      });
    }

    // Validate throughline relationships
    if (throughlines.mainCharacter && throughlines.impactCharacter) {
      this.validateThroughlineRelationship(
        throughlines.mainCharacter,
        throughlines.impactCharacter,
        issues
      );
    }
  }

  private validateCharacterArcs(
    dramaticaFile: DramaticaStoryFile,
    issues: ValidationIssue[]
  ): void {
    dramaticaFile.characters.forEach(character => {
      // Check character archetype
      if (!character.archetype) {
        issues.push({
          type: 'warning',
          code: 'MISSING_ARCHETYPE',
          message: `Character "${character.name}" has no defined archetype`,
          location: `characters.${character.id}.archetype`,
          impact: 'medium',
          suggestion: 'Assign a Dramatica archetype to clarify the character\'s role'
        });
      }

      // Validate character elements
      if (!character.elements || Object.values(character.elements).every(v => !v)) {
        issues.push({
          type: 'warning',
          code: 'MISSING_CHARACTER_ELEMENTS',
          message: `Character "${character.name}" lacks defining elements`,
          location: `characters.${character.id}.elements`,
          impact: 'medium',
          suggestion: 'Define character elements to establish motivation and methodology'
        });
      }

      // Check relationships
      if (!character.relationships || character.relationships.length === 0) {
        issues.push({
          type: 'info',
          code: 'NO_RELATIONSHIPS',
          message: `Character "${character.name}" has no defined relationships`,
          location: `characters.${character.id}.relationships`,
          impact: 'low',
          suggestion: 'Consider defining relationships with other characters'
        });
      }
    });
  }

  private validateThematicElements(
    dramaticaFile: DramaticaStoryFile,
    issues: ValidationIssue[]
  ): void {
    // Validate problem and solution
    if (!dramaticaFile.storyform.problem) {
      issues.push({
        type: 'error',
        code: 'MISSING_PROBLEM',
        message: 'Story problem is not defined',
        location: 'storyform.problem',
        impact: 'high',
        suggestion: 'Define the core problem that drives the story conflict'
      });
    }

    if (!dramaticaFile.storyform.solution) {
      issues.push({
        type: 'error',
        code: 'MISSING_SOLUTION',
        message: 'Story solution is not defined',
        location: 'storyform.solution',
        impact: 'high',
        suggestion: 'Define how the story problem is ultimately resolved'
      });
    }

    // Validate thematic elements
    if (!dramaticaFile.themes || dramaticaFile.themes.length === 0) {
      issues.push({
        type: 'warning',
        code: 'NO_THEMES',
        message: 'No thematic elements defined',
        location: 'themes',
        impact: 'medium',
        suggestion: 'Define themes to enhance story depth and meaning'
      });
    }
  }

  private async validatePlotProgression(
    content: string,
    dramaticaFile: DramaticaStoryFile,
    issues: ValidationIssue[]
  ): Promise<void> {
    // Validate act structure
    if (!this.hasValidActStructure(content)) {
      issues.push({
        type: 'warning',
        code: 'WEAK_ACT_STRUCTURE',
        message: 'Act structure is not clearly defined',
        location: 'plot',
        impact: 'medium',
        suggestion: 'Strengthen act breaks and ensure proper story progression'
      });
    }

    // Check for catalyst and inhibitor
    if (!dramaticaFile.storyform.catalyst) {
      issues.push({
        type: 'info',
        code: 'MISSING_CATALYST',
        message: 'Story catalyst is not defined',
        location: 'storyform.catalyst',
        impact: 'low',
        suggestion: 'Define events that drive the story forward'
      });
    }

    if (!dramaticaFile.storyform.inhibitor) {
      issues.push({
        type: 'info',
        code: 'MISSING_INHIBITOR',
        message: 'Story inhibitor is not defined',
        location: 'storyform.inhibitor',
        impact: 'low',
        suggestion: 'Define elements that create obstacles and conflict'
      });
    }
  }

  private processDramaticaValidation(
    dramaticaValidation: any
  ): ValidationIssue[] {
    return dramaticaValidation.errors.map(error => ({
      type: 'error',
      code: error.code,
      message: error.message,
      location: error.location,
      suggestion: error.suggestion,
      impact: 'high'
    })).concat(
      dramaticaValidation.warnings.map(warning => ({
        type: 'warning',
        code: warning.code,
        message: warning.message,
        location: warning.location,
        suggestion: warning.suggestion,
        impact: 'medium'
      }))
    );
  }

  private calculateValidationMetrics(
    structuralIssues: ValidationIssue[],
    dramaticaIssues: ValidationIssue[],
    dramaticaFile: DramaticaStoryFile
  ): ValidationMetrics {
    const throughlineCompleteness = this.calculateThroughlineCompleteness(dramaticaFile);
    const characterDevelopment = this.calculateCharacterDevelopment(dramaticaFile);
    const thematicCoherence = this.calculateThematicCoherence(dramaticaFile);
    const plotProgression = this.calculatePlotProgression(dramaticaFile);

    const overallScore = (
      throughlineCompleteness * 0.3 +
      characterDevelopment * 0.3 +
      thematicCoherence * 0.2 +
      plotProgression * 0.2
    );

    return {
      throughlineCompleteness,
      characterDevelopment,
      thematicCoherence,
      plotProgression,
      overallScore
    };
  }

  private calculateThroughlineCompleteness(dramaticaFile: DramaticaStoryFile): number {
    const throughlines = dramaticaFile.storyform.throughlines;
    const definedThroughlines = Object.values(throughlines).filter(t => !!t).length;
    return definedThroughlines / 4;
  }

  private calculateCharacterDevelopment(dramaticaFile: DramaticaStoryFile): number {
    const characters = dramaticaFile.characters;
    if (characters.length === 0) return 0;

    return characters.reduce((sum, char) => {
      let score = 0;
      if (char.archetype) score += 0.3;
      if (char.elements && Object.values(char.elements).some(e => !!e)) score += 0.4;
      if (char.relationships && char.relationships.length > 0) score += 0.3;
      return sum + score;
    }, 0) / characters.length;
  }

  private calculateThematicCoherence(dramaticaFile: DramaticaStoryFile): number {
    let score = 0;

    if (dramaticaFile.storyform.problem) score += 0.3;
    if (dramaticaFile.storyform.solution) score += 0.3;
    if (dramaticaFile.themes && dramaticaFile.themes.length > 0) score += 0.4;

    return score;
  }

  private calculatePlotProgression(dramaticaFile: DramaticaStoryFile): number {
    let score = 0;

    if (dramaticaFile.storyform.catalyst) score += 0.3;
    if (dramaticaFile.storyform.inhibitor) score += 0.3;
    if (dramaticaFile.storyform.problemQuad && dramaticaFile.storyform.problemQuad.length === 4) {
      score += 0.4;
    }

    return score;
  }

  private hasValidActStructure(content: string): boolean {
    // Basic act structure validation
    // This could be enhanced with more sophisticated analysis
    const paragraphs = content.split(/\n\s*\n/);
    return paragraphs.length >= 3; // Minimum requirement for three acts
  }

  private validateThroughlineRelationship(
    mcThroughline: string,
    icThroughline: string,
    issues: ValidationIssue[]
  ): void {
    // Check for throughline conflict
    if (mcThroughline === icThroughline) {
      issues.push({
        type: 'error',
        code: 'THROUGHLINE_CONFLICT',
        message: 'Main and Impact character throughlines are identical',
        location: 'storyform.throughlines',
        impact: 'high',
        suggestion: 'Ensure throughlines represent different perspectives'
      });
    }
  }
}
