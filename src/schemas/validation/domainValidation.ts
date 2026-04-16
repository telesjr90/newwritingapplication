import Joi from 'joi';
import { DomainType, RelationshipType } from '../../types/domain';

const metricSchema = Joi.number()
  .min(0)
  .max(1)
  .required()
  .messages({
    'number.min': '{#label} must be greater than or equal to 0',
    'number.max': '{#label} must be less than or equal to 1'
  });

const metricsSchema = Joi.object({
  stability: metricSchema,
  complexity: metricSchema,
  coverage: metricSchema
}).required();

const relationshipSchema = Joi.object({
  targetId: Joi.string().required(),
  type: Joi.string()
    .valid(...Object.values(RelationshipType))
    .required(),
  strength: metricSchema
});

export const createDomainSchema = Joi.object({
  name: Joi.string()
    .min(2)
    .max(100)
    .required()
    .messages({
      'string.min': 'Name must be at least 2 characters long',
      'string.max': 'Name cannot exceed 100 characters'
    }),
  type: Joi.string()
    .valid(...Object.values(DomainType))
    .required(),
  description: Joi.string()
    .max(500)
    .optional(),
  metrics: metricsSchema,
  relationships: Joi.array()
    .items(relationshipSchema)
    .default([])
});

export const updateDomainSchema = createDomainSchema
  .fork(['type'], (schema) => schema.optional())
  .fork(['metrics'], (schema) => schema.required());

export const domainQuerySchema = Joi.object({
  type: Joi.array()
    .items(Joi.string().valid(...Object.values(DomainType)))
    .single()
    .optional(),
  metrics: Joi.object({
    stability: Joi.object({
      min: Joi.number().min(0).max(1),
      max: Joi.number().min(0).max(1)
    }),
    complexity: Joi.object({
      min: Joi.number().min(0).max(1),
      max: Joi.number().min(0).max(1)
    }),
    coverage: Joi.object({
      min: Joi.number().min(0).max(1),
      max: Joi.number().min(0).max(1)
    })
  }).optional()
}); 