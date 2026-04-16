"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TestDataGenerator = void 0;
const uuid_1 = require("uuid");
class TestDataGenerator {
    constructor() {
        this.beliefTypes = ['value', 'belief', 'attitude'];
        this.relationTypes = ['supports', 'contradicts', 'influences', 'depends_on'];
        this.contexts = ['personal', 'professional', 'social', 'cultural', 'political'];
    }
    generateBeliefs(count) {
        const beliefs = [];
        for (let i = 0; i < count; i++) {
            beliefs.push(this.generateBelief());
        }
        return beliefs;
    }
    generateRelations(beliefs, density) {
        const relations = [];
        const maxRelations = Math.floor(beliefs.length * beliefs.length * density);
        for (let i = 0; i < maxRelations; i++) {
            const source = beliefs[Math.floor(Math.random() * beliefs.length)];
            const target = beliefs[Math.floor(Math.random() * beliefs.length)];
            if (source.id !== target.id) {
                relations.push(this.generateRelation(source.id, target.id));
            }
        }
        return relations;
    }
    generateTimeSeriesData(pointCount, beliefCount) {
        const timePoints = [];
        const baseBeliefs = this.generateBeliefs(beliefCount);
        const baseRelations = this.generateRelations(baseBeliefs, 0.3);
        for (let i = 0; i < pointCount; i++) {
            const timestamp = Date.now() - (pointCount - i) * 24 * 60 * 60 * 1000; // Daily intervals
            const evolvedBeliefs = this.evolveBeliefs(baseBeliefs, i / pointCount);
            const evolvedRelations = this.evolveRelations(baseRelations, i / pointCount);
            timePoints.push({
                timestamp,
                beliefs: evolvedBeliefs,
                relations: evolvedRelations
            });
        }
        return timePoints;
    }
    generateRealTimeScenario(baseBeliefCount, operationCount) {
        const beliefs = this.generateBeliefs(baseBeliefCount);
        const relations = this.generateRelations(beliefs, 0.3);
        const operations = this.generateOperations(operationCount, beliefs, relations);
        return {
            beliefs,
            relations,
            operations
        };
    }
    generateBelief() {
        return {
            id: (0, uuid_1.v4)(),
            content: `Belief statement ${Math.random().toString(36).substring(7)}`,
            type: this.beliefTypes[Math.floor(Math.random() * this.beliefTypes.length)],
            strength: Math.random(),
            evidence: this.generateEvidence(),
            context: this.generateContext(),
            metadata: this.generateMetadata()
        };
    }
    generateRelation(sourceId, targetId) {
        return {
            id: (0, uuid_1.v4)(),
            sourceId,
            targetId,
            type: this.relationTypes[Math.floor(Math.random() * this.relationTypes.length)],
            strength: Math.random(),
            evidence: this.generateEvidence()
        };
    }
    generateEvidence() {
        const count = Math.floor(Math.random() * 3) + 1;
        return Array(count).fill(0).map(() => `Evidence ${Math.random().toString(36).substring(7)}`);
    }
    generateContext() {
        const count = Math.floor(Math.random() * 2) + 1;
        return Array(count).fill(0).map(() => this.contexts[Math.floor(Math.random() * this.contexts.length)]);
    }
    generateMetadata() {
        return {
            createdAt: Date.now() - Math.floor(Math.random() * 1000000),
            confidence: Math.random(),
            source: `Source ${Math.random().toString(36).substring(7)}`
        };
    }
    evolveBeliefs(beliefs, evolutionFactor) {
        return beliefs.map(belief => ({
            ...belief,
            strength: Math.min(1, belief.strength + (Math.random() - 0.5) * evolutionFactor),
            metadata: {
                ...belief.metadata,
                lastUpdated: Date.now()
            }
        }));
    }
    evolveRelations(relations, evolutionFactor) {
        return relations.map(relation => ({
            ...relation,
            strength: Math.min(1, relation.strength + (Math.random() - 0.5) * evolutionFactor)
        }));
    }
    generateOperations(count, beliefs, relations) {
        const operations = [];
        const operationTypes = ['BELIEF_ADDED', 'BELIEF_MODIFIED', 'BELIEF_REMOVED', 'RELATION_CHANGED'];
        for (let i = 0; i < count; i++) {
            const type = operationTypes[Math.floor(Math.random() * operationTypes.length)];
            operations.push({
                type,
                payload: this.generateOperationPayload(type, beliefs, relations),
                expectedLatency: 50 + Math.random() * 50 // 50-100ms
            });
        }
        return operations;
    }
    generateOperationPayload(type, beliefs, relations) {
        switch (type) {
            case 'BELIEF_ADDED':
                return {
                    beliefId: (0, uuid_1.v4)(),
                    changes: this.generateBelief()
                };
            case 'BELIEF_MODIFIED':
                return {
                    beliefId: beliefs[Math.floor(Math.random() * beliefs.length)].id,
                    changes: {
                        strength: Math.random(),
                        content: `Modified belief ${Math.random().toString(36).substring(7)}`
                    }
                };
            case 'BELIEF_REMOVED':
                return {
                    beliefId: beliefs[Math.floor(Math.random() * beliefs.length)].id
                };
            case 'RELATION_CHANGED':
                return {
                    relationId: relations[Math.floor(Math.random() * relations.length)].id,
                    changes: {
                        strength: Math.random(),
                        type: this.relationTypes[Math.floor(Math.random() * this.relationTypes.length)]
                    }
                };
            default:
                return {};
        }
    }
}
exports.TestDataGenerator = TestDataGenerator;
