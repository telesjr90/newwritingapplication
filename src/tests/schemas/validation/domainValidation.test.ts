import { createDomainSchema, updateDomainSchema, domainQuerySchema } from '../../../schemas/validation/domainValidation';
import { DomainType, RelationshipType } from '../../../types/domain';
import { validateSuccess, validateError, validateErrors } from '../../helpers/validationHelper';

describe('Domain Validation Schemas', () => {
  describe('createDomainSchema', () => {
    const validDomain = {
      name: 'Test Domain',
      type: DomainType.CORE,
      metrics: {
        stability: 0.8,
        complexity: 0.5,
        coverage: 0.9
      },
      relationships: []
    };

    it('validates valid domain', () => {
      validateSuccess(createDomainSchema, validDomain);
    });

    it('requires name with min length', () => {
      validateError(
        createDomainSchema,
        { ...validDomain, name: 'A' },
        'Name must be at least 2 characters long'
      );
    });

    it('validates metrics range', () => {
      validateErrors(
        createDomainSchema,
        {
          ...validDomain,
          metrics: {
            stability: 1.5,
            complexity: -0.5,
            coverage: 2
          }
        },
        [
          'stability must be less than or equal to 1',
          'complexity must be greater than or equal to 0',
          'coverage must be less than or equal to 1'
        ]
      );
    });

    it('validates relationship types', () => {
      validateError(
        createDomainSchema,
        {
          ...validDomain,
          relationships: [{
            targetId: '123',
            type: 'invalid',
            strength: 0.8
          }]
        },
        '"relationships[0].type" must be one of [depends, supports, conflicts]'
      );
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
      validateSuccess(updateDomainSchema, validUpdate);
    });

    it('allows optional type', () => {
      validateSuccess(updateDomainSchema, {
        ...validUpdate,
        type: DomainType.SUPPORTING
      });
    });

    it('requires metrics', () => {
      validateError(
        updateDomainSchema,
        { name: 'Updated Domain' },
        '"metrics" is required'
      );
    });
  });

  describe('domainQuerySchema', () => {
    it('validates valid query filters', () => {
      validateSuccess(domainQuerySchema, {
        type: [DomainType.CORE, DomainType.SUPPORTING],
        metrics: {
          stability: { min: 0.7, max: 1.0 },
          complexity: { min: 0, max: 0.5 }
        }
      });
    });

    it('validates metric ranges', () => {
      validateErrors(
        domainQuerySchema,
        {
          metrics: {
            stability: { min: -1, max: 2 }
          }
        },
        [
          '"metrics.stability.min" must be greater than or equal to 0',
          '"metrics.stability.max" must be less than or equal to 1'
        ]
      );
    });

    it('allows single type as string', () => {
      validateSuccess(domainQuerySchema, {
        type: DomainType.CORE
      });
    });
  });
}); 