import { EventEmitter } from 'events';
import type { ProcessedText } from '../text/DramaticaProcessor';
import { dramaticaModel } from './DramaticaModel';

export interface TrainingConfig {
  batchSize: number;
  epochs: number;
  learningRate: number;
  validationSplit: number;
  earlyStoppingPatience: number;
  dataAugmentation: boolean;
  mixedPrecisionTraining: boolean;
  checkpointInterval: number;
}

export interface TrainingMetrics {
  loss: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
}

export interface TrainingProgress {
  epoch: number;
  metrics: TrainingMetrics;
  validationMetrics: TrainingMetrics;
  learningRate: number;
  timeElapsed: number;
  estimatedTimeRemaining: number;
}

export interface FineTuningConfig {
  targetDomain: string;
  layersToFreeze: string[];
  customLayers: Array<{
    type: string;
    config: Record<string, any>;
  }>;
  domainSpecificVocab: string[];
}

class ModelTrainingService extends EventEmitter {
  private config: TrainingConfig;
  private trainingHistory: TrainingProgress[] = [];
  private isTraining = false;
  private shouldStopTraining = false;

  constructor(config: Partial<TrainingConfig> = {}) {
    super();
    this.config = {
      batchSize: config.batchSize || 32,
      epochs: config.epochs || 10,
      learningRate: config.learningRate || 2e-5,
      validationSplit: config.validationSplit || 0.2,
      earlyStoppingPatience: config.earlyStoppingPatience || 3,
      dataAugmentation: config.dataAugmentation ?? true,
      mixedPrecisionTraining: config.mixedPrecisionTraining ?? true,
      checkpointInterval: config.checkpointInterval || 1,
    };
  }

  async trainModel(
    trainingData: ProcessedText[],
    validationData?: ProcessedText[]
  ): Promise<TrainingMetrics> {
    if (this.isTraining) {
      throw new Error('Training is already in progress');
    }

    try {
      this.isTraining = true;
      this.shouldStopTraining = false;
      this.trainingHistory = [];

      // Prepare data
      const { trainSet, valSet } = this.prepareDatasets(trainingData, validationData);

      // Initialize model
      await dramaticaModel.initialize();

      // Training loop
      let bestMetrics: TrainingMetrics | null = null;
      let patienceCounter = 0;

      for (let epoch = 0; epoch < this.config.epochs; epoch++) {
        if (this.shouldStopTraining) break;

        const startTime = Date.now();

        // Train epoch
        const trainMetrics = await this.trainEpoch(trainSet);

        // Validate
        const validationMetrics = await this.validate(valSet);

        // Update best metrics and check early stopping
        if (this.shouldStopEarly(validationMetrics, bestMetrics)) {
          patienceCounter++;
          if (patienceCounter >= this.config.earlyStoppingPatience) {
            console.log('Early stopping triggered');
            break;
          }
        } else {
          bestMetrics = validationMetrics;
          patienceCounter = 0;
        }

        // Record progress
        const progress: TrainingProgress = {
          epoch,
          metrics: trainMetrics,
          validationMetrics,
          learningRate: this.config.learningRate,
          timeElapsed: Date.now() - startTime,
          estimatedTimeRemaining:
            ((Date.now() - startTime) * (this.config.epochs - epoch - 1)) / 1000,
        };

        this.trainingHistory.push(progress);
        this.emit('training_progress', progress);

        // Save checkpoint if needed
        if ((epoch + 1) % this.config.checkpointInterval === 0) {
          await this.saveCheckpoint(epoch + 1);
        }
      }

      return bestMetrics || this.trainingHistory[this.trainingHistory.length - 1].validationMetrics;
    } catch (error) {
      console.error('Training failed:', error);
      throw error;
    } finally {
      this.isTraining = false;
    }
  }

  async fineTuneModel(data: ProcessedText[], config: FineTuningConfig): Promise<TrainingMetrics> {
    try {
      // Prepare model for fine-tuning
      await this.prepareFinetuning(config);

      // Perform fine-tuning
      return this.trainModel(data);
    } catch (error) {
      console.error('Fine-tuning failed:', error);
      throw error;
    }
  }

  private async prepareFinetuning(config: FineTuningConfig): Promise<void> {
    // Implementation would prepare model for fine-tuning
    // This is a placeholder for the actual implementation
  }

  private prepareDatasets(
    trainingData: ProcessedText[],
    validationData?: ProcessedText[]
  ): {
    trainSet: ProcessedText[];
    valSet: ProcessedText[];
  } {
    if (validationData) {
      return { trainSet: trainingData, valSet: validationData };
    }

    const splitIndex = Math.floor(trainingData.length * (1 - this.config.validationSplit));
    return {
      trainSet: trainingData.slice(0, splitIndex),
      valSet: trainingData.slice(splitIndex),
    };
  }

  private async trainEpoch(data: ProcessedText[]): Promise<TrainingMetrics> {
    // Implementation would train for one epoch
    // This is a placeholder for the actual implementation
    return {
      loss: 0.5,
      accuracy: 0.8,
      precision: 0.75,
      recall: 0.7,
      f1Score: 0.725,
    };
  }

  private async validate(data: ProcessedText[]): Promise<TrainingMetrics> {
    // Implementation would validate the model
    // This is a placeholder for the actual implementation
    return {
      loss: 0.6,
      accuracy: 0.75,
      precision: 0.7,
      recall: 0.65,
      f1Score: 0.675,
    };
  }

  private shouldStopEarly(
    currentMetrics: TrainingMetrics,
    bestMetrics: TrainingMetrics | null
  ): boolean {
    if (!bestMetrics) return false;
    return currentMetrics.f1Score <= bestMetrics.f1Score;
  }

  private async saveCheckpoint(epoch: number): Promise<void> {
    try {
      await dramaticaModel.save(`checkpoint_epoch_${epoch}`);
    } catch (error) {
      console.error('Failed to save checkpoint:', error);
    }
  }

  async evaluateModel(testData: ProcessedText[]): Promise<TrainingMetrics> {
    try {
      return this.validate(testData);
    } catch (error) {
      console.error('Model evaluation failed:', error);
      throw error;
    }
  }

  getTrainingHistory(): TrainingProgress[] {
    return [...this.trainingHistory];
  }

  stopTraining(): void {
    if (this.isTraining) {
      this.shouldStopTraining = true;
    }
  }

  isTrainingInProgress(): boolean {
    return this.isTraining;
  }

  updateConfig(config: Partial<TrainingConfig>): void {
    this.config = {
      ...this.config,
      ...config,
    };
  }
}

export const modelTrainingService = new ModelTrainingService();
export default ModelTrainingService;
