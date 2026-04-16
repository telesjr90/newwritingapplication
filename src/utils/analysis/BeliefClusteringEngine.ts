import { BeliefNode, BeliefRelation } from '@/utils/analysis/types/belief';
import * as tf from '@tensorflow/tfjs';
import { BeliefEmbedding } from '@/utils/analysis/types';

interface ClusterConfig {
  minClusters: number;
  maxClusters: number;
  convergenceThreshold: number;
  maxIterations: number;
  distanceMetric: 'euclidean' | 'cosine' | 'manhattan';
}

interface ClusterResult {
  clusters: Map<number, BeliefNode[]>;
  centroids: number[][];
  metrics: {
    silhouetteScore: number;
    inertia: number;
    clusterSizes: number[];
  };
}

export class BeliefClusteringEngine {
  private readonly config: ClusterConfig;
  private embeddings: BeliefEmbedding[] = [];

  constructor(config: Partial<ClusterConfig> = {}) {
    this.config = {
      minClusters: 2,
      maxClusters: 10,
      convergenceThreshold: 0.001,
      maxIterations: 100,
      distanceMetric: 'euclidean',
      ...config
    };
  }

  async clusterBeliefs(
    beliefs: BeliefNode[],
    relations: BeliefRelation[]
  ): Promise<ClusterResult> {
    // Generate embeddings for beliefs
    this.embeddings = await this.generateEmbeddings(beliefs, relations);
    
    // Convert embeddings to tensor
    const data = tf.tensor2d(
      this.embeddings.map(e => e.vector)
    );

    // Find optimal number of clusters using elbow method
    const optimalClusters = await this.findOptimalClusters(data);

    // Perform k-means clustering
    const { centroids, assignments } = await this.kMeansClustering(
      data,
      optimalClusters
    );

    // Group beliefs by cluster
    const clusters = new Map<number, BeliefNode[]>();
    assignments.forEach((cluster, idx) => {
      const existing = clusters.get(cluster) || [];
      clusters.set(cluster, [...existing, beliefs[idx]]);
    });

    // Calculate clustering metrics
    const metrics = await this.calculateClusteringMetrics(
      data,
      assignments,
      centroids
    );

    return {
      clusters,
      centroids: await centroids.array() as number[][],
      metrics
    };
  }

  private async findOptimalClusters(data: tf.Tensor2D): Promise<number> {
    const inertias: number[] = [];

    // Calculate inertia for different numbers of clusters
    for (let k = this.config.minClusters; k <= this.config.maxClusters; k++) {
      const { centroids, assignments } = await this.kMeansClustering(data, k);
      const inertia = await this.calculateInertia(data, assignments, centroids);
      inertias.push(inertia);
    }

    // Find elbow point using second derivative
    const elbowPoint = this.findElbowPoint(inertias);
    return elbowPoint + this.config.minClusters;
  }

  private async kMeansClustering(
    data: tf.Tensor2D,
    k: number
  ): Promise<{ centroids: tf.Tensor2D; assignments: number[] }> {
    return tf.tidy(() => {
      // Initialize centroids randomly
      const numPoints = data.shape[0];
      const indices = tf.randomUniform([k], 0, numPoints, 'int32');
      let centroids = tf.gather(data, indices);
      let oldCentroids: tf.Tensor2D;
      let iterations = 0;

      do {
        oldCentroids = centroids.clone();

        // Assign points to nearest centroid
        const distances = this.calculateDistances(data, centroids);
        const assignments = distances.argMin(1);

        // Update centroids
        const newCentroids: number[][] = [];
        for (let i = 0; i < k; i++) {
          const mask = assignments.equal(tf.scalar(i));
          const cluster = data.mul(mask.expandDims(1));
          const sum = cluster.sum(0);
          const count = mask.sum();
          const centroid = sum.div(count);
          newCentroids.push(centroid.arraySync());
        }
        centroids = tf.tensor2d(newCentroids);

        iterations++;
      } while (
        !this.hasConverged(oldCentroids, centroids) &&
        iterations < this.config.maxIterations
      );

      const finalAssignments = this.calculateDistances(data, centroids)
        .argMin(1)
        .arraySync() as number[];

      return {
        centroids,
        assignments: finalAssignments
      };
    });
  }

  private calculateDistances(
    points: tf.Tensor2D,
    centroids: tf.Tensor2D
  ): tf.Tensor2D {
    switch (this.config.distanceMetric) {
      case 'cosine':
        return this.cosineDistance(points, centroids);
      case 'manhattan':
        return this.manhattanDistance(points, centroids);
      default:
        return this.euclideanDistance(points, centroids);
    }
  }

  private euclideanDistance(
    points: tf.Tensor2D,
    centroids: tf.Tensor2D
  ): tf.Tensor2D {
    return tf.tidy(() => {
      const expanded = points.expandDims(1);
      const differences = expanded.sub(centroids);
      return differences.square().sum(-1).sqrt();
    });
  }

