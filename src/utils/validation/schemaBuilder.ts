import Joi from 'joi';
import { JoiSchema, JoiValidationOptions } from '@/utils/validation/types/validation/joiTypes';

export class SchemaBuilder<T = any> {
  private schema: JoiSchema;

  constructor(schema?: JoiSchema) {
    this.schema = schema || Joi.object();
  }

  // String rules
  string() {
    return new SchemaBuilder<string>(Joi.string());
  }

  email() {
    return new SchemaBuilder<string>(Joi.string().email());
  }

  password(min = 8, max = 100) {
    return new SchemaBuilder<string>(
      Joi.string()
        .min(min)
        .max(max)
        .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/)
        .messages({
          'string.pattern.base': 'Password must contain uppercase, lowercase, number and special character'
        })
    );
  }

  // Number rules
  number() {
    return new SchemaBuilder<number>(Joi.number());
  }

  integer() {
    return new SchemaBuilder<number>(Joi.number().integer());
  }

  range(min: number, max: number) {
    return new SchemaBuilder<number>(Joi.number().min(min).max(max));
  }

  // Array rules
  array<U>() {
    return new SchemaBuilder<U[]>(Joi.array());
  }

  items<U>(schema: JoiSchema) {
    return new SchemaBuilder<U[]>(Joi.array().items(schema));
  }

  // Object rules
  object<U extends object>() {
    return new SchemaBuilder<U>(Joi.object());
  }

  keys<U extends object>(schema: { [K in keyof U]: JoiSchema }) {
    return new SchemaBuilder<U>(Joi.object(schema));
  }

  // Common rules
  required() {
    return new SchemaBuilder<NonNullable<T>>(this.schema.required());
  }

  optional() {
    return new SchemaBuilder<T | undefined>(this.schema.optional());
  }

  default(value: T) {
    return new SchemaBuilder<T>(this.schema.default(value as any));
  }

  // Validation
  validate(value: unknown, options?: JoiValidationOptions) {
    return this.schema.validate(value, options);
  }

  // Build
  build() {
    return this.schema;
  }

  // String validation methods
  min(length: number) {
    return new SchemaBuilder<T>(this.schema.min(length));
  }

  max(length: number) {
    return new SchemaBuilder<T>(this.schema.max(length));
  }

  pattern(regex: RegExp, name?: string) {
    return new SchemaBuilder<T>(this.schema.pattern(regex, name));
  }

  // Date validation methods
  date() {
    return new SchemaBuilder<Date>(Joi.date());
  }

  iso() {
    return new SchemaBuilder<string>(this.schema.iso());
  }

  minDate(date: Date | string) {
    return new SchemaBuilder<T>(this.schema.min(date));
  }

  maxDate(date: Date | string) {
    return new SchemaBuilder<T>(this.schema.max(date));
  }

  // Reference validation
  ref(path: string) {
    return new SchemaBuilder<T>(Joi.ref(path));
  }

  // Custom validation
  custom(fn: (value: T) => boolean | string) {
    return new SchemaBuilder<T>(this.schema.custom((value, helpers) => {
      const result = fn(value);
      if (typeof result === 'string') {
        return helpers.error(result);
      }
      return result ? value : helpers.error('custom.invalid');
    }));
  }

  // Message customization
  messages(messages: Record<string, string>) {
    return new SchemaBuilder<T>(this.schema.messages(messages));
  }
}

export const builder = {
  string: () => new SchemaBuilder().string(),
  number: () => new SchemaBuilder().number(),
  array: <T>() => new SchemaBuilder().array<T>(),
  object: <T extends object>() => new SchemaBuilder().object<T>(),
  date: () => new SchemaBuilder().date()
}; 
