"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateInput = exports.loginSchema = exports.passwordSchema = exports.userSchema = exports.analysisInputSchema = exports.timestampSchema = exports.idSchema = exports.textSchema = void 0;
const zod_1 = require("zod");
// Base schemas
exports.textSchema = zod_1.z.string()
    .min(1, 'Text cannot be empty')
    .max(10000, 'Text too long')
    .transform(text => text.trim());
exports.idSchema = zod_1.z.string().uuid();
exports.timestampSchema = zod_1.z.number()
    .min(0)
    .max(Date.now() + 1000 * 60 * 60 * 24 * 365); // Max 1 year in future
// Analysis schemas
exports.analysisInputSchema = zod_1.z.object({
    text: exports.textSchema,
    options: zod_1.z.object({
        sensitivity: zod_1.z.number().min(0).max(1).optional(),
        contextWindow: zod_1.z.number().positive().optional(),
        maxPatterns: zod_1.z.number().positive().optional(),
        confidenceThreshold: zod_1.z.number().min(0).max(1).optional(),
        language: zod_1.z.enum(['en', 'es', 'fr', 'de']).optional(),
        includeMetadata: zod_1.z.boolean().optional(),
        tags: zod_1.z.array(zod_1.z.string()).max(10).optional()
    }).optional()
});
// User schemas
exports.userSchema = zod_1.z.object({
    id: exports.idSchema,
    email: zod_1.z.string().email(),
    role: zod_1.z.enum(['user', 'admin', 'analyst']),
    permissions: zod_1.z.array(zod_1.z.string()),
    profile: zod_1.z.object({
        name: zod_1.z.string().min(2).max(100),
        title: zod_1.z.string().max(100).optional(),
        organization: zod_1.z.string().max(100).optional(),
        preferences: zod_1.z.record(zod_1.z.string(), zod_1.z.unknown()).optional()
    }).optional()
});
// Security schemas
exports.passwordSchema = zod_1.z.string()
    .min(8, 'Password must be at least 8 characters')
    .max(100, 'Password too long')
    .regex(/[A-Z]/, 'Must contain uppercase letter')
    .regex(/[a-z]/, 'Must contain lowercase letter')
    .regex(/[0-9]/, 'Must contain number')
    .regex(/[^A-Za-z0-9]/, 'Must contain special character');
exports.loginSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: exports.passwordSchema,
    rememberMe: zod_1.z.boolean().optional()
});
// Validation middleware
const validateInput = (schema) => {
    return (input) => {
        try {
            return schema.parse(input);
        }
        catch (error) {
            if (error instanceof zod_1.z.ZodError) {
                const messages = error.errors.map(e => `${e.path.join('.')}: ${e.message}`);
                throw new Error(`Validation failed: ${messages.join(', ')}`);
            }
            throw error;
        }
    };
};
exports.validateInput = validateInput;
