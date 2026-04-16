import { Schema } from 'joi';

export function validateSuccess<T>(schema: Schema, value: T): void {
  const { error } = schema.validate(value);
  expect(error).toBeUndefined();
}

export function validateError(schema: Schema, value: unknown, expectedMessage: string): void {
  const { error } = schema.validate(value);
  expect(error?.message).toContain(expectedMessage);
}

export function validateErrors(schema: Schema, value: unknown, expectedMessages: string[]): void {
  const { error } = schema.validate(value, { abortEarly: false });
  const messages = error?.details.map(detail => detail.message);
  expectedMessages.forEach(msg => {
    expect(messages).toContain(msg);
  });
} 