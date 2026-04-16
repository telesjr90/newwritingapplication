import { EventEmitter } from 'events';
import type { ProcessedText } from '../text/DramaticaProcessor';
import { dramaticaModel, type ModelConfig } from './DramaticaModel';

export interface EvaluationConfig {
  testSetSize: number;
  crossValidationFolds: number;
  confidenceThreshold: number;
  errorAnalysis: {
    enabled: boolean;
    detailedBreakdown: boolean;
    failureCaseAnalysis: boolean;
  };
  interpretability: {
    enabled: boolean;
    methods: ('shap' | 'lime' | 'integrated_gradients')[];
    numSamples: number;
  };
  metrics: {
    accuracy: boolean;
    precision: boolean;
    recall: boolean;
    f1Score: boolean;
    roc: boolean;
    confusionMatrix: boolean;
  };
  abTesting: {
    enabled: boolean;
    variants: number;
    testSize: number;
  };
}

export interface EvaluationMetrics {
  overall: {
    accuracy: number;
    precision: number;
    recall: number;
    f1Score: number;
    rocAuc?: number;
  };
  perClass: Record<
    string,
    {
      precision: number;
      recall: number;
      f1Score: number;
    }
  >;
  confusionMatrix?: number[][];
  errorAnalysis?: {
    commonErrors: Array<{
      type: string;
      count: number;
      examples: string[];
    }>;
    failureCases: Array<{
      input: string;
      expectedOutput: string;
      actualOutput: string;
      confidence: number;
    }>;
  };
  interpretability?: {
    featureImportance: Record<string, number>;
    explanations: Array<{
      input: string;
      explanation: Record<string, number>;
    }>;
  };
  abTest?: {
    variantPerformance: Array<{
      variant: string;
      metrics: {
        accuracy: number;
        improvement: number;
      };
    }>;
    significanceLevel: number;
  };
}

export interface ModelVariantConfig extends ModelConfig {
  variant: string;
  hyperparameters: {
    learningRate: number;
    batchSize: number;
    maxSequenceLength: number;
    classWeights: Record<string, number>;
  };
  architecture: {
    hiddenLayers: number[];
    dropoutRate: number;
    activationFunction: string;
  };
}

interface ModelState {
  isInitialized: boolean;
  currentVariant: string | null;
  savedStates: Map<string, any>;
  lastTrainingTime: number;
  performance: {
    inferenceTime: number;
    memoryUsage: number;
    batchSize: number;
  };
}

class ModelEvaluator extends EventEmitter {
  private config: EvaluationConfig;
  private metrics: EvaluationMetrics | null = null;
  private isEvaluating = false;
  private modelState: ModelState;
  private modelVariants: Map<string, ModelVariantConfig>;

  constructor(config: Partial<EvaluationConfig> = {}) {
    super();
    this.config = {
      testSetSize: config.testSetSize || 1000,
      crossValidationFolds: config.crossValidationFolds || 5,
      confidenceThreshold: config.confidenceThreshold || 0.8,
      errorAnalysis: {
        enabled: config.errorAnalysis?.enabled ?? true,
        detailedBreakdown: config.errorAnalysis?.detailedBreakdown ?? true,
        failureCaseAnalysis: config.errorAnalysis?.failureCaseAnalysis ?? true,
      },
      interpretability: {
        enabled: config.interpretability?.enabled ?? true,
        methods: config.interpretability?.methods || ['shap', 'lime'],
        numSamples: config.interpretability?.numSamples || 100,
      },
      metrics: {
        accuracy: config.metrics?.accuracy ?? true,
        precision: config.metrics?.precision ?? true,
        recall: config.metrics?.recall ?? true,
        f1Score: config.metrics?.f1Score ?? true,
        roc: config.metrics?.roc ?? true,
        confusionMatrix: config.metrics?.confusionMatrix ?? true,
      },
      abTesting: {
        enabled: config.abTesting?.enabled ?? false,
        variants: config.abTesting?.variants || 2,
        testSize: config.abTesting?.testSize || 500,
      },
    };

    this.modelState = {
      isInitialized: false,
      currentVariant: null,
      savedStates: new Map(),
      lastTrainingTime: 0,
      performance: {
        inferenceTime: 0,
        memoryUsage: 0,
        batchSize: 0,
      },
    };

    this.modelVariants = new Map();
    this.initializeModelVariants();
  }

