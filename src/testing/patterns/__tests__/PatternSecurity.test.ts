import { PatternSecurity } from '../PatternSecurity';
import { StepFactory } from '../../factories/NavigationFactory';
import { UserInteractionFactory } from '../../factories/AnalyticsFactory';

describe('PatternSecurity', () => {
  let security: PatternSecurity;
  let stepFactory: StepFactory;
  let interactionFactory: UserInteractionFactory;

  beforeEach(() => {
    security = new PatternSecurity();
    stepFactory = new StepFactory();
    interactionFactory = new UserInteractionFactory();
  });

  describe('Security Validation', () => {
    it('should validate secure pattern configuration', async () => {
      const steps = stepFactory.createMany({ count: 5 });
      const secureSteps = steps.map(step => ({
        ...step,
        accessPatterns: ['authenticated', 'authorized', 'validated', 'sanitized', 'encrypted'],
        securityLevel: 'high',
        validationRules: ['required', 'format', 'range'],
      }));

      const interactions = steps.map(step =>
        interactionFactory.create({
          stepId: step.id,
          action: 'complete',
          timestamp: Date.now() + steps.indexOf(step) * 1000,
        })
      );

      const result = await security.validateSecurity(secureSteps, interactions);

      expect(result.metrics.accessControlCoverage).toBe(1);
      expect(result.metrics.authenticationCoverage).toBe(1);
      expect(result.metrics.dataValidationCoverage).toBe(1);
      expect(result.metrics.securityPatternCompliance).toBe(1);
      expect(result.metrics.vulnerabilityScore).toBe(0);
      expect(result.violations).toHaveLength(0);
    });

    it('should detect insufficient access control', async () => {
      const steps = stepFactory.createMany({ count: 5 });
      const unsecureSteps = steps.map(step => ({
        ...step,
        accessPatterns: ['authenticated'],
        securityLevel: 'low',
      }));

      const result = await security.validateSecurity(unsecureSteps, []);

      expect(result.metrics.accessControlCoverage).toBe(0);
      expect(result.violations).toContainEqual(
        expect.objectContaining({
          type: 'insufficient_access_control',
          severity: 'high',
        })
      );
    });

    it('should detect missing authentication', async () => {
      const steps = stepFactory.createMany({ count: 5 });
      const unauthenticatedSteps = steps.map(step => ({
        ...step,
        accessPatterns: ['authorized'],
        securityLevel: 'high',
      }));

      const result = await security.validateSecurity(unauthenticatedSteps, []);

      expect(result.metrics.authenticationCoverage).toBe(0);
      expect(result.violations).toContainEqual(
        expect.objectContaining({
          type: 'insufficient_authentication',
          severity: 'critical',
        })
      );
    });
  });

  describe('Security Metrics', () => {
    it('should calculate access control coverage', async () => {
      const steps = stepFactory.createMany({ count: 10 });
      const mixedSteps = steps.map((step, index) => ({
        ...step,
        accessPatterns: index < 7 ? ['authorized'] : [],
        securityLevel: index < 7 ? 'high' : 'low',
      }));

      const result = await security.validateSecurity(mixedSteps, []);

      expect(result.metrics.accessControlCoverage).toBe(0.7);
      expect(result.recommendations).toContainEqual(
        expect.objectContaining({
          type: 'access_control',
          priority: 'high',
        })
      );
    });

    it('should calculate authentication coverage', async () => {
      const steps = stepFactory.createMany({ count: 10 });
      const mixedSteps = steps.map((step, index) => ({
        ...step,
        accessPatterns: index < 8 ? ['authenticated', 'authorized'] : ['authorized'],
      }));

      const result = await security.validateSecurity(mixedSteps, []);

      expect(result.metrics.authenticationCoverage).toBe(0.8);
      expect(result.recommendations).toContainEqual(
        expect.objectContaining({
          type: 'authentication',
          priority: 'critical',
        })
      );
    });

    it('should calculate data validation coverage', async () => {
      const steps = stepFactory.createMany({ count: 5 });
      const validatedSteps = steps.map((step, index) => ({
        ...step,
        validationRules: index < 3 ? ['required', 'format'] : [],
      }));

      const interactions = steps.map(step =>
        interactionFactory.create({
          stepId: step.id,
          action: 'complete',
          timestamp: Date.now(),
        })
      );

      const result = await security.validateSecurity(validatedSteps, interactions);

      expect(result.metrics.dataValidationCoverage).toBe(0.6);
      expect(result.recommendations).toContainEqual(
        expect.objectContaining({
          type: 'data_validation',
          priority: 'high',
        })
      );
    });
  });

  describe('Security Pattern Compliance', () => {
    it('should validate security pattern compliance', async () => {
      const steps = stepFactory.createMany({ count: 5 });
      const compliantSteps = steps.map(step => ({
        ...step,
        accessPatterns: ['authenticated', 'authorized', 'validated', 'sanitized'],
      }));

      const result = await security.validateSecurity(compliantSteps, []);

      expect(result.metrics.securityPatternCompliance).toBe(0.8);
      expect(result.violations).toContainEqual(
        expect.objectContaining({
          type: 'security_pattern_violation',
          severity: 'medium',
        })
      );
    });

    it('should detect missing security patterns', async () => {
      const steps = stepFactory.createMany({ count: 5 });
      const incompliantSteps = steps.map(step => ({
        ...step,
        accessPatterns: ['authenticated'],
      }));

      const result = await security.validateSecurity(incompliantSteps, []);

      expect(result.metrics.securityPatternCompliance).toBeLessThan(0.5);
      expect(result.recommendations).toContainEqual(
        expect.objectContaining({
          type: 'pattern_compliance',
          priority: 'medium',
        })
      );
    });
  });

  describe('Vulnerability Score', () => {
    it('should calculate vulnerability score for secure pattern', async () => {
      const steps = stepFactory.createMany({ count: 5 });
      const secureSteps = steps.map(step => ({
        ...step,
        accessPatterns: ['authenticated', 'authorized', 'validated'],
        securityLevel: 'high',
      }));

      const interactions = steps.map(step =>
        interactionFactory.create({
          stepId: step.id,
          action: 'complete',
          timestamp: Date.now() + steps.indexOf(step) * 1000,
        })
      );

      const result = await security.validateSecurity(secureSteps, interactions);

      expect(result.metrics.vulnerabilityScore).toBeLessThan(1);
      expect(result.violations).not.toContainEqual(
        expect.objectContaining({
          type: 'high_vulnerability_score',
        })
      );
    });

    it('should detect high vulnerability score', async () => {
      const steps = stepFactory.createMany({ count: 5 });
      const vulnerableSteps = steps.map(step => ({
        ...step,
        accessPatterns: [],
        securityLevel: 'low',
      }));

      const interactions = steps.flatMap(step =>
        Array.from({ length: 10 }, () =>
          interactionFactory.create({
            stepId: step.id,
            action: 'view',
            timestamp: Date.now(),
          })
        )
      );

      const result = await security.validateSecurity(vulnerableSteps, interactions);

      expect(result.metrics.vulnerabilityScore).toBeGreaterThan(5);
      expect(result.violations).toContainEqual(
        expect.objectContaining({
          type: 'high_vulnerability_score',
          severity: 'critical',
        })
      );
    });
  });

  describe('Security Recommendations', () => {
    it('should generate prioritized recommendations', async () => {
      const steps = stepFactory.createMany({ count: 10 });
      const mixedSteps = steps.map((step, index) => ({
        ...step,
        accessPatterns: index < 5 ? ['authenticated', 'authorized'] : [],
        securityLevel: index < 5 ? 'high' : 'low',
        validationRules: index < 5 ? ['required'] : [],
      }));

      const result = await security.validateSecurity(mixedSteps, []);

      const recommendations = result.recommendations;
      const criticalRecs = recommendations.filter(r => r.priority === 'critical');
      const highRecs = recommendations.filter(r => r.priority === 'high');
      const mediumRecs = recommendations.filter(r => r.priority === 'medium');

      expect(criticalRecs.length).toBeGreaterThan(0);
      expect(highRecs.length).toBeGreaterThan(0);
      expect(mediumRecs.length).toBeGreaterThan(0);

      // Verify critical recommendations have lower estimated effort
      criticalRecs.forEach(critical => {
        highRecs.forEach(high => {
          expect(critical.estimatedEffort).toBeLessThanOrEqual(high.estimatedEffort);
        });
      });
    });

    it('should recommend specific security improvements', async () => {
      const steps = stepFactory.createMany({ count: 5 });
      const unsecureSteps = steps.map(step => ({
        ...step,
        accessPatterns: [],
        securityLevel: 'low',
        validationRules: [],
      }));

      const result = await security.validateSecurity(unsecureSteps, []);

      expect(result.recommendations).toContainEqual(
        expect.objectContaining({
          type: 'authentication',
          priority: 'critical',
        })
      );
      expect(result.recommendations).toContainEqual(
        expect.objectContaining({
          type: 'access_control',
          priority: 'high',
        })
      );
      expect(result.recommendations).toContainEqual(
        expect.objectContaining({
          type: 'data_validation',
          priority: 'high',
        })
      );
    });
  });
}); 