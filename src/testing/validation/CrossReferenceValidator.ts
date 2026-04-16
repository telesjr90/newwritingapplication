import { Step, UserInteraction, FeedbackData } from '../../types/navigation';
import { ValidationError } from './ValidationSchema';

export interface CrossReferenceValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
  infos: ValidationError[];
  summary: {
    total: number;
    valid: number;
    invalid: number;
    warnings: number;
    infos: number;
  };
  metadata: {
    checkedReferences: number;
    missingReferences: number;
    orphanedReferences: number;
    circularReferences: number;
  };
}

export class CrossReferenceValidator {
  private steps: Step[];
  private interactions: UserInteraction[];
  private feedback: FeedbackData[];

  constructor(
    steps: Step[],
    interactions: UserInteraction[],
    feedback: FeedbackData[]
  ) {
    this.steps = steps;
    this.interactions = interactions;
    this.feedback = feedback;
  }

  async validate(): Promise<CrossReferenceValidationResult> {
    const errors: ValidationError[] = [];
    const warnings: ValidationError[] = [];
    const infos: ValidationError[] = [];
    let checkedReferences = 0;
    let missingReferences = 0;
    let orphanedReferences = 0;
    let circularReferences = 0;

    // Validate step references
    this.steps.forEach(step => {
      // Check prerequisites
      step.prerequisites.forEach(prereqId => {
        checkedReferences++;
        if (!this.steps.find(s => s.id === prereqId)) {
          missingReferences++;
          errors.push({
            rule: 'step_prerequisite_reference',
            message: `Step ${step.id} references non-existent prerequisite ${prereqId}`,
            severity: 'error',
            metadata: { stepId: step.id, prerequisiteId: prereqId },
          });
        }
      });

      // Check next steps
      step.nextSteps.forEach(nextStepId => {
        checkedReferences++;
        if (!this.steps.find(s => s.id === nextStepId)) {
          missingReferences++;
          errors.push({
            rule: 'step_next_step_reference',
            message: `Step ${step.id} references non-existent next step ${nextStepId}`,
            severity: 'error',
            metadata: { stepId: step.id, nextStepId },
          });
        }
      });

      // Check for circular references
      if (this.hasCircularReference(step.id, new Set())) {
        circularReferences++;
        errors.push({
          rule: 'step_circular_reference',
          message: `Step ${step.id} is part of a circular reference chain`,
          severity: 'error',
          metadata: { stepId: step.id },
        });
      }
    });

    // Validate interaction references
    this.interactions.forEach(interaction => {
      checkedReferences++;
      if (!this.steps.find(s => s.id === interaction.stepId)) {
        orphanedReferences++;
        errors.push({
          rule: 'interaction_step_reference',
          message: `Interaction references non-existent step ${interaction.stepId}`,
          severity: 'error',
          metadata: { interactionId: interaction.timestamp, stepId: interaction.stepId },
        });
      }
    });

    // Validate feedback references
    this.feedback.forEach(feedback => {
      checkedReferences++;
      if (!this.steps.find(s => s.id === feedback.stepId)) {
        orphanedReferences++;
        errors.push({
          rule: 'feedback_step_reference',
          message: `Feedback references non-existent step ${feedback.stepId}`,
          severity: 'error',
          metadata: { feedbackId: feedback.timestamp, stepId: feedback.stepId },
        });
      }
    });

    // Check for orphaned steps (no incoming references)
    this.steps.forEach(step => {
      const hasIncomingReferences = this.steps.some(s => 
        s.nextSteps.includes(step.id) || s.prerequisites.includes(step.id)
      );
      
      if (!hasIncomingReferences && step.order !== 1) {
        warnings.push({
          rule: 'step_orphaned',
          message: `Step ${step.id} has no incoming references`,
          severity: 'warning',
          metadata: { stepId: step.id },
        });
      }
    });

    // Check for steps without interactions
    this.steps.forEach(step => {
      const hasInteractions = this.interactions.some(i => i.stepId === step.id);
      if (!hasInteractions) {
        infos.push({
          rule: 'step_no_interactions',
          message: `Step ${step.id} has no associated interactions`,
          severity: 'info',
          metadata: { stepId: step.id },
        });
      }
    });

    // Check for steps without feedback
    this.steps.forEach(step => {
      const hasFeedback = this.feedback.some(f => f.stepId === step.id);
      if (!hasFeedback) {
        infos.push({
          rule: 'step_no_feedback',
          message: `Step ${step.id} has no associated feedback`,
          severity: 'info',
          metadata: { stepId: step.id },
        });
      }
    });

    return {
      valid: errors.length === 0,
      errors,
      warnings,
      infos,
      summary: {
        total: checkedReferences,
        valid: checkedReferences - (errors.length + warnings.length + infos.length),
        invalid: errors.length,
        warnings: warnings.length,
        infos: infos.length,
      },
      metadata: {
        checkedReferences,
        missingReferences,
        orphanedReferences,
        circularReferences,
      },
    };
  }

  private hasCircularReference(stepId: string, visited: Set<string>): boolean {
    if (visited.has(stepId)) {
      return true;
    }

    visited.add(stepId);
    const step = this.steps.find(s => s.id === stepId);
    
    if (!step) {
      return false;
    }

    for (const nextStepId of step.nextSteps) {
      if (this.hasCircularReference(nextStepId, new Set(visited))) {
        return true;
      }
    }

    return false;
  }

  generateReport(result: CrossReferenceValidationResult): string {
    let report = '# Cross-Reference Validation Report\n\n';

    report += '## Summary\n';
    report += `- Total References Checked: ${result.summary.total}\n`;
    report += `- Valid References: ${result.summary.valid}\n`;
    report += `- Invalid References: ${result.summary.invalid}\n`;
    report += `- Warnings: ${result.summary.warnings}\n`;
    report += `- Infos: ${result.summary.infos}\n\n`;

    report += '## Metadata\n';
    report += `- Missing References: ${result.metadata.missingReferences}\n`;
    report += `- Orphaned References: ${result.metadata.orphanedReferences}\n`;
    report += `- Circular References: ${result.metadata.circularReferences}\n\n`;

    if (result.errors.length > 0) {
      report += '## Errors\n';
      result.errors.forEach(error => {
        report += `- ${error.rule}: ${error.message}\n`;
        if (error.metadata) {
          report += `  Metadata: ${JSON.stringify(error.metadata)}\n`;
        }
      });
      report += '\n';
    }

    if (result.warnings.length > 0) {
      report += '## Warnings\n';
      result.warnings.forEach(warning => {
        report += `- ${warning.rule}: ${warning.message}\n`;
        if (warning.metadata) {
          report += `  Metadata: ${JSON.stringify(warning.metadata)}\n`;
        }
      });
      report += '\n';
    }

    if (result.infos.length > 0) {
      report += '## Information\n';
      result.infos.forEach(info => {
        report += `- ${info.rule}: ${info.message}\n`;
        if (info.metadata) {
          report += `  Metadata: ${JSON.stringify(info.metadata)}\n`;
        }
      });
    }

    return report;
  }
} 