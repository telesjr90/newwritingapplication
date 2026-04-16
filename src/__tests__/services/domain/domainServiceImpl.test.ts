import { DomainServiceImpl } from '../../../services/domain/domainServiceImpl';
import { Domain, DomainType } from '../../../types/domain';
import { DomainServiceError, DOMAIN_ERROR_CODES } from '../../../services/domain/domainService';
import { MonitoringService } from '../../../services/monitoring';

// Create mock monitoring service
const mockMonitoring: jest.Mocked<MonitoringService> = {
  logMetrics: jest.fn(),
  logEvent: jest.fn(),
  getMetrics: jest.fn()
};

jest.mock('../../../services/monitoring', () => ({
  monitoring: mockMonitoring
}));

describe('DomainServiceImpl', () => {
  let domainService: DomainServiceImpl;
  let testDomain: Omit<Domain, 'id'>;

  beforeEach(() => {
    domainService = new DomainServiceImpl();
    testDomain = {
      name: 'Test Domain',
      type: 'core' as DomainType,
      metrics: {
        stability: 0.8,
        complexity: 0.5,
        coverage: 0.9
      },
      relationships: []
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createDomain', () => {
    it('creates a valid domain', async () => {
      const domain = await domainService.createDomain(testDomain);

      expect(domain.id).toBeDefined();
      expect(domain.name).toBe(testDomain.name);
      expect(domain.type).toBe(testDomain.type);
      expect(mockMonitoring.logMetrics).toHaveBeenCalledWith('domain.create', 1);
    });

    it('validates domain metrics', async () => {
      const invalidDomain = {
        ...testDomain,
        metrics: {
          stability: 1.5, // Invalid: > 1
          complexity: 0.5,
          coverage: 0.9
        }
      };

      await expect(domainService.createDomain(invalidDomain)).rejects.toThrow(
        new DomainServiceError('Invalid domain metrics', DOMAIN_ERROR_CODES.VALIDATION_ERROR)
      );
    });
  });

  describe('getDomain', () => {
    it('retrieves an existing domain', async () => {
      const created = await domainService.createDomain(testDomain);
      const retrieved = await domainService.getDomain(created.id);

      expect(retrieved).toEqual(created);
      expect(mockMonitoring.logMetrics).toHaveBeenCalledWith('domain.get', 1);
    });

    it('throws error for non-existent domain', async () => {
      await expect(domainService.getDomain('nonexistent')).rejects.toThrow(
        new DomainServiceError('Domain not found: nonexistent', DOMAIN_ERROR_CODES.NOT_FOUND)
      );
    });
  });

  describe('updateDomain', () => {
    it('updates domain properties', async () => {
      const created = await domainService.createDomain(testDomain);
      const update = {
        name: 'Updated Domain',
        metrics: {
          stability: 0.9,
          complexity: 0.4,
          coverage: 0.95
        }
      };

      const updated = await domainService.updateDomain(created.id, update);

      expect(updated.name).toBe(update.name);
      expect(updated.metrics).toEqual(update.metrics);
      expect(mockMonitoring.logMetrics).toHaveBeenCalledWith('domain.update', 1);
    });
  });

  describe('deleteDomain', () => {
    it('deletes a domain without dependencies', async () => {
      const created = await domainService.createDomain(testDomain);
      await domainService.deleteDomain(created.id);

      await expect(domainService.getDomain(created.id)).rejects.toThrow(
        new DomainServiceError(`Domain not found: ${created.id}`, DOMAIN_ERROR_CODES.NOT_FOUND)
      );
      expect(mockMonitoring.logMetrics).toHaveBeenCalledWith('domain.delete', 1);
    });

    it('prevents deletion of domain with dependencies', async () => {
      const domain1 = await domainService.createDomain(testDomain);
      const domain2 = await domainService.createDomain({
        ...testDomain,
        name: 'Dependent Domain',
        relationships: [{
          targetId: domain1.id,
          type: 'depends',
          strength: 0.8
        }]
      });

      await expect(domainService.deleteDomain(domain1.id)).rejects.toThrow(
        new DomainServiceError(
          `Cannot delete domain with dependencies: ${domain1.id}`,
          DOMAIN_ERROR_CODES.DEPENDENCY_CYCLE
        )
      );
    });
  });

  describe('analyzeDomain', () => {
    it('analyzes domain relationships and metrics', async () => {
      const domain1 = await domainService.createDomain(testDomain);
      const domain2 = await domainService.createDomain({
        ...testDomain,
        name: 'Supporting Domain',
        relationships: [{
          targetId: domain1.id,
          type: 'supports',
          strength: 0.9
        }]
      });

      const analysis = await domainService.analyzeDomain(domain1.id);

      expect(analysis.domain).toEqual(domain1);
      expect(analysis.supporters).toHaveLength(1);
      expect(analysis.supporters[0]).toEqual(domain2);
      expect(analysis.metrics).toBeDefined();
      expect(mockMonitoring.logMetrics).toHaveBeenCalledWith('domain.analyze', 1);
    });
  });

  describe('listDomains', () => {
    it('filters domains by type', async () => {
      await domainService.createDomain(testDomain);
      await domainService.createDomain({
        ...testDomain,
        name: 'Supporting Domain',
        type: 'supporting'
      });

      const coreDomains = await domainService.listDomains({ type: ['core'] });
      expect(coreDomains).toHaveLength(1);
      expect(coreDomains[0].type).toBe('core');
      expect(mockMonitoring.logMetrics).toHaveBeenCalledWith('domain.list', 1);
    });

    it('filters domains by metrics', async () => {
      await domainService.createDomain(testDomain);
      await domainService.createDomain({
        ...testDomain,
        name: 'Low Stability Domain',
        metrics: {
          stability: 0.3,
          complexity: 0.5,
          coverage: 0.9
        }
      });

      const stableDomains = await domainService.listDomains({
        metrics: {
          stability: { min: 0.7 }
        }
      });

      expect(stableDomains).toHaveLength(1);
      expect(stableDomains[0].metrics.stability).toBeGreaterThanOrEqual(0.7);
    });
  });
}); 