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
exports.AnomalyDetector = void 0;
const tf = __importStar(require("@tensorflow/tfjs"));
class AnomalyDetector {
    constructor(config = {}) {
        this.autoencoder = null;
        this.normalPatterns = new Map();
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
    async initialize() {
        if (this.config.detectionMethods.autoencoder) {
            await this.initializeAutoencoder();
        }
    }
    async detectAnomalies(beliefs, relations, historicalData) {
        const anomalies = new Map();
        const recommendations = [];
        // Detect structural anomalies
        const structuralAnomalies = await this.detectStructuralAnomalies(beliefs, relations);
        structuralAnomalies.forEach((info, id) => anomalies.set(id, info));
        // Detect temporal anomalies
        const temporalAnomalies = await this.detectTemporalAnomalies(beliefs, historicalData);
        temporalAnomalies.forEach((info, id) => anomalies.set(id, info));
        // Detect semantic anomalies
        const semanticAnomalies = await this.detectSemanticAnomalies(beliefs, relations);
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
    async detectStructuralAnomalies(beliefs, relations) {
        const anomalies = new Map();
        const relationCounts = new Map();
        // Calculate relation distribution
        beliefs.forEach(belief => {
            const count = relations.filter(r => r.sourceId === belief.id || r.targetId === belief.id).length;
            relationCounts.set(belief.id, count);
        });
        // Calculate statistical measures
        const counts = Array.from(relationCounts.values());
        const mean = counts.reduce((sum, c) => sum + c, 0) / counts.length;
        const stdDev = Math.sqrt(counts.reduce((sum, c) => sum + Math.pow(c - mean, 2), 0) / counts.length);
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
    async detectTemporalAnomalies(beliefs, historicalData) {
        const anomalies = new Map();
        beliefs.forEach(belief => {
            const history = historicalData.get(belief.id) || [];
            if (history.length < this.config.minSamples)
                return;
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
    async detectSemanticAnomalies(beliefs, relations) {
        const anomalies = new Map();
        if (this.config.detectionMethods.autoencoder && this.autoencoder) {
            const embeddings = await this.generateEmbeddings(beliefs, relations);
            const reconstructionErrors = await this.calculateReconstructionErrors(embeddings);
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
    async initializeAutoencoder() {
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
    async calculateReconstructionErrors(embeddings) {
        const inputTensor = tf.tensor2d(embeddings.map(e => e.vector));
        const reconstructed = this.autoencoder.predict(inputTensor);
        const errors = tf.sub(inputTensor, reconstructed);
        const squaredErrors = tf.sum(tf.square(errors), 1);
        return Array.from(await squaredErrors.data());
    }
    generateRecommendations(nodeId, anomaly) {
        const recommendations = [];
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
    calculateStatistics(anomalies) {
        const typeCount = {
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
    calculateConfidence(score) {
        return 1 / (1 + Math.exp(-10 * (score - this.config.sensitivityThreshold)));
    }
    getPriority(severity) {
        if (severity > 0.8)
            return 'HIGH';
        if (severity > 0.5)
            return 'MEDIUM';
        return 'LOW';
    }
    getInputDimension() {
        return 10; // Adjust based on belief embedding size
    }
    calculateRecentChanges(history) {
        const changes = [];
        for (let i = 1; i < history.length; i++) {
            changes.push(Math.abs(history[i].strength - history[i - 1].strength));
        }
        return changes;
    }
    calculateVolatility(changes) {
        if (changes.length === 0)
            return 0;
        const mean = changes.reduce((sum, c) => sum + c, 0) / changes.length;
        const variance = changes.reduce((sum, c) => sum + Math.pow(c - mean, 2), 0) / changes.length;
        return Math.sqrt(variance);
    }
}
exports.AnomalyDetector = AnomalyDetector;
