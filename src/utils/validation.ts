import { z } from 'zod';

// Base schemas
export const textSchema = z.string()
  .min(1, 'Text cannot be empty')
  .max(10000, 'Text too long')
  .transform(text => text.trim());

export const idSchema = z.string().uuid();

export const timestampSchema = z.number()
  .min(0)
  .max(Date.now() + 1000 * 60 * 60 * 24 * 365); // Max 1 year in future

// Analysis schemas
export const analysisInputSchema = z.object({
  text: textSchema,
  options: z.object({
    depth: z.number().min(1).max(10).optional(),
    includeMetadata: z.boolean().optional(),
    maxPatterns: z.number().positive().optional(),
    confidenceThreshold: z.number().min(0).max(1).optional(),
    language: z.enum(['en', 'es', 'fr', 'de']).optional(),
    tags: z.array(z.string()).max(10).optional()
  }).optional()
});

// User schemas
export const userSchema = z.object({
  username: z.string().min(3).max(30),
  email: z.string().email(),
  password: z.string().min(8).max(100),
  profile: z.object({
    firstName: z.string().min(2).max(50),
    lastName: z.string().min(2).max(50),
    age: z.number().min(0).max(150)
  }).optional()
});

// Security schemas
export const passwordSchema = z.string()
  .min(8, 'Password must be at least 8 characters')
  .max(100, 'Password too long')
  .regex(/[A-Z]/, 'Must contain uppercase letter')
  .regex(/[a-z]/, 'Must contain lowercase letter')
  .regex(/[0-9]/, 'Must contain number')
  .regex(/[^A-Za-z0-9]/, 'Must contain special character');

export const loginSchema = z.object({
  email: z.string().email(),
  password: passwordSchema
});

// Validation function
export const validateInput = (schema: z.ZodSchema) => {
  return (input: unknown) => {
    try {
      schema.parse(input);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const messages = error.errors.map(e => `${e.path.join('.')}: ${e.message}`);
        throw new Error(`Validation failed: ${messages.join(', ')}`);
      }
      throw error;
    }
  };
}; 