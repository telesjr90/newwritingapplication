"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const domainValidationService_1 = require("../../../services/validation/domainValidationService");
const domain_1 = require("../../../types/domain");
const errors_1 = require("../../../types/validation/errors");
describe('DomainValidationService', () => {
    let service;
    let validDomain;
    beforeEach(() => {
        service = new domainValidationService_1.DomainValidationService();
        validDomain = {
            id: 'test-domain',
            name: 'Test Domain',
            type: domain_1.DomainType.SUPPORTING,
            metrics: {
                stability: 0.8,
                complexity: 0.5,
                coverage: 0.9
            },
            relationships: []
        };
    });
    describe('validateMetrics', () => {
        it('validates valid metrics', () => {
            expect(() => service.validateDomain(validDomain)).not.toThrow();
        });
        it('throws error for invalid stability', () => {
            validDomain.metrics.stability = 1.5;
            expect(() => service.validateDomain(validDomain)).toThrow(errors_1.ValidationError);
        });
        it('throws error for invalid complexity', () => {
            validDomain.metrics.complexity = -0.5;
            expect(() => service.validateDomain(validDomain)).toThrow(errors_1.ValidationError);
        });
        it('throws error for invalid coverage', () => {
            validDomain.metrics.coverage = 2;
            expect(() => service.validateDomain(validDomain)).toThrow(errors_1.ValidationError);
        });
    });
    describe('validateRelationships', () => {
        it('validates valid relationships', () => {
            validDomain.relationships = [
                {
                    targetId: 'other-domain',
                    type: domain_1.RelationshipType.DEPENDS,
                    strength: 0.7
                }
            ];
            expect(() => service.validateDomain(validDomain)).not.toThrow();
        });
        it('detects circular dependencies', () => {
            validDomain.relationships = [
                {
                    targetId: 'domain-2',
                    type: domain_1.RelationshipType.DEPENDS,
                    strength: 0.7
                }
            ];
            const domain2 = {
                ...validDomain,
                id: 'domain-2',
                relationships: [
                    {
                        targetId: 'test-domain',
                        type: domain_1.RelationshipType.DEPENDS,
                        strength: 0.7
                    }
                ]
            };
            expect(() => service.validateDomain(domain2)).toThrow(errors_1.ValidationError);
        });
    });
    describe('validateDomainType', () => {
        it('validates core domain without dependencies', () => {
            validDomain.type = domain_1.DomainType.CORE;
            expect(() => service.validateDomain(validDomain)).not.toThrow();
        });
        it('throws error for core domain with dependencies', () => {
            validDomain.type = domain_1.DomainType.CORE;
            validDomain.relationships = [
                {
                    targetId: 'other-domain',
                    type: domain_1.RelationshipType.DEPENDS,
                    strength: 0.7
                }
            ];
            expect(() => service.validateDomain(validDomain)).toThrow(errors_1.ValidationError);
        });
    });
});
