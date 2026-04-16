"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.schemas = void 0;
const joi_1 = __importDefault(require("joi"));
const domainValidation_1 = require("./domainValidation");
// Common schemas
const idSchema = joi_1.default.string()
    .min(3)
    .max(100)
    .pattern(/^[a-zA-Z0-9_-]+$/)
    .required();
const paginationSchema = joi_1.default.object({
    page: joi_1.default.number()
        .integer()
        .min(1)
        .default(1),
    limit: joi_1.default.number()
        .integer()
        .min(1)
        .max(100)
        .default(20)
});
const sortingSchema = joi_1.default.object({
    sortBy: joi_1.default.string()
        .min(1)
        .max(50),
    order: joi_1.default.string()
        .valid('asc', 'desc')
        .default('asc')
});
// Auth schemas
const loginSchema = joi_1.default.object({
    email: joi_1.default.string()
        .email()
        .required(),
    password: joi_1.default.string()
        .min(8)
        .max(100)
        .required()
});
const registerSchema = joi_1.default.object({
    email: joi_1.default.string()
        .email()
        .required(),
    password: joi_1.default.string()
        .min(8)
        .max(100)
        .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
        .required()
        .messages({
        'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    }),
    name: joi_1.default.string()
        .min(2)
        .max(100)
        .required()
});
const refreshTokenSchema = joi_1.default.object({
    refreshToken: joi_1.default.string()
        .required()
});
exports.schemas = {
    domain: {
        create: domainValidation_1.createDomainSchema,
        update: domainValidation_1.updateDomainSchema,
        query: domainValidation_1.domainQuerySchema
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