  private cosineDistance(
    points: tf.Tensor2D,
    centroids: tf.Tensor2D
  ): tf.Tensor2D {
    return tf.tidy(() => {
      const pointsNorm = points.norm('euclidean', 1, true);
      const centroidsNorm = centroids.norm('euclidean', 1, true);
      const normalized = points.div(pointsNorm).matMul(
        centroids.div(centroidsNorm).transpose()
      );
      return normalized.mul(-1).add(1);
    });
  }

  private manhattanDistance(
    points: tf.Tensor2D,
    centroids: tf.Tensor2D
  ): tf.Tensor2D {
    return tf.tidy(() => {
      const expanded = points.expandDims(1);
      const differences = expanded.sub(centroids);
      return differences.abs().sum(-1);
    });
  }

  private hasConverged(
    oldCentroids: tf.Tensor2D,
    newCentroids: tf.Tensor2D
  ): boolean {
    const distance = oldCentroids.sub(newCentroids).norm().dataSync()[0];
    return distance < this.config.convergenceThreshold;
  }

  private findElbowPoint(inertias: number[]): number {
    // Calculate second derivative
    const derivatives: number[] = [];
    for (let i = 1; i < inertias.length - 1; i++) {
      const secondDerivative = (
        inertias[i + 1] - 2 * inertias[i] + inertias[i - 1]
      );
      derivatives.push(Math.abs(secondDerivative));
    }

    // Find point with maximum second derivative
    return derivatives.indexOf(Math.max(...derivatives));
  }

  private async calculateClusteringMetrics(
    data: tf.Tensor2D,
    assignments: number[],
    centroids: tf.Tensor2D
  ): Promise<ClusterResult['metrics']> {
    const inertia = await this.calculateInertia(data, assignments, centroids);
    const silhouetteScore = await this.calculateSilhouetteScore(
      data,
      assignments
    );
    const clusterSizes = this.calculateClusterSizes(assignments);

    return {
      silhouetteScore,
      inertia,
      clusterSizes
    };
  }

  private async calculateInertia(
    data: tf.Tensor2D,
    assignments: number[],
    centroids: tf.Tensor2D
  ): Promise<number> {
    return tf.tidy(() => {
      const distances = this.calculateDistances(data, centroids);
      const minDistances = distances.min(1);
      return minDistances.sum().dataSync()[0];
    });
  }

  private async calculateSilhouetteScore(
    data: tf.Tensor2D,
    assignments: number[]
  ): Promise<number> {
    // Implementation of silhouette score calculation
    // This is computationally expensive for large datasets
    return 0.0; // Placeholder
  }

  private calculateClusterSizes(assignments: number[]): number[] {
    const sizes: number[] = [];
    const counts = new Map<number, number>();
    
    assignments.forEach(cluster => {
      counts.set(cluster, (counts.get(cluster) || 0) + 1);
    });

    for (let i = 0; i < counts.size; i++) {
      sizes.push(counts.get(i) || 0);
    }

    return sizes;
  }

  private async generateEmbeddings(
    beliefs: BeliefNode[],
    relations: BeliefRelation[]
  ): Promise<BeliefEmbedding[]> {
    // Reuse embedding generation logic from PatternRecognitionModel
    // This ensures consistency in how beliefs are represented
    return beliefs.map(belief => ({
      id: belief.id,
      vector: this.generateBeliefVector(belief, relations),
      metadata: {
        strength: belief.strength,
        type: belief.type,
        context: belief.context
      }
    }));
  }

  private generateBeliefVector(
    belief: BeliefNode,
    relations: BeliefRelation[]
  ): number[] {
    const relatedBeliefs = relations.filter(
      r => r.sourceId === belief.id || r.targetId === belief.id
    );

    return [
      belief.strength,
      this.encodeBeliefType(belief.type),
      this.encodeContext(belief.context),
      relatedBeliefs.length,
      ...this.calculateRelationMetrics(belief, relatedBeliefs)
    ];
  }

  private encodeBeliefType(type: string): number {
    const types = ['value', 'belief', 'attitude'];
    return types.indexOf(type) / (types.length - 1);
  }

  private encodeContext(context: string): number {
    const contexts = ['personal', 'professional', 'social', 'cultural'];
    return contexts.indexOf(context) / (contexts.length - 1);
  }

  private calculateRelationMetrics(
    belief: BeliefNode,
    relations: BeliefRelation[]
  ): number[] {
    const supportCount = relations.filter(r => r.type === 'supports').length;
    const contradictCount = relations.filter(r => r.type === 'contradicts').length;
    const influenceCount = relations.filter(r => r.type === 'influences').length;

    return [
      supportCount / relations.length || 0,
      contradictCount / relations.length || 0,
      influenceCount / relations.length || 0
    ];
  }
} 
