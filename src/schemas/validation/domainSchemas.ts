import Joi from 'joi';
import { builder } from '../../utils/validation/schemaBuilder';
import { DomainType, RelationshipType } from '../../types/domain';

// Create schema definitions first
const metricsSchema = builder.object<{
  stability: number;
  complexity: number;
  coverage: number;
}>()
  .keys({
    stability: Joi.number().min(0).max(1).required(),
    complexity: Joi.number().min(0).max(1).required(),
    coverage: Joi.number().min(0).max(1).required()
  })
  .required();

const relationshipSchema = builder.object<{
  targetId: string;
  type: RelationshipType;
  strength: number;
}>()
  .keys({
    targetId: Joi.string().required(),
    type: Joi.string().valid(...Object.values(RelationshipType)).required(),
    strength: Joi.number().min(0).max(1).required()
  })
  .required();

// Export the schemas with proper references
export const domainSchemas = {
  metrics: metricsSchema.build(),
  relationship: relationshipSchema.build(),

  domainNode: builder.object<{
    id: string;
    name: string;
    type: DomainType;
    metrics: any;
    relationships: any[];
  }>()
    .keys({
      id: Joi.string().required(),
      name: Joi.string().min(2).max(100).required(),
      type: Joi.string().valid(...Object.values(DomainType)).required(),
      metrics: metricsSchema.build(),
      relationships: Joi.array().items(relationshipSchema.build()).default([])
    })
    .required()
    .build(),

  domain: builder.object<{
    id: string;
    name: string;
    type: DomainType;
    description?: string;
    metrics: any;
    relationships: any[];
  }>()
    .keys({
      id: Joi.string().required(),
      name: Joi.string().min(2).max(100).required(),
      type: Joi.string().valid(...Object.values(DomainType)).required(),
      description: Joi.string().max(500).optional(),
      metrics: metricsSchema.build(),
      relationships: Joi.array().items(relationshipSchema.build()).default([])
    })
    .required()
    .build(),

  pattern: builder.object<{
    id: string;
    name: string;
    description: string;
    domains: any[];
    type: 'architectural' | 'design' | 'anti-pattern';
    confidence: number;
  }>()
    .keys({
      id: Joi.string().required(),
      name: Joi.string().min(2).max(100).required(),
      description: Joi.string().max(500).required(),
      domains: Joi.array().items(builder.object().keys({
        id: Joi.string().required(),
        name: Joi.string().min(2).max(100).required(),
        type: Joi.string().valid(...Object.values(DomainType)).required(),
        metrics: metricsSchema.build(),
        relationships: Joi.array().items(relationshipSchema.build()).default([])
      })).min(1).required(),
      type: Joi.string().valid('architectural', 'design', 'anti-pattern').required(),
      confidence: Joi.number().min(0).max(1).required()
    })
    .required()
    .build()
}; 