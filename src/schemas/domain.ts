import Joi from 'joi';

export const domainSchema = Joi.object({
  id: Joi.string().required(),
  name: Joi.string()
    .min(2)
    .max(100)
    .required(),
  type: Joi.string()
    .valid('core', 'supporting', 'generic')
    .required(),
  description: Joi.string()
    .max(500)
    .optional(),
  metrics: Joi.object({
    stability: Joi.number()
      .min(0)
      .max(1)
      .required(),
    complexity: Joi.number()
      .min(0)
      .max(1)
      .required(),
    coverage: Joi.number()
      .min(0)
      .max(1)
      .required()
  }).required(),
  relationships: Joi.array().items(
    Joi.object({
      targetId: Joi.string().required(),
      type: Joi.string()
        .valid('depends', 'supports', 'conflicts')
        .required(),
      strength: Joi.number()
        .min(0)
        .max(1)
        .required()
    })
  ).default([])
});

export const domainUpdateSchema = domainSchema.fork(
  ['id', 'type'],
  (schema) => schema.optional()
);

export const domainQuerySchema = Joi.object({
  type: Joi.array()
    .items(Joi.string().valid('core', 'supporting', 'generic'))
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