  private initializeModelVariants() {
    // Initialize default model variant
    const defaultVariant: ModelVariantConfig = {
      variant: 'default',
      modelName: 'bert-base-uncased',
      hyperparameters: {
        learningRate: 2e-5,
        batchSize: 32,
        maxSequenceLength: 512,
        classWeights: {},
      },
      architecture: {
        hiddenLayers: [768, 384, 192],
        dropoutRate: 0.1,
        activationFunction: 'relu',
      },
    };
    this.modelVariants.set('default', defaultVariant);

    // Add experimental variants if A/B testing is enabled
    if (this.config.abTesting.enabled) {
      for (let i = 1; i < this.config.abTesting.variants; i++) {
        const variantName = `variant_${i + 1}`;
        const variantConfig = this.generateVariantConfig(variantName);
        this.modelVariants.set(variantName, variantConfig);
      }
    }
  }

  private generateVariantConfig(variant: string): ModelVariantConfig {
    // Generate different configurations for A/B testing
    return {
      variant,
      modelName: 'bert-base-uncased',
      hyperparameters: {
        learningRate: Math.random() * 1e-4 + 1e-5, // Random learning rate between 1e-5 and 1.1e-4
        batchSize: Math.pow(2, Math.floor(Math.random() * 3) + 4), // Random batch size: 16, 32, or 64
        maxSequenceLength: 512,
        classWeights: {},
      },
      architecture: {
        hiddenLayers: [
          768,
          Math.floor(Math.random() * 256) + 256, // Random hidden layer size
          Math.floor(Math.random() * 128) + 128,
        ],
        dropoutRate: Math.random() * 0.3 + 0.1, // Random dropout between 0.1 and 0.4
        activationFunction: Math.random() < 0.5 ? 'relu' : 'gelu',
      },
    };
  }

  private async initializeModel(variant = 'default'): Promise<void> {
    if (!this.modelVariants.has(variant)) {
      throw new Error(`Unknown model variant: ${variant}`);
    }

    try {
      const variantConfig = this.modelVariants.get(variant)!;

      // Save current model state if different variant
      if (this.modelState.currentVariant && this.modelState.currentVariant !== variant) {
        await this.saveModelState(this.modelState.currentVariant);
      }

      // Initialize model with variant configuration
      await dramaticaModel.initialize();
      await this.configureModel(variantConfig);

      // Restore saved state if exists
      if (this.modelState.savedStates.has(variant)) {
        await this.restoreModelState(variant);
      }

      this.modelState.isInitialized = true;
      this.modelState.currentVariant = variant;

      this.emit('model_initialized', {
        variant,
        config: variantConfig,
      });
    } catch (error) {
      this.emit('model_error', {
        stage: 'initialization',
        variant,
        error,
      });
      throw error;
    }
  }

  private async configureModel(config: ModelVariantConfig): Promise<void> {
    try {
      // Configure model architecture
      await dramaticaModel.updateConfig({
        modelName: config.modelName,
        batchSize: config.hyperparameters.batchSize,
        maxSequenceLength: config.hyperparameters.maxSequenceLength,
        learningRate: config.hyperparameters.learningRate,
        classWeights: config.hyperparameters.classWeights,
      });

      // Additional model-specific configuration
      await this.configureModelArchitecture(config.architecture);

      this.emit('model_configured', {
        variant: config.variant,
        config,
      });
    } catch (error) {
      this.emit('model_error', {
        stage: 'configuration',
        config,
        error,
      });
      throw error;
    }
  }

  private async configureModelArchitecture(
    architecture: ModelVariantConfig['architecture']
  ): Promise<void> {
    // Implementation would configure model architecture
    // This is a placeholder that would be implemented based on the specific model architecture
  }

  private async saveModelState(variant: string): Promise<void> {
    try {
      const state = await dramaticaModel.getState();
      this.modelState.savedStates.set(variant, state);

      this.emit('model_state_saved', {
        variant,
        timestamp: Date.now(),
      });
    } catch (error) {
      this.emit('model_error', {
        stage: 'state_saving',
        variant,
        error,
      });
      throw error;
    }
  }

