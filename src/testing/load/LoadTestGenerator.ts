import { StepFactory } from '../factories/NavigationFactory';
import { UserInteractionFactory, FeedbackFactory } from '../factories/AnalyticsFactory';
import { Step, UserInteraction, FeedbackData } from '../../types/navigation';

export interface LoadTestScenario {
  name: string;
  steps: Step[];
  interactions: UserInteraction[];
  feedback: FeedbackData[];
  metadata: {
    userCount: number;
    totalDuration: number;
    averageStepCompletionTime: number;
    concurrentUsers: number;
  };
}

export interface LoadTestOptions {
  userCount: number;
  durationInHours: number;
  concurrentUsers: number;
  stepComplexity: 'simple' | 'moderate' | 'complex';
  includeErrors: boolean;
  includeLongOperations: boolean;
}

export class LoadTestGenerator {
  private stepFactory: StepFactory;
  private interactionFactory: UserInteractionFactory;
  private feedbackFactory: FeedbackFactory;

  constructor() {
    this.stepFactory = new StepFactory();
    this.interactionFactory = new UserInteractionFactory();
    this.feedbackFactory = new FeedbackFactory();
  }

  generateScenario(options: LoadTestOptions): LoadTestScenario {
    const {
      userCount,
      durationInHours,
      concurrentUsers,
      stepComplexity,
      includeErrors,
      includeLongOperations,
    } = options;

    // Generate steps based on complexity
    const steps = this.generateSteps(stepComplexity);

    // Generate user interactions
    const interactions = this.generateInteractions(steps, {
      userCount,
      durationInHours,
      includeErrors,
      includeLongOperations,
    });

    // Generate feedback
    const feedback = this.generateFeedback(steps, userCount);

    // Calculate metadata
    const metadata = {
      userCount,
      totalDuration: durationInHours * 3600000, // Convert to milliseconds
      averageStepCompletionTime: this.calculateAverageCompletionTime(interactions),
      concurrentUsers,
    };

    return {
      name: `Load Test Scenario - ${stepComplexity} complexity`,
      steps,
      interactions,
      feedback,
      metadata,
    };
  }

  private generateSteps(complexity: LoadTestOptions['stepComplexity']): Step[] {
    switch (complexity) {
      case 'simple':
        return this.stepFactory.createSequence(5);
      case 'moderate':
        return this.stepFactory.createSequence(10);
      case 'complex':
        return this.stepFactory.createComplexFlow();
      default:
        return this.stepFactory.createSequence(5);
    }
  }

  private generateInteractions(
    steps: Step[],
    options: {
      userCount: number;
      durationInHours: number;
      includeErrors: boolean;
      includeLongOperations: boolean;
    }
  ): UserInteraction[] {
    const interactions: UserInteraction[] = [];
    const totalDuration = options.durationInHours * 3600000;
    const baseTime = Date.now() - totalDuration;

    for (let userId = 0; userId < options.userCount; userId++) {
      for (const step of steps) {
        // Generate basic interaction sequence
        const sequence = this.interactionFactory.createSequentialInteractions(step.id);

        // Adjust timestamps to spread across the duration
        const userOffset = (totalDuration / options.userCount) * userId;
        sequence.forEach(interaction => {
          interaction.timestamp = baseTime + userOffset + (interaction.timestamp % totalDuration);
          interaction.metadata = {
            ...interaction.metadata,
            userId: `user_${userId}`,
          };
        });

        // Add errors if enabled
        if (options.includeErrors && Math.random() < 0.1) {
          sequence.push({
            stepId: step.id,
            action: 'abandon',
            timestamp: sequence[sequence.length - 1].timestamp + 1000,
            duration: 0,
            metadata: {
              error: 'test_error',
              errorType: Math.random() < 0.5 ? 'timeout' : 'validation_failed',
              userId: `user_${userId}`,
            },
          });
        }

        // Add long operations if enabled
        if (options.includeLongOperations && Math.random() < 0.1) {
          sequence.forEach(interaction => {
            if (interaction.duration) {
              interaction.duration *= 5; // Make operation 5 times longer
              interaction.metadata = {
                ...interaction.metadata,
                longOperation: true,
                reason: 'high_complexity',
              };
            }
          });
        }

        interactions.push(...sequence);
      }
    }

    // Sort by timestamp
    return interactions.sort((a, b) => a.timestamp - b.timestamp);
  }

  private generateFeedback(steps: Step[], userCount: number): FeedbackData[] {
    const feedback: FeedbackData[] = [];

    steps.forEach(step => {
      // Generate distributed feedback for each step
      const stepFeedback = this.feedbackFactory.createDistributedFeedback(
        Math.floor(userCount * 0.7) // Assume 70% of users provide feedback
      );

      // Add step ID and adjust metadata
      stepFeedback.forEach(item => {
        item.stepId = step.id;
        item.metadata = {
          ...item.metadata,
          stepOrder: step.order,
          stepComplexity: step.prerequisites?.length ? 'complex' : 'simple',
        };
      });

      feedback.push(...stepFeedback);
    });

    return feedback;
  }

  private calculateAverageCompletionTime(interactions: UserInteraction[]): number {
    const completions = interactions.filter(i => i.action === 'complete' && i.duration);
    if (completions.length === 0) return 0;

    const totalDuration = completions.reduce((sum, i) => sum + (i.duration || 0), 0);
    return totalDuration / completions.length;
  }
} 