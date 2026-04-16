import { BeliefNode, BeliefRelation } from '@/utils/analysis/types/belief';
import * as tf from '@tensorflow/tfjs';
import { BeliefEmbedding } from '@/utils/analysis/types';

interface AnomalyConfig {
  sensitivityThreshold: number;
  windowSize: number;
  minSamples: number;
  detectionMethods: {
    statistical: boolean;
    isolation: boolean;
    autoencoder: boolean;
  };
}

interface AnomalyResult {
  anomalies: Map<string, AnomalyInfo>;
  statistics: {
    totalAnomalies: number;
    anomalyTypes: Record<string, number>;
    confidence: number;
  };
  recommendations: AnomalyRecommendation[];
}

interface AnomalyInfo {
  type: 'structural' | 'temporal' | 'semantic' | 'relational';
  severity: number;
  confidence: number;
  context: string;
  timestamp: number;
}

interface AnomalyRecommendation {
  nodeId: string;
  action: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  explanation: string;
}

export class AnomalyDetector {
  private readonly config: AnomalyConfig;
  private autoencoder: tf.LayersModel | null = null;
  private normalPatterns: Map<string, number[]> = new Map();

  constructor(config: Partial<AnomalyConfig> = {}) {
    this.config = {
      sensitivityThreshold: 0.85,
      windowSize: 10,
      minSamples: 50,
      detectionMethods: {
        statistical: true,
        isolation: true,
        autoencoder: true
      },
      ...config
    };
  }

  async initialize(): Promise<void> {
    if (this.config.detectionMethods.autoencoder) {
      await this.initializeAutoencoder();
    }
  }

  async detectAnomalies(
    beliefs: BeliefNode[],
    relations: BeliefRelation[],
    historicalData: Map<string, BeliefNode[]>
  ): Promise<AnomalyResult> {
    const anomalies = new Map<string, AnomalyInfo>();
    const recommendations: AnomalyRecommendation[] = [];

    // Detect structural anomalies
    const structuralAnomalies = await this.detectStructuralAnomalies(
      beliefs,
      relations
    );
    structuralAnomalies.forEach((info, id) => anomalies.set(id, info));

    // Detect temporal anomalies
    const temporalAnomalies = await this.detectTemporalAnomalies(
      beliefs,
      historicalData
    );
    temporalAnomalies.forEach((info, id) => anomalies.set(id, info));

    // Detect semantic anomalies
    const semanticAnomalies = await this.detectSemanticAnomalies(
      beliefs,
      relations
    );
    semanticAnomalies.forEach((info, id) => anomalies.set(id, info));

    // Generate recommendations
    anomalies.forEach((info, nodeId) => {
      recommendations.push(...this.generateRecommendations(nodeId, info));
    });

    return {
      anomalies,
      statistics: this.calculateStatistics(anomalies),
      recommendations
    };
  }

  private async detectStructuralAnomalies(
    beliefs: BeliefNode[],
    relations: BeliefRelation[]
  ): Promise<Map<string, AnomalyInfo>> {
    const anomalies = new Map<string, AnomalyInfo>();
    const relationCounts = new Map<string, number>();

    // Calculate relation distribution
    beliefs.forEach(belief => {
      const count = relations.filter(
        r => r.sourceId === belief.id || r.targetId === belief.id
      ).length;
      relationCounts.set(belief.id, count);
    });

    // Calculate statistical measures
    const counts = Array.from(relationCounts.values());
    const mean = counts.reduce((sum, c) => sum + c, 0) / counts.length;
    const stdDev = Math.sqrt(
      counts.reduce((sum, c) => sum + Math.pow(c - mean, 2), 0) / counts.length
    );

    // Detect outliers
    relationCounts.forEach((count, id) => {
      const zScore = Math.abs(count - mean) / stdDev;
      if (zScore > this.config.sensitivityThreshold) {
        anomalies.set(id, {
          type: 'structural',
          severity: zScore / 2,
          confidence: this.calculateConfidence(zScore),
          context: `Unusual number of relations: ${count} (z-score: ${zScore.toFixed(2)})`,
          timestamp: Date.now()
        });
      }
    });

    return anomalies;
  }

  private async detectTemporalAnomalies(
    beliefs: BeliefNode[],
    historicalData: Map<string, BeliefNode[]>
  ): Promise<Map<string, AnomalyInfo>> {
    const anomalies = new Map<string, AnomalyInfo>();

    beliefs.forEach(belief => {
      const history = historicalData.get(belief.id) || [];
      if (history.length < this.config.minSamples) {return;}

      const recentChanges = this.calculateRecentChanges(history);
      const volatility = this.calculateVolatility(recentChanges);

      if (volatility > this.config.sensitivityThreshold) {
        anomalies.set(belief.id, {
          type: 'temporal',
          severity: volatility,
          confidence: this.calculateConfidence(volatility),
          context: `High belief volatility: ${volatility.toFixed(2)}`,
          timestamp: Date.now()
        });
      }
    });

    return anomalies;
  }