  private async restoreModelState(variant: string): Promise<void> {
    try {
      const state = this.modelState.savedStates.get(variant);
      if (state) {
        await dramaticaModel.setState(state);

        this.emit('model_state_restored', {
          variant,
          timestamp: Date.now(),
        });
      }
    } catch (error) {
      this.emit('model_error', {
        stage: 'state_restoration',
        variant,
        error,
      });
      throw error;
    }
  }

  private async updateModelPerformance(startTime: number, batchSize: number): Promise<void> {
    const endTime = Date.now();
    const inferenceTime = endTime - startTime;
    const memoryUsage = process.memoryUsage().heapUsed;

    this.modelState.performance = {
      inferenceTime,
      memoryUsage,
      batchSize,
    };

    this.emit('model_performance_updated', {
      variant: this.modelState.currentVariant,
      performance: this.modelState.performance,
    });
  }

  async evaluateModel(testData: ProcessedText[]): Promise<EvaluationMetrics> {
    if (this.isEvaluating) {
      throw new Error('Evaluation is already in progress');
    }

    try {
      this.isEvaluating = true;
      this.metrics = null;

      // Perform cross-validation
      const cvResults = await this.performCrossValidation(testData);

      // Perform error analysis if enabled
      let errorAnalysis;
      if (this.config.errorAnalysis.enabled) {
        errorAnalysis = await this.analyzeErrors(testData);
      }

      // Generate model interpretability insights if enabled
      let interpretability;
      if (this.config.interpretability.enabled) {
        interpretability = await this.generateInterpretability(testData);
      }

      // Perform A/B testing if enabled
      let abTest;
      if (this.config.abTesting.enabled) {
        abTest = await this.performABTesting(testData);
      }

      // Compile final metrics
      this.metrics = {
        overall: cvResults.overall,
        perClass: cvResults.perClass,
        confusionMatrix: cvResults.confusionMatrix,
        errorAnalysis,
        interpretability,
        abTest,
      };

      return this.metrics;
    } catch (error) {
      console.error('Model evaluation failed:', error);
      throw error;
    } finally {
      this.isEvaluating = false;
    }
  }

  private async performCrossValidation(data: ProcessedText[]): Promise<{
    overall: EvaluationMetrics['overall'];
    perClass: EvaluationMetrics['perClass'];
    confusionMatrix?: number[][];
  }> {
    if (!this.modelState.isInitialized) {
      await this.initializeModel();
    }

    const startTime = Date.now();
    try {
      const result = await super.performCrossValidation(data);
      await this.updateModelPerformance(startTime, data.length);
      return result;
    } catch (error) {
      this.emit('model_error', {
        stage: 'cross_validation',
        error,
      });
      throw error;
    }
  }

  private async configureModelVariant(variantName: string): Promise<void> {
    try {
      await this.initializeModel(variantName);
    } catch (error) {
      this.emit('model_error', {
        stage: 'variant_configuration',
        variant: variantName,
        error,
      });
      throw error;
    }
  }

  private async performABTesting(data: ProcessedText[]): Promise<EvaluationMetrics['abTest']> {
    const variants = this.config.abTesting.variants;
    const testSize = this.config.abTesting.testSize;
    const variantPerformance: Array<{
      variant: string;
      metrics: { accuracy: number; improvement: number };
    }> = [];

    // Split data into test sets for each variant
    const testSets = this.splitDataForABTesting(data, variants, testSize);

    // Test each variant
    for (let i = 0; i < variants; i++) {
      const variantName = `variant_${i + 1}`;
      const testSet = testSets[i];

      // Configure model for this variant
      await this.configureModelVariant(variantName);

      // Evaluate variant
      const predictions = await Promise.all(testSet.map(text => dramaticaModel.analyze(text)));

      // Calculate metrics for this variant
      const metrics = this.calculateVariantMetrics(predictions, testSet);
      const baselineAccuracy = i === 0 ? metrics.accuracy : variantPerformance[0].metrics.accuracy;
      const improvement = ((metrics.accuracy - baselineAccuracy) / baselineAccuracy) * 100;

      variantPerformance.push({
        variant: variantName,
        metrics: {
          accuracy: metrics.accuracy,
          improvement,
        },
      });

      // Emit progress
      this.emit('evaluation_progress', {
        stage: 'ab_testing',
        variant: i + 1,
        totalVariants: variants,
        metrics: metrics,
      });
    }

    // Calculate statistical significance
    const significanceLevel = this.calculateStatisticalSignificance(variantPerformance);

    return {
      variantPerformance,
      significanceLevel,
    };
  }

