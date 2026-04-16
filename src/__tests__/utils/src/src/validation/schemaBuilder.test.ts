import { SchemaBuilder, builder } from '../../../utils/validation/schemaBuilder';

describe('SchemaBuilder', () => {
  describe('string validation', () => {
    it('validates string fields', () => {
      const schema = builder.string().required().build();
      
      expect(schema.validate('test').error).toBeUndefined();
      expect(schema.validate(123).error).toBeDefined();
    });

    it('validates email format', () => {
      const schema = builder.string().email().required().build();
      
      expect(schema.validate('test@example.com').error).toBeUndefined();
      expect(schema.validate('invalid-email').error).toBeDefined();
    });

    it('validates password requirements', () => {
      const schema = builder.string().password().required().build();
      
      expect(schema.validate('Password123!').error).toBeUndefined();
      expect(schema.validate('weak').error).toBeDefined();
    });
  });

  describe('number validation', () => {
    it('validates number fields', () => {
      const schema = builder.number().required().build();
      
      expect(schema.validate(123).error).toBeUndefined();
      expect(schema.validate('123').error).toBeDefined();
    });

    it('validates integer fields', () => {
      const schema = builder.number().integer().required().build();
      
      expect(schema.validate(123).error).toBeUndefined();
      expect(schema.validate(123.45).error).toBeDefined();
    });

    it('validates number ranges', () => {
      const schema = builder.number().range(0, 100).required().build();
      
      expect(schema.validate(50).error).toBeUndefined();
      expect(schema.validate(150).error).toBeDefined();
    });
  });

  describe('array validation', () => {
    it('validates arrays', () => {
      const schema = builder.array<string>().items(builder.string().build()).build();
      
      expect(schema.validate(['test']).error).toBeUndefined();
      expect(schema.validate([123]).error).toBeDefined();
    });
  });

  describe('object validation', () => {
    interface TestObject {
      name: string;
      age: number;
    }

    it('validates objects', () => {
      const schema = builder.object<TestObject>()
        .keys({
          name: builder.string().required().build(),
          age: builder.number().integer().required().build()
        })
        .build();
      
      expect(schema.validate({ name: 'test', age: 25 }).error).toBeUndefined();
      expect(schema.validate({ name: 'test' }).error).toBeDefined();
    });
  });
}); 