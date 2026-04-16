import Joi from 'joi';
import { createDomainSchema, updateDomainSchema, domainQuerySchema } from './domainValidation';

export interface SchemaRegistry {
  domain: {
    create: Joi.ObjectSchema;
    update: Joi.ObjectSchema;
    query: Joi.ObjectSchema;
  };
  auth: {
    login: Joi.ObjectSchema;
    register: Joi.ObjectSchema;
    refreshToken: Joi.ObjectSchema;
  };
  common: {
    id: Joi.StringSchema;
    pagination: Joi.ObjectSchema;
    sorting: Joi.ObjectSchema;
  };
}

// Common schemas
const idSchema = Joi.string()
  .min(3)
  .max(100)
  .pattern(/^[a-zA-Z0-9_-]+$/)
  .required();

const paginationSchema = Joi.object({
  page: Joi.number()
    .integer()
    .min(1)
    .default(1),
  limit: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .default(20)
});

const sortingSchema = Joi.object({
  sortBy: Joi.string()
    .min(1)
    .max(50),
  order: Joi.string()
    .valid('asc', 'desc')
    .default('asc')
});

// Auth schemas
const loginSchema = Joi.object({
  email: Joi.string()
    .email()
    .required(),
  password: Joi.string()
    .min(8)
    .max(100)
    .required()
});

const registerSchema = Joi.object({
  email: Joi.string()
    .email()
    .required(),
  password: Joi.string()
    .min(8)
    .max(100)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .required()
    .messages({
      'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    }),
  name: Joi.string()
    .min(2)
    .max(100)
    .required()
});

const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string()
    .required()
});

export const schemas: SchemaRegistry = {
  domain: {
    create: createDomainSchema,
    update: updateDomainSchema,
    query: domainQuerySchema
  },
  auth: {
    login: loginSchema,
    register: registerSchema,
    refreshToken: refreshTokenSchema
  },
  common: {
    id: idSchema,
    pagination: paginationSchema,
    sorting: sortingSchema
  }
}; 