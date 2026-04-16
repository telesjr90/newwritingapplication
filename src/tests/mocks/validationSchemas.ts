import Joi from 'joi';

export const userSchema = Joi.object({
  username: Joi.string()
    .alphanum()
    .min(3)
    .max(30)
    .required(),
  email: Joi.string()
    .email()
    .required(),
  password: Joi.string()
    .pattern(new RegExp('^[a-zA-Z0-9]{3,30}$'))
    .required(),
  role: Joi.string()
    .valid('user', 'admin')
    .default('user')
});

export const domainAnalysisSchema = Joi.object({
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
  tags: Joi.array()
    .items(Joi.string())
    .max(10)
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
  }).required()
});

export const querySchema = Joi.object({
  page: Joi.number()
    .integer()
    .min(1)
    .default(1),
  limit: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .default(20),
  sort: Joi.string()
    .valid('name', 'type', 'stability', 'complexity', 'coverage')
    .default('name'),
  order: Joi.string()
    .valid('asc', 'desc')
    .default('asc'),
  filter: Joi.object({
    type: Joi.array()
      .items(Joi.string().valid('core', 'supporting', 'generic')),
    stability: Joi.object({
      min: Joi.number().min(0).max(1),
      max: Joi.number().min(0).max(1)
    }),
    complexity: Joi.object({
      min: Joi.number().min(0).max(1),
      max: Joi.number().min(0).max(1)
    })
  }).default({})
}); 