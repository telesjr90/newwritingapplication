"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.domainSchemas = void 0;
const joi_1 = __importDefault(require("joi"));
const schemaBuilder_1 = require("../../utils/validation/schemaBuilder");
const domain_1 = require("../../types/domain");
// Create schema definitions first
const metricsSchema = schemaBuilder_1.builder.object()
    .keys({
    stability: joi_1.default.number().min(0).max(1).required(),
    complexity: joi_1.default.number().min(0).max(1).required(),
    coverage: joi_1.default.number().min(0).max(1).required()
})
    .required();
const relationshipSchema = schemaBuilder_1.builder.object()
    .keys({
    targetId: joi_1.default.string().required(),
    type: joi_1.default.string().valid(...Object.values(domain_1.RelationshipType)).required(),
    strength: joi_1.default.number().min(0).max(1).required()
})
    .required();
// Export the schemas with proper references
exports.domainSchemas = {
    metrics: metricsSchema.build(),
    relationship: relationshipSchema.build(),
    domainNode: schemaBuilder_1.builder.object()
        .keys({
        id: joi_1.default.string().required(),
        name: joi_1.default.string().min(2).max(100).required(),
        type: joi_1.default.string().valid(...Object.values(domain_1.DomainType)).required(),
        metrics: metricsSchema.build(),
        relationships: joi_1.default.array().items(relationshipSchema.build()).default([])
    })
        .required()
        .build(),
    domain: schemaBuilder_1.builder.object()
        .keys({
        id: joi_1.default.string().required(),
        name: joi_1.default.string().min(2).max(100).required(),
        type: joi_1.default.string().valid(...Object.values(domain_1.DomainType)).required(),
        description: joi_1.default.string().max(500).optional(),
        metrics: metricsSchema.build(),
        relationships: joi_1.default.array().items(relationshipSchema.build()).default([])
    })
        .required()
        .build(),
    pattern: schemaBuilder_1.builder.object()
        .keys({
        id: joi_1.default.string().required(),
        name: joi_1.default.string().min(2).max(100).required(),
        description: joi_1.default.string().max(500).required(),
        domains: joi_1.default.array().items(schemaBuilder_1.builder.object().keys({
            id: joi_1.default.string().required(),
            name: joi_1.default.string().min(2).max(100).required(),
            type: joi_1.default.string().valid(...Object.values(domain_1.DomainType)).required(),
            metrics: metricsSchema.build(),
            relationships: joi_1.default.array().items(relationshipSchema.build()).default([])
        })).min(1).required(),
        type: joi_1.default.string().valid('architectural', 'design', 'anti-pattern').required(),
        confidence: joi_1.default.number().min(0).max(1).required()
    })
        .required()
        .build()
};
