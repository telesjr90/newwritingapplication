import { Step, UserInteraction } from '../../types/navigation';

export interface PatternValidationResult {
  valid: boolean;
  pattern: string;
  violations: PatternViolation[];
  details: {
    matchedRules: string[];
    failedRules: string[];
    coverage: number;
  };
}

export interface PatternViolation {
  type: string;
  message: string;
  location?: {
    stepId?: string;
    interactionId?: string;
    pattern?: string;
  };
  details?: Record<string, any>;
}

export class PatternValidator {
  /**
   * Validates a linear navigation pattern
   */
  validateLinearPattern(steps: Step[]): PatternValidationResult {
    const violations: PatternViolation[] = [];
    const matchedRules: string[] = [];
    const failedRules: string[] = [];

    // Check sequential prerequisites
    for (let i = 1; i < steps.length; i++) {
      const currentStep = steps[i];
      const previousStep = steps[i - 1];

      if (!currentStep.prerequisites?.includes(previousStep.id)) {
        violations.push({
          type: 'missing_prerequisite',
          message: `Step ${currentStep.id} should have ${previousStep.id} as prerequisite`,
          location: { stepId: currentStep.id },
        });
        failedRules.push('sequential_prerequisites');
      } else {
        matchedRules.push('sequential_prerequisites');
      }
    }

    // Check forward-only progression
    for (const step of steps) {
      const nextStepIndex = steps.findIndex(s => s.id === step.id) + 1;
      const validNextSteps = steps.slice(nextStepIndex).map(s => s.id);

      if (step.nextSteps?.some(nextId => !validNextSteps.includes(nextId))) {
        violations.push({
          type: 'invalid_next_step',
          message: `Step ${step.id} has invalid next steps`,
          location: { stepId: step.id },
        });
        failedRules.push('forward_only_progression');
      } else {
        matchedRules.push('forward_only_progression');
      }
    }

    return {
      valid: violations.length === 0,
      pattern: 'linear',
      violations,
      details: {
        matchedRules: [...new Set(matchedRules)],
        failedRules: [...new Set(failedRules)],
        coverage: matchedRules.length / (matchedRules.length + failedRules.length),
      },
    };
  }

  /**
   * Validates a branching navigation pattern
   */
  validateBranchingPattern(steps: Step[]): PatternValidationResult {
    const violations: PatternViolation[] = [];
    const matchedRules: string[] = [];
    const failedRules: string[] = [];

    // Check for branch points
    const branchPoints = steps.filter(step => step.nextSteps && step.nextSteps.length > 1);
    if (branchPoints.length === 0) {
      violations.push({
        type: 'no_branch_points',
        message: 'No branching points found in step sequence',
      });
      failedRules.push('branch_points_exist');
    } else {
      matchedRules.push('branch_points_exist');
    }

    // Validate branch structure
    for (const branchPoint of branchPoints) {
      const branchSteps = steps.filter(step =>
        step.prerequisites?.some(preId => branchPoint.nextSteps?.includes(preId))
      );

      // Check branch independence
      const branchOverlap = branchSteps.some(step =>
        step.prerequisites?.some(preId =>
          branchSteps.some(
            otherStep =>
              otherStep.id !== step.id &&
              otherStep.prerequisites?.includes(preId)
          )
        )
      );

      if (branchOverlap) {
        violations.push({
          type: 'branch_overlap',
          message: `Branch point ${branchPoint.id} has overlapping branches`,
          location: { stepId: branchPoint.id },
        });
        failedRules.push('branch_independence');
      } else {
        matchedRules.push('branch_independence');
      }

      // Check branch completion
      const branchEnds = branchSteps.filter(step =>
        !step.nextSteps || step.nextSteps.length === 0
      );
      if (branchEnds.length !== branchPoint.nextSteps?.length) {
        violations.push({
          type: 'incomplete_branches',
          message: `Branch point ${branchPoint.id} has incomplete branches`,
          location: { stepId: branchPoint.id },
        });
        failedRules.push('branch_completion');
      } else {
        matchedRules.push('branch_completion');
      }
    }

    return {
      valid: violations.length === 0,
      pattern: 'branching',
      violations,
      details: {
        matchedRules: [...new Set(matchedRules)],
        failedRules: [...new Set(failedRules)],
        coverage: matchedRules.length / (matchedRules.length + failedRules.length),
      },
    };
  }

