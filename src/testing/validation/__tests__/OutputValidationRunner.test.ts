import { z } from 'zod';
import { OutputValidator, OutputValidationRuleBuilder } from '../OutputValidator';
import { OutputValidationRunner } from '../OutputValidationRunner';
import { OutputValidationSuite } from '../OutputValidationSuiteGenerator';

describe('OutputValidationRunner', () => {
  interface TestData {
    id: string;
    name: string;
    value: number;
  }

  const schema = z.object({
    id: z.string().uuid(),
    name: z.string().min(1),
    value: z.number().min(0),
  });

  let runner: OutputValidationRunner;
  let suite: OutputValidationSuite<TestData>;
  let testData: TestData[];

  beforeEach(() => {
    runner = new OutputValidationRunner();

    const validator = new OutputValidator<TestData>({ schema });
    validator.addRule(
      OutputValidationRuleBuilder.createBusinessRule(
        'test_rule',
        (data: TestData) => data.value < 100,
        {
          description: 'Value must be less than 100',
          severity: 'error',
        }
      )
    );

    suite = {
      name: 'Test Suite',
      description: 'Test validation suite',
      validator,
      rules: validator.getRules(),
    };

    testData = [
      {
        id: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Test 1',
        value: 42,
      },
      {
        id: '987fcdeb-51a2-43d7-9012-345678901234',
        name: 'Test 2',
        value: 84,
      },
    ];
  });

  describe('runSuite', () => {
    it('should run validation suite on test data', async () => {
      const result = await runner.runSuite(suite, testData);

      expect(result.suiteName).toBe('Test Suite');
      expect(result.results).toHaveLength(2);
      expect(result.summary.total).toBe(2);
      expect(result.summary.valid).toBe(2);
      expect(result.summary.invalid).toBe(0);
    });

    it('should detect invalid data', async () => {
      const invalidData = [
        ...testData,
        {
          id: '123e4567-e89b-12d3-a456-426614174000',
          name: 'Invalid',
          value: 142, // Exceeds the limit of 100
        },
      ];

      const result = await runner.runSuite(suite, invalidData);

      expect(result.summary.total).toBe(3);
      expect(result.summary.valid).toBe(2);
      expect(result.summary.invalid).toBe(1);
    });

    it('should track performance metrics', async () => {
      const result = await runner.runSuite(suite, testData);

      expect(result.performance.averageExecutionTime).toBeGreaterThan(0);
      expect(result.performance.maxExecutionTime).toBeGreaterThan(0);
      expect(typeof result.performance.thresholdExceeded).toBe('number');
    });

    it('should track security metrics', async () => {
      const dataWithVulnerability = [
        ...testData,
        {
          id: '123e4567-e89b-12d3-a456-426614174000',
          name: '<script>alert("xss")</script>',
          value: 42,
        },
      ];

      const result = await runner.runSuite(suite, dataWithVulnerability);

      expect(result.security.vulnerabilitiesDetected).toBeGreaterThan(0);
      expect(Object.keys(result.security.vulnerabilityTypes).length).toBeGreaterThan(0);
    });
  });

  describe('runSuites', () => {
    it('should run multiple validation suites', async () => {
      const suites = [suite, suite]; // Using the same suite twice for testing
      const results = await runner.runSuites(suites, testData);

      expect(results).toHaveLength(2);
      expect(results.every(r => r.summary.valid === 2)).toBe(true);
    });
  });

  describe('generateReport', () => {
    it('should generate a markdown report', async () => {
      const result = await runner.runSuite(suite, testData);
      const report = runner.generateReport([result]);

      expect(typeof report).toBe('string');
      expect(report).toContain('# Output Validation Report');
      expect(report).toContain('## Test Suite');
      expect(report).toContain('### Summary');
      expect(report).toContain('### Performance');
      expect(report).toContain('### Security');
    });
  });

  describe('validateAndReport', () => {
    it('should validate data and generate a report', async () => {
      const report = await runner.validateAndReport([suite], testData);

      expect(typeof report).toBe('string');
      expect(report).toContain('# Output Validation Report');
      expect(report).toContain('## Test Suite');
      expect(report).toContain('Total Items: 2');
      expect(report).toContain('Valid Items: 2');
    });
  });
}); 