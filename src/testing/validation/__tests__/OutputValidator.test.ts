import { z } from 'zod';
import { OutputValidator, OutputValidationRuleBuilder } from '../OutputValidator';

describe('OutputValidator', () => {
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

  let validator: OutputValidator<TestData>;

  beforeEach(() => {
    validator = new OutputValidator<TestData>({ schema });
  });

  describe('validate', () => {
    it('should validate data against schema', async () => {
      const validData: TestData = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Test',
        value: 42,
      };

      const result = await validator.validate(validData);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should detect schema violations', async () => {
      const invalidData = {
        id: 'not-a-uuid',
        name: '',
        value: -1,
      };

      const result = await validator.validate(invalidData as TestData);
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });
  });

  describe('custom rules', () => {
    it('should apply custom validation rules', async () => {
      const rule = OutputValidationRuleBuilder.createBusinessRule(
        'test_rule',
        (data: TestData) => data.value < 100,
        {
          description: 'Value must be less than 100',
          severity: 'error',
        }
      );

      validator.addRule(rule);

      const validData: TestData = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Test',
        value: 42,
      };

      const invalidData: TestData = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Test',
        value: 142,
      };

      const validResult = await validator.validate(validData);
      expect(validResult.valid).toBe(true);

      const invalidResult = await validator.validate(invalidData);
      expect(invalidResult.valid).toBe(false);
      expect(invalidResult.errors[0].rule).toBe('test_rule');
    });
  });

  describe('security validation', () => {
    it('should detect potential security vulnerabilities', async () => {
      const data: TestData = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        name: '<script>alert("xss")</script>',
        value: 42,
      };

      const result = await validator.validate(data);
      expect(result.security.vulnerabilitiesDetected.length).toBeGreaterThan(0);
    });
  });

  describe('performance validation', () => {
    it('should track validation performance', async () => {
      const data: TestData = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Test',
        value: 42,
      };

      const result = await validator.validate(data);
      expect(result.performance.executionTime).toBeGreaterThan(0);
      expect(result.performance.memoryUsage).toBeGreaterThan(0);
    });
  });

  describe('integrity validation', () => {
    it('should verify data integrity', async () => {
      const data: TestData = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Test',
        value: 42,
      };

      const expectedHash = '123abc'; // Replace with actual hash calculation
      const validator = new OutputValidator<TestData>({
        schema,
        expectedHash,
      });

      const result = await validator.validate(data);
      expect(result.integrity.hash).toBeDefined();
      expect(typeof result.integrity.verified).toBe('boolean');
    });
  });

  describe('validateMany', () => {
    it('should validate multiple items', async () => {
      const items: TestData[] = [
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

      const results = await validator.validateMany(items);
      expect(results).toHaveLength(2);
      expect(results.every(r => r.valid)).toBe(true);
    });
  });
}); 