  // Helper methods
  private calculateFoldMetrics(predictions: any[], validationSet: ProcessedText[]) {
    // Initialize metrics
    const truePositives: Record<string, number> = {};
    const falsePositives: Record<string, number> = {};
    const falseNegatives: Record<string, number> = {};
    const totalPredictions = predictions.length;
    let totalCorrect = 0;

    // Calculate per-class metrics
    predictions.forEach((prediction, index) => {
      const actual = validationSet[index];

      // Character analysis metrics
      prediction.characters.forEach(char => {
        const className = char.type;
        const isCorrect = actual.elements.characters.some(
          c => c.text === char.label && c.type === char.type
        );

        if (!truePositives[className]) {
          truePositives[className] = 0;
          falsePositives[className] = 0;
          falseNegatives[className] = 0;
        }

        if (isCorrect) {
          truePositives[className]++;
          totalCorrect++;
        } else {
          falsePositives[className]++;
        }
      });

      // Count missed characters (false negatives)
      actual.elements.characters.forEach(char => {
        const className = char.type;
        const wasPredicted = prediction.characters.some(
          c => c.label === char.text && c.type === char.type
        );

        if (!wasPredicted) {
          if (!falseNegatives[className]) {
            falseNegatives[className] = 0;
          }
          falseNegatives[className]++;
        }
      });

      // Theme analysis metrics
      prediction.themes.forEach(theme => {
        const className = 'theme';
        const isCorrect = actual.elements.themes.some(t => t.text === theme.label);

        if (!truePositives[className]) {
          truePositives[className] = 0;
          falsePositives[className] = 0;
          falseNegatives[className] = 0;
        }

        if (isCorrect) {
          truePositives[className]++;
          totalCorrect++;
        } else {
          falsePositives[className]++;
        }
      });

      // Count missed themes
      actual.elements.themes.forEach(theme => {
        const className = 'theme';
        const wasPredicted = prediction.themes.some(t => t.label === theme.text);

        if (!wasPredicted) {
          falseNegatives[className]++;
        }
      });
    });

    // Calculate per-class precision, recall, and F1 score
    const perClassMetrics: EvaluationMetrics['perClass'] = {};
    Object.keys(truePositives).forEach(className => {
      const tp = truePositives[className];
      const fp = falsePositives[className];
      const fn = falseNegatives[className];

      const precision = tp / (tp + fp) || 0;
      const recall = tp / (tp + fn) || 0;
      const f1Score = (2 * (precision * recall)) / (precision + recall) || 0;

      perClassMetrics[className] = {
        precision,
        recall,
        f1Score,
      };
    });

    // Calculate overall metrics
    const overallPrecision =
      Object.values(truePositives).reduce((a, b) => a + b, 0) /
      (Object.values(truePositives).reduce((a, b) => a + b, 0) +
        Object.values(falsePositives).reduce((a, b) => a + b, 0));

    const overallRecall =
      Object.values(truePositives).reduce((a, b) => a + b, 0) /
      (Object.values(truePositives).reduce((a, b) => a + b, 0) +
        Object.values(falseNegatives).reduce((a, b) => a + b, 0));

    const overallF1Score =
      (2 * (overallPrecision * overallRecall)) / (overallPrecision + overallRecall);

    return {
      overall: {
        accuracy: totalCorrect / (totalPredictions * 2), // Multiply by 2 because we count both characters and themes
        precision: overallPrecision,
        recall: overallRecall,
        f1Score: overallF1Score,
      },
      perClass: perClassMetrics,
    };
  }

