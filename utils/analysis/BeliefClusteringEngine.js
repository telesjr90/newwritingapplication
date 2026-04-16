"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.BeliefClusteringEngine = void 0;
const tf = __importStar(require("@tensorflow/tfjs"));
class BeliefClusteringEngine {
    constructor(config = {}) {
        this.embeddings = [];
        this.config = {
            minClusters: 2,
            maxClusters: 10,
            convergenceThreshold: 0.001,
            maxIterations: 100,
            distanceMetric: 'euclidean',
            ...config
        };
    }
    async clusterBeliefs(beliefs, relations) {
        // Generate embeddings for beliefs
        this.embeddings = await this.generateEmbeddings(beliefs, relations);
        // Convert embeddings to tensor
        const data = tf.tensor2d(this.embeddings.map(e => e.vector));
        // Find optimal number of clusters using elbow method
        const optimalClusters = await this.findOptimalClusters(data);
        // Perform k-means clustering
        const { centroids, assignments } = await this.kMeansClustering(data, optimalClusters);
        // Group beliefs by cluster
        const clusters = new Map();
        assignments.forEach((cluster, idx) => {
            const existing = clusters.get(cluster) || [];
            clusters.set(cluster, [...existing, beliefs[idx]]);
        });
        // Calculate clustering metrics
        const metrics = await this.calculateClusteringMetrics(data, assignments, centroids);
        return {
            clusters,
            centroids: await centroids.array(),
            metrics
        };
    }
    async findOptimalClusters(data) {
        const inertias = [];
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
    async kMeansClustering(data, k) {
        return tf.tidy(() => {
            // Initialize centroids randomly
            const numPoints = data.shape[0];
            const indices = tf.randomUniform([k], 0, numPoints, 'int32');
            let centroids = tf.gather(data, indices);
            let oldCentroids;
            let iterations = 0;
            do {
                oldCentroids = centroids.clone();
                // Assign points to nearest centroid
                const distances = this.calculateDistances(data, centroids);
                const assignments = distances.argMin(1);
                // Update centroids
                const newCentroids = [];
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
            } while (!this.hasConverged(oldCentroids, centroids) &&
                iterations < this.config.maxIterations);
            const finalAssignments = this.calculateDistances(data, centroids)
                .argMin(1)
                .arraySync();
            return {
                centroids,
                assignments: finalAssignments
            };
        });
    }
    calculateDistances(points, centroids) {
        switch (this.config.distanceMetric) {
            case 'cosine':
                return this.cosineDistance(points, centroids);
            case 'manhattan':
                return this.manhattanDistance(points, centroids);
            default:
                return this.euclideanDistance(points, centroids);
        }
    }
    euclideanDistance(points, centroids) {
        return tf.tidy(() => {
            const expanded = points.expandDims(1);
            const differences = expanded.sub(centroids);
            return differences.square().sum(-1).sqrt();
        });
    }
    cosineDistance(points, centroids) {
        return tf.tidy(() => {
            const pointsNorm = points.norm('euclidean', 1, true);
            const centroidsNorm = centroids.norm('euclidean', 1, true);
            const normalized = points.div(pointsNorm).matMul(centroids.div(centroidsNorm).transpose());
            return normalized.mul(-1).add(1);
        });
    }
    manhattanDistance(points, centroids) {
        return tf.tidy(() => {
            const expanded = points.expandDims(1);
            const differences = expanded.sub(centroids);
            return differences.abs().sum(-1);
        });
    }
    hasConverged(oldCentroids, newCentroids) {
        const distance = oldCentroids.sub(newCentroids).norm().dataSync()[0];
        return distance < this.config.convergenceThreshold;
    }
    findElbowPoint(inertias) {
        // Calculate second derivative
        const derivatives = [];
        for (let i = 1; i < inertias.length - 1; i++) {
            const secondDerivative = (inertias[i + 1] - 2 * inertias[i] + inertias[i - 1]);
            derivatives.push(Math.abs(secondDerivative));
        }
        // Find point with maximum second derivative
        return derivatives.indexOf(Math.max(...derivatives));
    }
    async calculateClusteringMetrics(data, assignments, centroids) {
        const inertia = await this.calculateInertia(data, assignments, centroids);
        const silhouetteScore = await this.calculateSilhouetteScore(data, assignments);
        const clusterSizes = this.calculateClusterSizes(assignments);
        return {
            silhouetteScore,
            inertia,
            clusterSizes
        };
    }
    async calculateInertia(data, assignments, centroids) {
        return tf.tidy(() => {
            const distances = this.calculateDistances(data, centroids);
            const minDistances = distances.min(1);
            return minDistances.sum().dataSync()[0];
        });
    }
    async calculateSilhouetteScore(data, assignments) {
        // Implementation of silhouette score calculation
        // This is computationally expensive for large datasets
        return 0.0; // Placeholder
    }
    calculateClusterSizes(assignments) {
        const sizes = [];
        const counts = new Map();
        assignments.forEach(cluster => {
            counts.set(cluster, (counts.get(cluster) || 0) + 1);
        });
        for (let i = 0; i < counts.size; i++) {
            sizes.push(counts.get(i) || 0);
        }
        return sizes;
    }
    async generateEmbeddings(beliefs, relations) {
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
    generateBeliefVector(belief, relations) {
        const relatedBeliefs = relations.filter(r => r.sourceId === belief.id || r.targetId === belief.id);
        return [
            belief.strength,
            this.encodeBeliefType(belief.type),
            this.encodeContext(belief.context),
            relatedBeliefs.length,
            ...this.calculateRelationMetrics(belief, relatedBeliefs)
        ];
    }
    encodeBeliefType(type) {
        const types = ['value', 'belief', 'attitude'];
        return types.indexOf(type) / (types.length - 1);
    }
    encodeContext(context) {
        const contexts = ['personal', 'professional', 'social', 'cultural'];
        return contexts.indexOf(context) / (contexts.length - 1);
    }
    calculateRelationMetrics(belief, relations) {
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
exports.BeliefClusteringEngine = BeliefClusteringEngine;
