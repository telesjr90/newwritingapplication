"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.domainQuerySchema = exports.domainUpdateSchema = exports.domainSchema = void 0;
const joi_1 = __importDefault(require("joi"));
exports.domainSchema = joi_1.default.object({
    id: joi_1.default.string().required(),
    name: joi_1.default.string()
        .min(2)
        .max(100)
        .required(),
    type: joi_1.default.string()
        .valid('core', 'supporting', 'generic')
        .required(),
    description: joi_1.default.string()
        .max(500)
        .optional(),
    metrics: joi_1.default.object({
        stability: joi_1.default.number()
            .min(0)
            .max(1)
            .required(),
        complexity: joi_1.default.number()
            .min(0)
            .max(1)
            .required(),
        coverage: joi_1.default.number()
            .min(0)
            .max(1)
            .required()
    }).required(),
    relationships: joi_1.default.array().items(joi_1.default.object({
        targetId: joi_1.default.string().required(),
        type: joi_1.default.string()
            .valid('depends', 'supports', 'conflicts')
            .required(),
        strength: joi_1.default.number()
            .min(0)
            .max(1)
            .required()
    })).default([])
});
exports.domainUpdateSchema = exports.domainSchema.fork(['id', 'type'], (schema) => schema.optional());
exports.domainQuerySchema = joi_1.default.object({
    type: joi_1.default.array()
        .items(joi_1.default.string().valid('core', 'supporting', 'generic'))
        .single()
        .optional(),
    metrics: joi_1.default.object({
        stability: joi_1.default.object({
            min: joi_1.default.number().min(0).max(1),
            max: joi_1.default.number().min(0).max(1)
        }),
        complexity: joi_1.default.object({
            min: joi_1.default.number().min(0).max(1),
            max: joi_1.default.number().min(0).max(1)
        }),
        coverage: joi_1.default.object({
            min: joi_1.default.number().min(0).max(1),
            max: joi_1.default.number().min(0).max(1)
        })
    }).optional()
});