  private updateConfusionMatrix(
    matrix: number[][],
    predictions: any[],
    validationSet: ProcessedText[]
  ) {
    const classLabels = new Set<string>();

    // Collect all unique class labels
    predictions.forEach(prediction => {
      prediction.characters.forEach(char => classLabels.add(char.type));
      prediction.themes.forEach(() => classLabels.add('theme'));
    });

    validationSet.forEach(actual => {
      actual.elements.characters.forEach(char => classLabels.add(char.type));
      actual.elements.themes.forEach(() => classLabels.add('theme'));
    });

    const labels = Array.from(classLabels);
    const size = labels.length;

    // Initialize or resize matrix if needed
    if (matrix.length !== size) {
      matrix.length = size;
      for (let i = 0; i < size; i++) {
        matrix[i] = new Array(size).fill(0);
      }
    }

    // Update matrix with predictions
    predictions.forEach((prediction, index) => {
      const actual = validationSet[index];

      // Character predictions
      prediction.characters.forEach(char => {
        const predictedIndex = labels.indexOf(char.type);
        const actualChar = actual.elements.characters.find(c => c.text === char.label);
        const actualIndex = actualChar ? labels.indexOf(actualChar.type) : -1;

        if (predictedIndex !== -1 && actualIndex !== -1) {
          matrix[actualIndex][predictedIndex]++;
        }
      });

      // Theme predictions
      prediction.themes.forEach(theme => {
        const predictedIndex = labels.indexOf('theme');
        const actualTheme = actual.elements.themes.find(t => t.text === theme.label);
        const actualIndex = actualTheme ? labels.indexOf('theme') : -1;

        if (predictedIndex !== -1 && actualIndex !== -1) {
          matrix[actualIndex][predictedIndex]++;
        }
      });
    });
  }

  private async calculateShapValues(text: ProcessedText, predictions: any) {
    const features: Record<string, number> = {};

    // Calculate SHAP values for characters
    text.elements.characters.forEach((char, index) => {
      const charPrediction = predictions.characters.find(p => p.label === char.text);
      if (charPrediction) {
        features[`character_${index}_type`] = this.calculateFeatureContribution(
          char.type,
          charPrediction.type,
          charPrediction.confidence
        );
        features[`character_${index}_context`] = this.calculateContextContribution(
          char.context,
          charPrediction.confidence
        );
      }
    });

    // Calculate SHAP values for themes
    text.elements.themes.forEach((theme, index) => {
      const themePrediction = predictions.themes.find(p => p.label === theme.text);
      if (themePrediction) {
        features[`theme_${index}`] = this.calculateFeatureContribution(
          theme.text,
          themePrediction.label,
          themePrediction.confidence
        );
        features[`theme_${index}_context`] = this.calculateContextContribution(
          theme.context,
          themePrediction.confidence
        );
      }
    });

    return features;
  }

  private async calculateLimeExplanation(text: ProcessedText, predictions: any) {
    const features: Record<string, number> = {};
    const samples = 100; // Number of perturbation samples

    // Generate perturbed samples and their predictions
    const perturbedSamples = this.generatePerturbedSamples(text, samples);
    const perturbedPredictions = await Promise.all(
      perturbedSamples.map(sample => dramaticaModel.analyze(sample))
    );

    // Calculate feature weights based on prediction differences
    text.elements.characters.forEach((char, index) => {
      features[`character_${index}`] = this.calculateLimeWeight(
        char,
        predictions,
        perturbedSamples,
        perturbedPredictions
      );
    });

    text.elements.themes.forEach((theme, index) => {
      features[`theme_${index}`] = this.calculateLimeWeight(
        theme,
        predictions,
        perturbedSamples,
        perturbedPredictions
      );
    });

    return features;
  }

  private async calculateIntegratedGradients(text: ProcessedText, predictions: any) {
    const features: Record<string, number> = {};
    const steps = 50; // Number of steps for approximation

    // Generate baseline input (empty or random)
    const baseline = this.generateBaseline(text);

    // Calculate gradients at different steps
    for (let i = 0; i < steps; i++) {
      const alpha = i / (steps - 1);
      const interpolated = this.interpolateInputs(baseline, text, alpha);
      const stepPredictions = await dramaticaModel.analyze(interpolated);

      // Accumulate gradients for each feature
      this.accumulateGradients(features, text, stepPredictions, alpha);
    }

    // Scale gradients by input difference
    this.scaleGradients(features, text, baseline);

    return features;
  }

  private calculateFeatureContribution(
    actual: string,
    predicted: string,
    confidence: number
  ): number {
    return actual === predicted ? confidence : -confidence;
  }

  private calculateContextContribution(context: string, confidence: number): number {
    // Simple context contribution based on length and confidence
    return (context.length / 100) * confidence; // Normalize by typical context length
  }

