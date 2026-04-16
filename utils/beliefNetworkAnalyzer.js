"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BeliefNetworkAnalyzer = void 0;
class BeliefNetworkAnalyzer {
    constructor() {
        this.networkMetrics = new NetworkMetricsCalculator();
        this.propagationSimulator = new BeliefPropagationSimulator();
    }
    async constructNetwork(beliefs) {
        const nodes = this.createNodes(beliefs);
        const connections = await this.identifyConnections(nodes);
        return {
            nodes,
            connections,
            metrics: this.calculateMetrics(nodes, connections),
            dynamics: await this.analyzeDynamics(nodes, connections)
        };
    }
    createNodes(beliefs) {
        return beliefs.map(belief => ({
            id: belief.id,
            belief,
            strength: this.calculateBeliefStrength(belief),
            influence: this.calculateNodeInfluence(belief),
            connections: new Set()
        }));
    }
    async identifyConnections(nodes) {
        const connections = [];
        for (const node of nodes) {
            const relatedNodes = await this.findRelatedNodes(node, nodes);
            for (const related of relatedNodes) {
                connections.push({
                    source: node.id,
                    target: related.id,
                    strength: this.calculateConnectionStrength(node, related),
                    type: this.determineConnectionType(node, related),
                    influence: this.calculateConnectionInfluence(node, related)
                });
            }
        }
        return this.pruneWeakConnections(connections);
    }
    async analyzeDynamics(nodes, connections) {
        const propagationPatterns = await this.propagationSimulator
            .simulatePropagation(nodes, connections);
        return {
            changePatterns: this.identifyChangePatterns(propagationPatterns),
            propagationSpeed: this.calculatePropagationSpeed(propagationPatterns),
            resistancePoints: this.identifyResistancePoints(nodes, connections)
        };
    }
}
exports.BeliefNetworkAnalyzer = BeliefNetworkAnalyzer;
