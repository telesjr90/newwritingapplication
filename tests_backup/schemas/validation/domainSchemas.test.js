"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const domainSchemas_1 = require("../../../schemas/validation/domainSchemas");
const domain_1 = require("../../../types/domain");
describe('Domain Schemas', () => {
    describe('metrics schema', () => {
        it('validates valid metrics', () => {
            const validMetrics = {
                stability: 0.8,
                complexity: 0.5,
                coverage: 0.9
            };
            expect(domainSchemas_1.domainSchemas.metrics.validate(validMetrics).error).toBeUndefined();
        });
        it('rejects invalid metrics', () => {
            const invalidMetrics = {
                stability: 1.5,
                complexity: -0.5,
                coverage: 2
            };
            expect(domainSchemas_1.domainSchemas.metrics.validate(invalidMetrics).error).toBeDefined();
        });
    });
    describe('relationship schema', () => {
        it('validates valid relationships', () => {
            const validRelationship = {
                targetId: 'domain-123',
                type: domain_1.RelationshipType.DEPENDS,
                strength: 0.7
            };
            expect(domainSchemas_1.domainSchemas.relationship.validate(validRelationship).error).toBeUndefined();
        });
        it('rejects invalid relationship types', () => {
            const invalidRelationship = {
                targetId: 'domain-123',
                type: 'invalid-type',
                strength: 0.7
            };
            expect(domainSchemas_1.domainSchemas.relationship.validate(invalidRelationship).error).toBeDefined();
        });
    });
    describe('domain schema', () => {
        const validDomain = {
            id: 'domain-123',
            name: 'Test Domain',
            type: domain_1.DomainType.CORE,
            metrics: {
                stability: 0.8,
                complexity: 0.5,
                coverage: 0.9
            },
            relationships: []
        };
        it('validates valid domains', () => {
            expect(domainSchemas_1.domainSchemas.domain.validate(validDomain).error).toBeUndefined();
        });
        it('allows optional description', () => {
            const domainWithDesc = {
                ...validDomain,
                description: 'Test description'
            };
            expect(domainSchemas_1.domainSchemas.domain.validate(domainWithDesc).error).toBeUndefined();
        });
        it('validates relationships array', () => {
            const domainWithRels = {
                ...validDomain,
                relationships: [{
                        targetId: 'domain-456',
                        type: domain_1.RelationshipType.SUPPORTS,
                        strength: 0.8
                    }]
            };
            expect(domainSchemas_1.domainSchemas.domain.validate(domainWithRels).error).toBeUndefined();
        });
    });
    describe('pattern schema', () => {
        const validPattern = {
            id: 'pattern-123',
            name: 'Test Pattern',
            description: 'Test description',
            domains: [{
                    id: 'domain-123',
                    name: 'Test Domain',
                    type: domain_1.DomainType.CORE,
                    metrics: {
                        stability: 0.8,
                        complexity: 0.5,
                        coverage: 0.9
                    },
                    relationships: []
                }],
            type: 'architectural',
            confidence: 0.9
        };
        it('validates valid patterns', () => {
            expect(domainSchemas_1.domainSchemas.pattern.validate(validPattern).error).toBeUndefined();
        });
        it('requires at least one domain', () => {
            const invalidPattern = {
                ...validPattern,
                domains: []
            };
            expect(domainSchemas_1.domainSchemas.pattern.validate(invalidPattern).error).toBeDefined();
        });
        it('validates pattern types', () => {
            const invalidPattern = {
                ...validPattern,
                type: 'invalid-type'
            };
            expect(domainSchemas_1.domainSchemas.pattern.validate(invalidPattern).error).toBeDefined();
        });
    });
});