  private calculateLimeWeight(
    feature: any,
    predictions: any,
    perturbedSamples: ProcessedText[],
    perturbedPredictions: any[]
  ): number {
    let weight = 0;
    const originalPrediction =
      predictions.characters.find(p => p.label === feature.text)?.confidence ||
      predictions.themes.find(p => p.label === feature.text)?.confidence ||
      0;

    perturbedSamples.forEach((sample, index) => {
      const perturbedPrediction =
        perturbedPredictions[index].characters.find(p => p.label === feature.text)?.confidence ||
        perturbedPredictions[index].themes.find(p => p.label === feature.text)?.confidence ||
        0;

      weight += Math.abs(originalPrediction - perturbedPrediction);
    });

    return weight / perturbedSamples.length;
  }

  private generatePerturbedSamples(text: ProcessedText, numSamples: number): ProcessedText[] {
    const samples: ProcessedText[] = [];

    for (let i = 0; i < numSamples; i++) {
      const perturbedText = this.perturbText(text);
      samples.push(perturbedText);
    }

    return samples;
  }

  private perturbText(text: ProcessedText): ProcessedText {
    // Create a deep copy of the text
    const perturbed = JSON.parse(JSON.stringify(text));

    // Randomly modify some elements
    perturbed.elements.characters = perturbed.elements.characters.map(char => ({
      ...char,
      context: this.perturbContext(char.context),
    }));

    perturbed.elements.themes = perturbed.elements.themes.map(theme => ({
      ...theme,
      context: this.perturbContext(theme.context),
    }));

    return perturbed;
  }

  private perturbContext(context: string): string {
    // Randomly modify the context while preserving basic structure
    const words = context.split(' ');
    const perturbedWords = words.map(word =>
      Math.random() < 0.2 ? this.getRandomSynonym(word) : word
    );
    return perturbedWords.join(' ');
  }

  private getRandomSynonym(word: string): string {
    // This would use a thesaurus or word embedding to find synonyms
    // For now, return the original word
    return word;
  }

  private generateBaseline(text: ProcessedText): ProcessedText {
    // Create an empty or minimal version of the input
    return {
      elements: {
        characters: text.elements.characters.map(char => ({
          ...char,
          context: '',
        })),
        themes: text.elements.themes.map(theme => ({
          ...theme,
          context: '',
        })),
        plotDynamics: [],
        storymind: [],
      },
      temporalFlow: {
        stages: [],
      },
      metrics: {
        coherence: 0,
        tension: 0,
        pacing: 0,
      },
    };
  }

  private interpolateInputs(
    baseline: ProcessedText,
    target: ProcessedText,
    alpha: number
  ): ProcessedText {
    // Interpolate between baseline and target inputs
    return {
      elements: {
        characters: target.elements.characters.map((char, i) => ({
          ...char,
          context: this.interpolateString(
            baseline.elements.characters[i].context,
            char.context,
            alpha
          ),
        })),
        themes: target.elements.themes.map((theme, i) => ({
          ...theme,
          context: this.interpolateString(
            baseline.elements.themes[i].context,
            theme.context,
            alpha
          ),
        })),
        plotDynamics: [],
        storymind: [],
      },
      temporalFlow: {
        stages: [],
      },
      metrics: {
        coherence:
          baseline.metrics.coherence +
          (target.metrics.coherence - baseline.metrics.coherence) * alpha,
        tension:
          baseline.metrics.tension + (target.metrics.tension - baseline.metrics.tension) * alpha,
        pacing: baseline.metrics.pacing + (target.metrics.pacing - baseline.metrics.pacing) * alpha,
      },
    };
  }

  private interpolateString(start: string, end: string, alpha: number): string {
    // Simple string interpolation by length
    const targetLength = Math.floor(start.length + (end.length - start.length) * alpha);
    return end.slice(0, targetLength);
  }

  private accumulateGradients(
    features: Record<string, number>,
    text: ProcessedText,
    predictions: any,
    alpha: number
  ) {
    // Accumulate gradients for each feature
    text.elements.characters.forEach((char, index) => {
      const key = `character_${index}`;
      features[key] = (features[key] || 0) + this.calculateGradient(char, predictions, alpha);
    });

    text.elements.themes.forEach((theme, index) => {
      const key = `theme_${index}`;
      features[key] = (features[key] || 0) + this.calculateGradient(theme, predictions, alpha);
    });
  }

