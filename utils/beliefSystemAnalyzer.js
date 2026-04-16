"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BeliefSystemAnalyzer = void 0;
const processor_1 = require("./nlp/processor");
const analyzer_1 = require("./graph/analyzer");
const matcher_1 = require("./semantic/matcher");
class BeliefSystemAnalyzer {
    constructor() {
        this.nlpProcessor = new processor_1.NLPProcessor();
        this.graphAnalyzer = new analyzer_1.GraphAnalyzer();
        this.semanticMatcher = new matcher_1.SemanticMatcher();
    }
    async findConfirmationBias(nodes) {
        const biasPatterns = [];
        const semanticGroups = new Map();
        const threshold = 0.7;
        // Step 1: Create semantic embeddings for each belief
        const embeddings = await Promise.all(nodes.map(async (node) => ({
            id: node.id,
            embedding: await this.nlpProcessor.getEmbedding(node.content)
        })));
        // Step 2: Group beliefs by semantic similarity
        for (let i = 0; i < embeddings.length; i++) {
            const group = new Set();
            group.add(embeddings[i].id);
            for (let j = i + 1; j < embeddings.length; j++) {
                const similarity = await this.semanticMatcher.calculateSimilarity(embeddings[i].embedding, embeddings[j].embedding);
                if (similarity > threshold) {
                    group.add(embeddings[j].id);
                }
            }
            if (group.size > 1) {
                semanticGroups.set(embeddings[i].id, group);
            }
        }
        // Step 3: Analyze network structure within semantic groups
        for (const [rootId, group] of semanticGroups) {
            const subgraph = nodes.filter(node => group.has(node.id));
            const { density, clustering } = this.graphAnalyzer.analyzeSubgraph(subgraph);
            // Check for echo chamber characteristics
            if (density > 0.7 && clustering > 0.6) {
                const pattern = Array.from(group);
                biasPatterns.push(pattern);
            }
        }
        return biasPatterns;
    }
    async findContradictions(nodes) {
        const contradictions = [];
        const analyzed = new Set();
        // Step 1: Extract logical propositions
        const propositions = await Promise.all(nodes.map(async (node) => ({
            id: node.id,
            props: await this.nlpProcessor.extractPropositions(node.content)
        })));
        // Step 2: Build logical relationship graph
        const logicalGraph = this.graphAnalyzer.buildLogicalGraph(propositions);
        // Step 3: Find contradictory pairs
        for (const node of nodes) {
            if (analyzed.has(node.id))
                continue;
            const nodeProps = propositions.find(p => p.id === node.id)?.props || [];
            for (const connectedId of node.connections) {
                if (analyzed.has(connectedId))
                    continue;
                const connectedProps = propositions.find(p => p.id === connectedId)?.props || [];
                // Check for logical contradictions
                const contradictionFound = await this.checkLogicalContradiction(nodeProps, connectedProps, logicalGraph);
                if (contradictionFound) {
                    contradictions.push([node.id, connectedId]);
                    analyzed.add(node.id);
                    analyzed.add(connectedId);
                }
            }
        }
        return contradictions;
    }
    async checkLogicalContradiction(props1, props2, logicalGraph) {
        // Step 1: Direct contradiction check
        for (const prop1 of props1) {
            for (const prop2 of props2) {
                const areContradictory = await this.nlpProcessor.checkContradiction(prop1, prop2);
                if (areContradictory)
                    return true;
            }
        }
        // Step 2: Indirect contradiction through implications
        const implications1 = this.graphAnalyzer.findImplications(props1, logicalGraph);
        const implications2 = this.graphAnalyzer.findImplications(props2, logicalGraph);
        for (const imp1 of implications1) {
            for (const imp2 of implications2) {
                const areContradictory = await this.nlpProcessor.checkContradiction(imp1, imp2);
                if (areContradictory)
                    return true;
            }
        }
        return false;
    }
    calculateSystemCohesion(nodes) {
        if (nodes.length === 0)
            return 0;
        // Step 1: Calculate structural cohesion
        const structuralMetrics = this.graphAnalyzer.calculateStructuralMetrics(nodes);
        // Step 2: Calculate semantic cohesion
        const semanticCohesion = this.calculateSemanticCohesion(nodes);
        // Step 3: Calculate temporal stability
        const temporalStability = this.calculateTemporalStability(nodes);
        // Combine metrics with weighted average
        const weights = {
            structural: 0.4,
            semantic: 0.4,
            temporal: 0.2
        };
        return (weights.structural * structuralMetrics.cohesion +
            weights.semantic * semanticCohesion +
            weights.temporal * temporalStability);
    }
    calculateSemanticCohesion(nodes) {
        const semanticGroups = this.semanticMatcher.groupBySimilarity(nodes);
        const groupSizes = Array.from(semanticGroups.values()).map(g => g.size);
        // Calculate entropy-based cohesion
        const totalNodes = nodes.length;
        const entropy = groupSizes.reduce((acc, size) => {
            const p = size / totalNodes;
            return acc - (p * Math.log2(p));
        }, 0);
        // Normalize entropy to [0,1] range
        const maxEntropy = Math.log2(nodes.length);
        return 1 - (entropy / maxEntropy);
    }
    calculateTemporalStability(nodes) {
        // Implementation would track belief changes over time
        // For now, return a placeholder value
        return 0.8;
    }
}
exports.BeliefSystemAnalyzer = BeliefSystemAnalyzer;
