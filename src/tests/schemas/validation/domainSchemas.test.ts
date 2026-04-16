import { domainSchemas } from '../../../schemas/validation/domainSchemas';
import { DomainType, RelationshipType } from '../../../types/domain';

describe('Domain Schemas', () => {
  describe('metrics schema', () => {
    it('validates valid metrics', () => {
      const validMetrics = {
        stability: 0.8,
        complexity: 0.5,
        coverage: 0.9
      };
      expect(domainSchemas.metrics.validate(validMetrics).error).toBeUndefined();
    });

    it('rejects invalid metrics', () => {
      const invalidMetrics = {
        stability: 1.5,
        complexity: -0.5,
        coverage: 2
      };
      expect(domainSchemas.metrics.validate(invalidMetrics).error).toBeDefined();
    });
  });

  describe('relationship schema', () => {
    it('validates valid relationships', () => {
      const validRelationship = {
        targetId: 'domain-123',
        type: RelationshipType.DEPENDS,
        strength: 0.7
      };
      expect(domainSchemas.relationship.validate(validRelationship).error).toBeUndefined();
    });

    it('rejects invalid relationship types', () => {
      const invalidRelationship = {
        targetId: 'domain-123',
        type: 'invalid-type',
        strength: 0.7
      };
      expect(domainSchemas.relationship.validate(invalidRelationship).error).toBeDefined();
    });
  });

  describe('domain schema', () => {
    const validDomain = {
      id: 'domain-123',
      name: 'Test Domain',
      type: DomainType.CORE,
      metrics: {
        stability: 0.8,
        complexity: 0.5,
        coverage: 0.9
      },
      relationships: []
    };

    it('validates valid domains', () => {
      expect(domainSchemas.domain.validate(validDomain).error).toBeUndefined();
    });

    it('allows optional description', () => {
      const domainWithDesc = {
        ...validDomain,
        description: 'Test description'
      };
      expect(domainSchemas.domain.validate(domainWithDesc).error).toBeUndefined();
    });

    it('validates relationships array', () => {
      const domainWithRels = {
        ...validDomain,
        relationships: [{
          targetId: 'domain-456',
          type: RelationshipType.SUPPORTS,
          strength: 0.8
        }]
      };
      expect(domainSchemas.domain.validate(domainWithRels).error).toBeUndefined();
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
        type: DomainType.CORE,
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
      expect(domainSchemas.pattern.validate(validPattern).error).toBeUndefined();
    });

    it('requires at least one domain', () => {
      const invalidPattern = {
        ...validPattern,
        domains: []
      };
      expect(domainSchemas.pattern.validate(invalidPattern).error).toBeDefined();
    });

    it('validates pattern types', () => {
      const invalidPattern = {
        ...validPattern,
        type: 'invalid-type'
      };
      expect(domainSchemas.pattern.validate(invalidPattern).error).toBeDefined();
    });
  });
}); 