  /**
   * Validates a concurrent interaction pattern
   */
  validateConcurrentPattern(interactions: UserInteraction[]): PatternValidationResult {
    const violations: PatternViolation[] = [];
    const matchedRules: string[] = [];
    const failedRules: string[] = [];

    // Group interactions by timestamp
    const timeGroups = new Map<number, UserInteraction[]>();
    interactions.forEach(interaction => {
      const group = timeGroups.get(interaction.timestamp) || [];
      group.push(interaction);
      timeGroups.set(interaction.timestamp, group);
    });

    // Check for concurrent interactions
    const concurrentGroups = Array.from(timeGroups.values()).filter(group => group.length > 1);
    if (concurrentGroups.length === 0) {
      violations.push({
        type: 'no_concurrent_interactions',
        message: 'No concurrent interactions found',
      });
      failedRules.push('concurrent_groups_exist');
    } else {
      matchedRules.push('concurrent_groups_exist');
    }

    // Validate concurrent interaction properties
    for (const group of concurrentGroups) {
      // Check concurrent flag
      const missingConcurrentFlag = group.some(interaction => !interaction.concurrent);
      if (missingConcurrentFlag) {
        violations.push({
          type: 'missing_concurrent_flag',
          message: 'Concurrent interaction missing concurrent flag',
          location: {
            interactionId: group.find(i => !i.concurrent)?.id,
          },
        });
        failedRules.push('concurrent_flag_set');
      } else {
        matchedRules.push('concurrent_flag_set');
      }

      // Check step independence
      const stepIds = new Set(group.map(interaction => interaction.stepId));
      if (stepIds.size !== group.length) {
        violations.push({
          type: 'duplicate_step_interaction',
          message: 'Multiple concurrent interactions for the same step',
          location: {
            interactionId: group[0].id,
          },
        });
        failedRules.push('step_independence');
      } else {
        matchedRules.push('step_independence');
      }
    }

    return {
      valid: violations.length === 0,
      pattern: 'concurrent',
      violations,
      details: {
        matchedRules: [...new Set(matchedRules)],
        failedRules: [...new Set(failedRules)],
        coverage: matchedRules.length / (matchedRules.length + failedRules.length),
      },
    };
  }

  /**
   * Validates pattern transitions
   */
  validatePatternTransition(
    from: PatternValidationResult,
    to: PatternValidationResult,
    trigger: string
  ): PatternValidationResult {
    const violations: PatternViolation[] = [];
    const matchedRules: string[] = [];
    const failedRules: string[] = [];

    // Check valid patterns
    if (!from.valid || !to.valid) {
      violations.push({
        type: 'invalid_pattern_state',
        message: 'Invalid pattern state for transition',
        details: {
          fromPattern: from.pattern,
          toPattern: to.pattern,
          fromValid: from.valid,
          toValid: to.valid,
        },
      });
      failedRules.push('valid_pattern_states');
    } else {
      matchedRules.push('valid_pattern_states');
    }

    // Check compatible transition
    const validTransitions = new Map([
      ['linear_to_branching', { from: 'linear', to: 'branching' }],
      ['branching_to_concurrent', { from: 'branching', to: 'concurrent' }],
      ['concurrent_to_linear', { from: 'concurrent', to: 'linear' }],
    ]);

    const transitionKey = `${from.pattern}_to_${to.pattern}`;
    if (!validTransitions.has(transitionKey)) {
      violations.push({
        type: 'invalid_transition',
        message: `Invalid transition from ${from.pattern} to ${to.pattern}`,
        details: {
          fromPattern: from.pattern,
          toPattern: to.pattern,
          trigger,
        },
      });
      failedRules.push('valid_transition_path');
    } else {
      matchedRules.push('valid_transition_path');
    }

    return {
      valid: violations.length === 0,
      pattern: 'transition',
      violations,
      details: {
        matchedRules: [...new Set(matchedRules)],
        failedRules: [...new Set(failedRules)],
        coverage: matchedRules.length / (matchedRules.length + failedRules.length),
      },
    };
  }
} 