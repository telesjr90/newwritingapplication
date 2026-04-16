import { Request, Response, NextFunction } from 'express';
import { validateDomainCreate, validateDomainUpdate, validateDomainPattern, validateDomainRelationships } from '../../../middleware/validation/domainValidation';
import { DomainType, RelationshipType } from '../../../types/domain';

describe('Domain Validation Middleware', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockReq = {
      body: {},
      path: '/api/domains'
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    mockNext = jest.fn();
  });

  describe('validateDomainCreate', () => {
    it('validates valid domain creation', async () => {
      mockReq.body = {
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

      await validateDomainCreate(mockReq as Request, mockRes as Response, mockNext);
      expect(mockNext).toHaveBeenCalledWith();
    });

    it('rejects invalid domain data', async () => {
      mockReq.body = {
        name: 'Test',
        type: 'invalid-type'
      };

      await validateDomainCreate(mockReq as Request, mockRes as Response, mockNext);
      expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe('validateDomainRelationships', () => {
    it('detects circular dependencies', () => {
      mockReq.body = {
        id: 'domain-1',
        type: DomainType.SUPPORTING,
        relationships: [
          {
            targetId: 'domain-2',
            type: RelationshipType.DEPENDS,
            relationships: [
              {
                targetId: 'domain-1',
                type: RelationshipType.DEPENDS
              }
            ]
          }
        ]
      };

      validateDomainRelationships(mockReq as Request, mockRes as Response, mockNext);
      expect(mockNext).toHaveBeenCalledWith(
        expect.objectContaining({
          code: 'CIRCULAR_DEPENDENCY'
        })
      );
    });

    it('validates relationship type compatibility', () => {
      mockReq.body = {
        id: 'domain-1',
        type: DomainType.CORE,
        relationships: [
          {
            targetId: 'domain-2',
            type: RelationshipType.DEPENDS
          }
        ]
      };

      validateDomainRelationships(mockReq as Request, mockRes as Response, mockNext);
      expect(mockNext).toHaveBeenCalledWith(
        expect.objectContaining({
          code: 'INVALID_RELATIONSHIP'
        })
      );
    });

    it('allows valid relationships', () => {
      mockReq.body = {
        id: 'domain-1',
        type: DomainType.SUPPORTING,
        relationships: [
          {
            targetId: 'domain-2',
            type: RelationshipType.DEPENDS
          }
        ]
      };

      validateDomainRelationships(mockReq as Request, mockRes as Response, mockNext);
      expect(mockNext).toHaveBeenCalledWith();
    });
  });
}); 