  private calculateGradient(feature: any, predictions: any, alpha: number): number {
    // Calculate gradient for a single feature at the current step
    const prediction =
      predictions.characters.find(p => p.label === feature.text)?.confidence ||
      predictions.themes.find(p => p.label === feature.text)?.confidence ||
      0;
    return prediction * alpha;
  }

  private scaleGradients(
    features: Record<string, number>,
    text: ProcessedText,
    baseline: ProcessedText
  ) {
    // Scale gradients by the difference between input and baseline
    Object.keys(features).forEach(key => {
      const scaleFactor = this.calculateScaleFactor(text, baseline, key);
      features[key] *= scaleFactor;
    });
  }

  private calculateScaleFactor(
    text: ProcessedText,
    baseline: ProcessedText,
    featureKey: string
  ): number {
    // Calculate scale factor based on feature type
    if (featureKey.startsWith('character_')) {
      const index = parseInt(featureKey.split('_')[1]);
      return (
        text.elements.characters[index].context.length -
        baseline.elements.characters[index].context.length
      );
    } else if (featureKey.startsWith('theme_')) {
      const index = parseInt(featureKey.split('_')[1]);
      return (
        text.elements.themes[index].context.length - baseline.elements.themes[index].context.length
      );
    }
    return 1;
  }

  private calculateVariantMetrics(predictions: any[], testSet: ProcessedText[]) {
    let totalCorrect = 0;
    const totalPredictions = predictions.length;

    predictions.forEach((prediction, index) => {
      const actual = testSet[index];

      // Check character predictions
      prediction.characters.forEach(char => {
        if (actual.elements.characters.some(c => c.text === char.label && c.type === char.type)) {
          totalCorrect++;
        }
      });

      // Check theme predictions
      prediction.themes.forEach(theme => {
        if (actual.elements.themes.some(t => t.text === theme.label)) {
          totalCorrect++;
        }
      });
    });

    return {
      accuracy: totalCorrect / (totalPredictions * 2), // Multiply by 2 because we count both characters and themes
    };
  }

  private calculateStatisticalSignificance(
    variantPerformance: Array<{
      variant: string;
      metrics: { accuracy: number; improvement: number };
    }>
  ) {
    if (variantPerformance.length < 2) {
      return 1.0; // No significance with single variant
    }

    const baseline = variantPerformance[0].metrics.accuracy;
    const variants = variantPerformance.slice(1);

    // Perform t-test for each variant against baseline
    const pValues = variants.map(variant => {
      const tScore =
        Math.abs(variant.metrics.accuracy - baseline) /
        Math.sqrt(
          (variant.metrics.accuracy * (1 - variant.metrics.accuracy)) /
            this.config.abTesting.testSize
        );

      // Convert t-score to p-value (simplified)
      return 1 - Math.min(0.99, Math.abs(Math.tanh(tScore)));
    });

    // Return minimum p-value across all variants
    return Math.min(...pValues);
  }

  async getEvaluationMetrics(): Promise<EvaluationMetrics | null> {
    return this.metrics;
  }

  isModelEvaluating(): boolean {
    return this.isEvaluating;
  }

  updateConfig(config: Partial<EvaluationConfig>): void {
    this.config = {
      ...this.config,
      ...config,
    };
    this.metrics = null;
  }

  async cleanup(): Promise<void> {
    try {
      // Save current model state before cleanup
      if (this.modelState.currentVariant) {
        await this.saveModelState(this.modelState.currentVariant);
      }

      // Clean up model resources
      await dramaticaModel.dispose();

      // Reset model state
      this.modelState = {
        isInitialized: false,
        currentVariant: null,
        savedStates: new Map(),
        lastTrainingTime: 0,
        performance: {
          inferenceTime: 0,
          memoryUsage: 0,
          batchSize: 0,
        },
      };

      // Clean up other resources
      this.metrics = null;
      this.isEvaluating = false;

      this.emit('cleanup_complete');
    } catch (error) {
      this.emit('cleanup_error', error);
      throw error;
    }
  }
}

export const modelEvaluator = new ModelEvaluator();
export default ModelEvaluator;
