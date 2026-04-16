"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.commonSchemas = void 0;
const joi_1 = __importDefault(require("joi"));
const schemaBuilder_1 = require("../../utils/validation/schemaBuilder");
exports.commonSchemas = {
    // String schemas
    email: schemaBuilder_1.builder.string()
        .email()
        .required()
        .build(),
    password: schemaBuilder_1.builder.string()
        .password()
        .required()
        .build(),
    name: schemaBuilder_1.builder.string()
        .min(2)
        .max(100)
        .required()
        .build(),
    // Number schemas
    id: schemaBuilder_1.builder.number()
        .integer()
        .min(1)
        .required()
        .build(),
    // Pagination schemas
    pagination: schemaBuilder_1.builder.object()
        .keys({
        page: joi_1.default.number().integer().min(1).default(1),
        limit: joi_1.default.number().integer().min(1).max(100).default(20),
        sort: joi_1.default.string().optional(),
        order: joi_1.default.string().valid('asc', 'desc').default('asc')
    })
        .build(),
    // Date schemas
    dateRange: schemaBuilder_1.builder.object()
        .keys({
        startDate: joi_1.default.date().iso().required(),
        endDate: joi_1.default.date().iso().min(joi_1.default.ref('startDate')).required()
    })
        .build(),
    // Search schemas
    search: schemaBuilder_1.builder.object()
        .keys({
        query: joi_1.default.string().min(1).max(100).required(),
        fields: joi_1.default.array().items(joi_1.default.string()).optional()
    })
        .build()
};