  private async detectSemanticAnomalies(
    beliefs: BeliefNode[],
    relations: BeliefRelation[]
  ): Promise<Map<string, AnomalyInfo>> {
    const anomalies = new Map<string, AnomalyInfo>();

    if (this.config.detectionMethods.autoencoder && this.autoencoder) {
      const embeddings = await this.generateEmbeddings(beliefs, relations);
      const reconstructionErrors = await this.calculateReconstructionErrors(
        embeddings
      );

      reconstructionErrors.forEach((error, idx) => {
        if (error > this.config.sensitivityThreshold) {
          anomalies.set(beliefs[idx].id, {
            type: 'semantic',
            severity: error,
            confidence: this.calculateConfidence(error),
            context: `Unusual belief pattern: reconstruction error ${error.toFixed(2)}`,
            timestamp: Date.now()
          });
        }
      });
    }

    return anomalies;
  }

  private async initializeAutoencoder(): Promise<void> {
    const model = tf.sequential();

    // Encoder
    model.add(tf.layers.dense({
      units: 32,
      activation: 'relu',
      inputShape: [this.getInputDimension()]
    }));
    model.add(tf.layers.dense({
      units: 16,
      activation: 'relu'
    }));
    model.add(tf.layers.dense({
      units: 8,
      activation: 'relu'
    }));

    // Decoder
    model.add(tf.layers.dense({
      units: 16,
      activation: 'relu'
    }));
    model.add(tf.layers.dense({
      units: 32,
      activation: 'relu'
    }));
    model.add(tf.layers.dense({
      units: this.getInputDimension(),
      activation: 'sigmoid'
    }));

    model.compile({
      optimizer: tf.train.adam(),
      loss: 'meanSquaredError'
    });

    this.autoencoder = model;
  }

  private async calculateReconstructionErrors(
    embeddings: BeliefEmbedding[]
  ): Promise<number[]> {
    const inputTensor = tf.tensor2d(
      embeddings.map(e => e.vector)
    );

    const reconstructed = this.autoencoder!.predict(inputTensor) as tf.Tensor;
    const errors = tf.sub(inputTensor, reconstructed);
    const squaredErrors = tf.sum(tf.square(errors), 1);

    return Array.from(await squaredErrors.data());
  }

  private generateRecommendations(
    nodeId: string,
    anomaly: AnomalyInfo
  ): AnomalyRecommendation[] {
    const recommendations: AnomalyRecommendation[] = [];

    switch (anomaly.type) {
      case 'structural':
        recommendations.push({
          nodeId,
          action: 'Review belief connections',
          priority: this.getPriority(anomaly.severity),
          explanation: 'Unusual number of connections detected'
        });
        break;
      case 'temporal':
        recommendations.push({
          nodeId,
          action: 'Monitor belief stability',
          priority: this.getPriority(anomaly.severity),
          explanation: 'Significant changes in belief strength observed'
        });
        break;
      case 'semantic':
        recommendations.push({
          nodeId,
          action: 'Validate belief consistency',
          priority: this.getPriority(anomaly.severity),
          explanation: 'Unusual belief pattern detected'
        });
        break;
    }

    return recommendations;
  }

  private calculateStatistics(
    anomalies: Map<string, AnomalyInfo>
  ): AnomalyResult['statistics'] {
    const typeCount: Record<string, number> = {
      structural: 0,
      temporal: 0,
      semantic: 0,
      relational: 0
    };

    let totalConfidence = 0;
    anomalies.forEach(info => {
      typeCount[info.type]++;
      totalConfidence += info.confidence;
    });

    return {
      totalAnomalies: anomalies.size,
      anomalyTypes: typeCount,
      confidence: totalConfidence / (anomalies.size || 1)
    };
  }

  private calculateConfidence(score: number): number {
    return 1 / (1 + Math.exp(-10 * (score - this.config.sensitivityThreshold)));
  }

  private getPriority(severity: number): AnomalyRecommendation['priority'] {
    if (severity > 0.8) {return 'HIGH';}
    if (severity > 0.5) {return 'MEDIUM';}
    return 'LOW';
  }

  private getInputDimension(): number {
    return 10; // Adjust based on belief embedding size
  }

  private calculateRecentChanges(history: BeliefNode[]): number[] {
    const changes: number[] = [];
    for (let i = 1; i < history.length; i++) {
      changes.push(Math.abs(history[i].strength - history[i - 1].strength));
    }
    return changes;
  }

  private calculateVolatility(changes: number[]): number {
    if (changes.length === 0) {return 0;}
    const mean = changes.reduce((sum, c) => sum + c, 0) / changes.length;
    const variance = changes.reduce(
      (sum, c) => sum + Math.pow(c - mean, 2),
      0
    ) / changes.length;
    return Math.sqrt(variance);
  }
} 
