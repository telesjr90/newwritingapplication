"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.querySchema = exports.domainAnalysisSchema = exports.userSchema = void 0;
const joi_1 = __importDefault(require("joi"));
exports.userSchema = joi_1.default.object({
    username: joi_1.default.string()
        .alphanum()
        .min(3)
        .max(30)
        .required(),
    email: joi_1.default.string()
        .email()
        .required(),
    password: joi_1.default.string()
        .pattern(new RegExp('^[a-zA-Z0-9]{3,30}$'))
        .required(),
    role: joi_1.default.string()
        .valid('user', 'admin')
        .default('user')
});
exports.domainAnalysisSchema = joi_1.default.object({
    name: joi_1.default.string()
        .min(2)
        .max(100)
        .required(),
    type: joi_1.default.string()
        .valid('core', 'supporting', 'generic')
        .required(),
    description: joi_1.default.string()
        .max(500)
        .optional(),
    tags: joi_1.default.array()
        .items(joi_1.default.string())
        .max(10)
        .optional(),
    metrics: joi_1.default.object({
        stability: joi_1.default.number()
            .min(0)
            .max(1)
            .required(),
        complexity: joi_1.default.number()
            .min(0)
            .max(1)
            .required(),
        coverage: joi_1.default.number()
            .min(0)
            .max(1)
            .required()
    }).required()
});
exports.querySchema = joi_1.default.object({
    page: joi_1.default.number()
        .integer()
        .min(1)
        .default(1),
    limit: joi_1.default.number()
        .integer()
        .min(1)
        .max(100)
        .default(20),
    sort: joi_1.default.string()
        .valid('name', 'type', 'stability', 'complexity', 'coverage')
        .default('name'),
    order: joi_1.default.string()
        .valid('asc', 'desc')
        .default('asc'),
    filter: joi_1.default.object({
        type: joi_1.default.array()
            .items(joi_1.default.string().valid('core', 'supporting', 'generic')),
        stability: joi_1.default.object({
            min: joi_1.default.number().min(0).max(1),
            max: joi_1.default.number().min(0).max(1)
        }),
        complexity: joi_1.default.object({
            min: joi_1.default.number().min(0).max(1),
            max: joi_1.default.number().min(0).max(1)
        })
    }).default({})
});
