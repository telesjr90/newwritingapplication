"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.builder = exports.SchemaBuilder = void 0;
const joi_1 = __importDefault(require("joi"));
class SchemaBuilder {
    constructor(schema) {
        this.schema = schema || joi_1.default.object();
    }
    // String rules
    string() {
        return new SchemaBuilder(joi_1.default.string());
    }
    email() {
        return new SchemaBuilder(joi_1.default.string().email());
    }
    password(min = 8, max = 100) {
        return new SchemaBuilder(joi_1.default.string()
            .min(min)
            .max(max)
            .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/)
            .messages({
            'string.pattern.base': 'Password must contain uppercase, lowercase, number and special character'
        }));
    }
    // Number rules
    number() {
        return new SchemaBuilder(joi_1.default.number());
    }
    integer() {
        return new SchemaBuilder(joi_1.default.number().integer());
    }
    range(min, max) {
        return new SchemaBuilder(joi_1.default.number().min(min).max(max));
    }
    // Array rules
    array() {
        return new SchemaBuilder(joi_1.default.array());
    }
    items(schema) {
        return new SchemaBuilder(joi_1.default.array().items(schema));
    }
    // Object rules
    object() {
        return new SchemaBuilder(joi_1.default.object());
    }
    keys(schema) {
        return new SchemaBuilder(joi_1.default.object(schema));
    }
    // Common rules
    required() {
        return new SchemaBuilder(this.schema.required());
    }
    optional() {
        return new SchemaBuilder(this.schema.optional());
    }
    default(value) {
        return new SchemaBuilder(this.schema.default(value));
    }
    // Validation
    validate(value, options) {
        return this.schema.validate(value, options);
    }
    // Build
    build() {
        return this.schema;
    }
    // String validation methods
    min(length) {
        return new SchemaBuilder(this.schema.min(length));
    }
    max(length) {
        return new SchemaBuilder(this.schema.max(length));
    }
    pattern(regex, name) {
        return new SchemaBuilder(this.schema.pattern(regex, name));
    }
    // Date validation methods
    date() {
        return new SchemaBuilder(joi_1.default.date());
    }
    iso() {
        return new SchemaBuilder(this.schema.iso());
    }
    minDate(date) {
        return new SchemaBuilder(this.schema.min(date));
    }
    maxDate(date) {
        return new SchemaBuilder(this.schema.max(date));
    }
    // Reference validation
    ref(path) {
        return new SchemaBuilder(joi_1.default.ref(path));
    }
    // Custom validation
    custom(fn) {
        return new SchemaBuilder(this.schema.custom((value, helpers) => {
            const result = fn(value);
            if (typeof result === 'string') {
                return helpers.error(result);
            }
            return result ? value : helpers.error('custom.invalid');
        }));
    }
    // Message customization
    messages(messages) {
        return new SchemaBuilder(this.schema.messages(messages));
    }
}
exports.SchemaBuilder = SchemaBuilder;
exports.builder = {
    string: () => new SchemaBuilder().string(),
    number: () => new SchemaBuilder().number(),
    array: () => new SchemaBuilder().array(),
    object: () => new SchemaBuilder().object(),
    date: () => new SchemaBuilder().date()
};
