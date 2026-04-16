"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const domainValidation_1 = require("../../../schemas/validation/domainValidation");
const domain_1 = require("../../../types/domain");
const validationHelper_1 = require("../../helpers/validationHelper");
describe('Domain Validation Schemas', () => {
    describe('createDomainSchema', () => {
        const validDomain = {
            name: 'Test Domain',
            type: domain_1.DomainType.CORE,
            metrics: {
                stability: 0.8,
                complexity: 0.5,
                coverage: 0.9
            },
            relationships: []
        };
        it('validates valid domain', () => {
            (0, validationHelper_1.validateSuccess)(domainValidation_1.createDomainSchema, validDomain);
        });
        it('requires name with min length', () => {
            (0, validationHelper_1.validateError)(domainValidation_1.createDomainSchema, { ...validDomain, name: 'A' }, 'Name must be at least 2 characters long');
        });
        it('validates metrics range', () => {
            (0, validationHelper_1.validateErrors)(domainValidation_1.createDomainSchema, {
                ...validDomain,
                metrics: {
                    stability: 1.5,
                    complexity: -0.5,
                    coverage: 2
                }
            }, [
                'stability must be less than or equal to 1',
                'complexity must be greater than or equal to 0',
                'coverage must be less than or equal to 1'
            ]);
        });
        it('validates relationship types', () => {
            (0, validationHelper_1.validateError)(domainValidation_1.createDomainSchema, {
                ...validDomain,
                relationships: [{
                        targetId: '123',
                        type: 'invalid',
                        strength: 0.8
                    }]
            }, '"relationships[0].type" must be one of [depends, supports, conflicts]');
        });
    });
    describe('updateDomainSchema', () => {
        const validUpdate = {
            name: 'Updated Domain',
            metrics: {
                stability: 0.9,
                complexity: 0.4,
                coverage: 0.95
            }
        };
        it('validates valid update', () => {
            (0, validationHelper_1.validateSuccess)(domainValidation_1.updateDomainSchema, validUpdate);
        });
        it('allows optional type', () => {
            (0, validationHelper_1.validateSuccess)(domainValidation_1.updateDomainSchema, {
                ...validUpdate,
                type: domain_1.DomainType.SUPPORTING
            });
        });
        it('requires metrics', () => {
            (0, validationHelper_1.validateError)(domainValidation_1.updateDomainSchema, { name: 'Updated Domain' }, '"metrics" is required');
        });
    });
    describe('domainQuerySchema', () => {
        it('validates valid query filters', () => {
            (0, validationHelper_1.validateSuccess)(domainValidation_1.domainQuerySchema, {
                type: [domain_1.DomainType.CORE, domain_1.DomainType.SUPPORTING],
                metrics: {
                    stability: { min: 0.7, max: 1.0 },
                    complexity: { min: 0, max: 0.5 }
                }
            });
        });
        it('validates metric ranges', () => {
            (0, validationHelper_1.validateErrors)(domainValidation_1.domainQuerySchema, {
                metrics: {
                    stability: { min: -1, max: 2 }
                }
            }, [
                '"metrics.stability.min" must be greater than or equal to 0',
                '"metrics.stability.max" must be less than or equal to 1'
            ]);
        });
        it('allows single type as string', () => {
            (0, validationHelper_1.validateSuccess)(domainValidation_1.domainQuerySchema, {
                type: domain_1.DomainType.CORE
            });
        });
    });
});
