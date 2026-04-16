import { DomainValidationService } from '../../../services/validation/domainValidationService';
import { Domain, DomainType, RelationshipType } from '../../../types/domain';
import { ValidationError } from '../../../types/validation/errors';

describe('DomainValidationService', () => {
  let service: DomainValidationService;
  let validDomain: Domain;

  beforeEach(() => {
    service = new DomainValidationService();
    validDomain = {
      id: 'test-domain',
      name: 'Test Domain',
      type: DomainType.SUPPORTING,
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
      expect(() => service.validateDomain(validDomain)).toThrow(ValidationError);
    });

    it('throws error for invalid complexity', () => {
      validDomain.metrics.complexity = -0.5;
      expect(() => service.validateDomain(validDomain)).toThrow(ValidationError);
    });

    it('throws error for invalid coverage', () => {
      validDomain.metrics.coverage = 2;
      expect(() => service.validateDomain(validDomain)).toThrow(ValidationError);
    });
  });

  describe('validateRelationships', () => {
    it('validates valid relationships', () => {
      validDomain.relationships = [
        {
          targetId: 'other-domain',
          type: RelationshipType.DEPENDS,
          strength: 0.7
        }
      ];
      expect(() => service.validateDomain(validDomain)).not.toThrow();
    });

    it('detects circular dependencies', () => {
      validDomain.relationships = [
        {
          targetId: 'domain-2',
          type: RelationshipType.DEPENDS,
          strength: 0.7
        }
      ];
      const domain2 = {
        ...validDomain,
        id: 'domain-2',
        relationships: [
          {
            targetId: 'test-domain',
            type: RelationshipType.DEPENDS,
            strength: 0.7
          }
        ]
      };

      expect(() => service.validateDomain(domain2)).toThrow(ValidationError);
    });
  });

  describe('validateDomainType', () => {
    it('validates core domain without dependencies', () => {
      validDomain.type = DomainType.CORE;
      expect(() => service.validateDomain(validDomain)).not.toThrow();
    });

    it('throws error for core domain with dependencies', () => {
      validDomain.type = DomainType.CORE;
      validDomain.relationships = [
        {
          targetId: 'other-domain',
          type: RelationshipType.DEPENDS,
          strength: 0.7
        }
      ];
      expect(() => service.validateDomain(validDomain)).toThrow(ValidationError);
    });
  });
}); 