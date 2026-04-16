"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TestDataGenerator = void 0;
class TestDataGenerator {
    static generateDomain(id, complexity = Math.random()) {
        return {
            id,
            name: `Domain ${id}`,
            type: this.domainTypes[Math.floor(Math.random() * this.domainTypes.length)],
            attributes: {
                complexity,
                stability: 0.5 + Math.random() * 0.5
            },
            relationships: [],
            metrics: {
                stability: 0.5 + Math.random() * 0.5,
                cohesion: 0.5 + Math.random() * 0.5,
                coupling: Math.random() * 0.5,
                complexity,
                coverage: 0.7 + Math.random() * 0.3
            }
        };
    }
    static generateProcess(id, parentIds = []) {
        return {
            id,
            name: `Process ${id}`,
            type: this.processTypes[Math.floor(Math.random() * this.processTypes.length)],
            parentIds,
            attributes: {
                duration: Math.floor(Math.random() * 500),
                complexity: Math.random()
            }
        };
    }
    static generateProcessEdge(source, target) {
        return {
            source,
            target,
            type: 'flow',
            attributes: {
                latency: Math.floor(Math.random() * 200),
                reliability: 0.8 + Math.random() * 0.2
            }
        };
    }
    static generateBelief(id) {
        return {
            id,
            name: `Belief ${id}`,
            type: this.beliefTypes[Math.floor(Math.random() * this.beliefTypes.length)],
            certainty: 0.6 + Math.random() * 0.4,
            influence: 0.6 + Math.random() * 0.4,
            attributes: {
                priority: Math.random() > 0.5 ? 'high' : 'medium',
                impact: Math.random() > 0.5 ? 'critical' : 'important'
            }
        };
    }
    static generateBeliefEdge(source, target) {
        return {
            source,
            target,
            strength: 0.6 + Math.random() * 0.4,
            type: 'supports',
            attributes: {
                confidence: 0.7 + Math.random() * 0.3,
                evidence: Math.random() > 0.5 ? 'strong' : 'moderate'
            }
        };
    }
    static generateLargeDataset(domainCount = 100, processCount = 20, beliefCount = 15) {
        const domains = [];
        const processes = [];
        const processEdges = [];
        const beliefs = [];
        const beliefEdges = [];
        // Generate domains
        for (let i = 1; i <= domainCount; i++) {
            domains.push(this.generateDomain(`d${i}`));
        }
        // Add relationships between domains
        domains.forEach(domain => {
            const relationshipCount = Math.floor(Math.random() * 3) + 1;
            for (let i = 0; i < relationshipCount; i++) {
                const targetId = domains[Math.floor(Math.random() * domains.length)].id;
                if (targetId !== domain.id && !domain.relationships.includes(targetId)) {
                    domain.relationships.push(targetId);
                }
            }
        });
        // Generate processes and edges
        for (let i = 1; i <= processCount; i++) {
            const parentCount = Math.floor(Math.random() * 2);
            const parentIds = Array.from({ length: parentCount }, () => `p${Math.floor(Math.random() * i) + 1}`);
            processes.push(this.generateProcess(`p${i}`, parentIds));
        }
        // Generate process edges
        processes.forEach(process => {
            if (process.parentIds.length > 0) {
                process.parentIds.forEach(parentId => {
                    processEdges.push(this.generateProcessEdge(parentId, process.id));
                });
            }
        });
        // Generate beliefs and edges
        for (let i = 1; i <= beliefCount; i++) {
            beliefs.push(this.generateBelief(`b${i}`));
        }
        // Generate belief edges
        beliefs.forEach((belief, index) => {
            if (index > 0) {
                const targetIndex = Math.floor(Math.random() * index);
                beliefEdges.push(this.generateBeliefEdge(beliefs[targetIndex].id, belief.id));
            }
        });
        return {
            domains,
            processes,
            processEdges,
            beliefs,
            beliefEdges
        };
    }
}
exports.TestDataGenerator = TestDataGenerator;
TestDataGenerator.domainTypes = ['core', 'security', 'feature', 'infrastructure', 'integration'];
TestDataGenerator.processTypes = ['workflow', 'task', 'event', 'decision', 'gateway'];
TestDataGenerator.beliefTypes = ['core', 'principle', 'assumption', 'constraint', 'requirement'];
