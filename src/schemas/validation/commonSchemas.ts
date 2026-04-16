import Joi from 'joi';
import { builder } from '../../utils/validation/schemaBuilder';

export const commonSchemas = {
  // String schemas
  email: builder.string()
    .email()
    .required()
    .build(),

  password: builder.string()
    .password()
    .required()
    .build(),

  name: builder.string()
    .min(2)
    .max(100)
    .required()
    .build(),

  // Number schemas
  id: builder.number()
    .integer()
    .min(1)
    .required()
    .build(),

  // Pagination schemas
  pagination: builder.object<{
    page: number;
    limit: number;
    sort?: string;
    order?: 'asc' | 'desc';
  }>()
    .keys({
      page: Joi.number().integer().min(1).default(1),
      limit: Joi.number().integer().min(1).max(100).default(20),
      sort: Joi.string().optional(),
      order: Joi.string().valid('asc', 'desc').default('asc')
    })
    .build(),

  // Date schemas
  dateRange: builder.object<{
    startDate: string;
    endDate: string;
  }>()
    .keys({
      startDate: Joi.date().iso().required(),
      endDate: Joi.date().iso().min(Joi.ref('startDate')).required()
    })
    .build(),

  // Search schemas
  search: builder.object<{
    query: string;
    fields?: string[];
  }>()
    .keys({
      query: Joi.string().min(1).max(100).required(),
      fields: Joi.array().items(Joi.string()).optional()
    })
    .build()
}; 