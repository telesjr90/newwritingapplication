import { TestDataFactory, FactoryOptions } from './TestDataFactory';
import { Step } from '../../types/navigation';

export class StepFactory extends TestDataFactory<Step> {
  protected defaultData(): Step {
    return {
      id: this.generateId(),
      title: `Step ${this.randomString(5)}`,
      description: `Description for step ${this.randomString(10)}`,
      completed: this.randomBoolean(),
      order: this.randomInt(1, 100),
      prerequisites: [],
      nextSteps: [],
      progress: this.randomInt(0, 100),
      estimatedTime: this.randomInt(5, 60),
    };
  }

  createWithDependencies(options: FactoryOptions = {}): Step {
    const step = this.create(options);
    const prerequisiteCount = this.randomInt(1, 3);
    const nextStepsCount = this.randomInt(1, 3);

    step.prerequisites = Array.from(
      { length: prerequisiteCount },
      () => this.generateId()
    );
    step.nextSteps = Array.from(
      { length: nextStepsCount },
      () => this.generateId()
    );

    return step;
  }

  createSequence(length: number, options: FactoryOptions = {}): Step[] {
    const steps: Step[] = [];
    for (let i = 0; i < length; i++) {
      const step = this.create({
        ...options,
        overrides: {
          ...options.overrides,
          order: i + 1,
          completed: i === 0 ? false : this.randomBoolean(),
          progress: i === 0 ? 0 : this.randomInt(0, 100),
        },
      });

      if (i > 0) {
        step.prerequisites = [steps[i - 1].id];
      }
      if (i < length - 1) {
        step.nextSteps = [this.generateId()];
      }

      steps.push(step);
    }
    return steps;
  }

  createComplexFlow(options: FactoryOptions = {}): Step[] {
    const mainPath = this.createSequence(3, options);
    const branches: Step[] = [];

    // Create parallel branches from the second step
    const branchCount = this.randomInt(2, 3);
    for (let i = 0; i < branchCount; i++) {
      const branchStep = this.create({
        ...options,
        overrides: {
          prerequisites: [mainPath[1].id],
          order: mainPath[1].order + 1,
        },
      });
      branches.push(branchStep);
    }

    // Update the main path to include branch references
    mainPath[1].nextSteps = branches.map(step => step.id);
    
    // Create merge point
    const mergePoint = this.create({
      ...options,
      overrides: {
        prerequisites: branches.map(step => step.id),
        order: Math.max(...branches.map(step => step.order)) + 1,
      },
    });

    return [...mainPath, ...branches, mergePoint];
  }
} 