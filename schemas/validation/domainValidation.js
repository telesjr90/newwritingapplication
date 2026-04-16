"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.domainQuerySchema = exports.updateDomainSchema = exports.createDomainSchema = void 0;
const joi_1 = __importDefault(require("joi"));
const domain_1 = require("../../types/domain");
const metricSchema = joi_1.default.number()
    .min(0)
    .max(1)
    .required()
    .messages({
    'number.min': '{#label} must be greater than or equal to 0',
    'number.max': '{#label} must be less than or equal to 1'
});
const metricsSchema = joi_1.default.object({
    stability: metricSchema,
    complexity: metricSchema,
    coverage: metricSchema
}).required();
const relationshipSchema = joi_1.default.object({
    targetId: joi_1.default.string().required(),
    type: joi_1.default.string()
        .valid(...Object.values(domain_1.RelationshipType))
        .required(),
    strength: metricSchema
});
exports.createDomainSchema = joi_1.default.object({
    name: joi_1.default.string()
        .min(2)
        .max(100)
        .required()
        .messages({
        'string.min': 'Name must be at least 2 characters long',
        'string.max': 'Name cannot exceed 100 characters'
    }),
    type: joi_1.default.string()
        .valid(...Object.values(domain_1.DomainType))
        .required(),
    description: joi_1.default.string()
        .max(500)
        .optional(),
    metrics: metricsSchema,
    relationships: joi_1.default.array()
        .items(relationshipSchema)
        .default([])
});
exports.updateDomainSchema = exports.createDomainSchema
    .fork(['type'], (schema) => schema.optional())
    .fork(['metrics'], (schema) => schema.required());
exports.domainQuerySchema = joi_1.default.object({
    type: joi_1.default.array()
        .items(joi_1.default.string().valid(...Object.values(domain_1.DomainType)))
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
