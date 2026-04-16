import { TestDataFactory, FactoryOptions } from './TestDataFactory';
import { UserInteraction, FeedbackData } from '../../types/navigation';

export class UserInteractionFactory extends TestDataFactory<UserInteraction> {
  protected defaultData(): UserInteraction {
    const actions: UserInteraction['action'][] = ['view', 'complete', 'start', 'abandon'];
    return {
      stepId: this.generateId(),
      action: this.randomElement(actions),
      timestamp: Date.now(),
      duration: this.randomInt(30, 3600),
      metadata: {
        browser: this.randomElement(['Chrome', 'Firefox', 'Safari']),
        platform: this.randomElement(['Windows', 'MacOS', 'Linux']),
        screenSize: this.randomElement(['desktop', 'tablet', 'mobile']),
      },
    };
  }

  createSequentialInteractions(stepId: string, options: FactoryOptions = {}): UserInteraction[] {
    const baseTime = Date.now() - 24 * 60 * 60 * 1000; // 24 hours ago
    const sequence: UserInteraction[] = [];

    // View
    sequence.push({
      stepId,
      action: 'view',
      timestamp: baseTime,
      duration: this.randomInt(5, 30),
      metadata: { initial: true },
    });

    // Start
    sequence.push({
      stepId,
      action: 'start',
      timestamp: baseTime + 1000,
      duration: 0,
      metadata: { fromView: true },
    });

    // Complete or Abandon
    const finalAction: UserInteraction['action'] = this.randomBoolean() ? 'complete' : 'abandon';
    sequence.push({
      stepId,
      action: finalAction,
      timestamp: baseTime + this.randomInt(300000, 3600000), // 5 minutes to 1 hour later
      duration: this.randomInt(300, 3600),
      metadata: { reason: finalAction === 'abandon' ? 'timeout' : 'success' },
    });

    return sequence;
  }
}

export class FeedbackFactory extends TestDataFactory<FeedbackData> {
  protected defaultData(): FeedbackData {
    const categories: FeedbackData['category'][] = ['usability', 'content', 'technical', 'general'];
    return {
      stepId: this.generateId(),
      rating: this.randomInt(1, 5),
      comment: this.randomBoolean() ? `Feedback comment ${this.randomString(20)}` : undefined,
      userId: this.generateId(),
      timestamp: Date.now(),
      category: this.randomElement(categories),
      metadata: {
        timeSpent: this.randomInt(30, 3600),
        attempts: this.randomInt(1, 5),
        completion: this.randomInt(0, 100),
      },
    };
  }

  createWithSentiment(options: FactoryOptions = {}): FeedbackData {
    const rating = this.randomInt(1, 5);
    let sentiment: string;
    let comment: string;

    if (rating <= 2) {
      sentiment = 'negative';
      comment = this.randomElement([
        'Found this step confusing',
        'Instructions were unclear',
        'Too complicated',
        'Needs improvement',
      ]);
    } else if (rating === 3) {
      sentiment = 'neutral';
      comment = this.randomElement([
        'It was okay',
        'Could be better',
        'Somewhat helpful',
        'Average experience',
      ]);
    } else {
      sentiment = 'positive';
      comment = this.randomElement([
        'Very helpful',
        'Clear instructions',
        'Great experience',
        'Well designed',
      ]);
    }

    return this.create({
      ...options,
      overrides: {
        rating,
        comment,
        metadata: { ...options.overrides?.metadata, sentiment },
      },
    });
  }

  createDistributedFeedback(count: number, options: FactoryOptions = {}): FeedbackData[] {
    const distribution = {
      positive: Math.floor(count * 0.6), // 60% positive
      neutral: Math.floor(count * 0.25), // 25% neutral
      negative: Math.floor(count * 0.15), // 15% negative
    };

    const feedback: FeedbackData[] = [];

    // Generate positive feedback (4-5 stars)
    for (let i = 0; i < distribution.positive; i++) {
      feedback.push(this.create({
        ...options,
        overrides: { rating: this.randomInt(4, 5) },
      }));
    }

    // Generate neutral feedback (3 stars)
    for (let i = 0; i < distribution.neutral; i++) {
      feedback.push(this.create({
        ...options,
        overrides: { rating: 3 },
      }));
    }

    // Generate negative feedback (1-2 stars)
    for (let i = 0; i < distribution.negative; i++) {
      feedback.push(this.create({
        ...options,
        overrides: { rating: this.randomInt(1, 2) },
      }));
    }

    return feedback.sort((a, b) => a.timestamp - b.timestamp);
  }
} 