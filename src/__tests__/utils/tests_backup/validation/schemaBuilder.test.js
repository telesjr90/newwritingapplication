"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const schemaBuilder_1 = require("../../../utils/validation/schemaBuilder");
describe('SchemaBuilder', () => {
    describe('string validation', () => {
        it('validates string fields', () => {
            const schema = schemaBuilder_1.builder.string().required().build();
            expect(schema.validate('test').error).toBeUndefined();
            expect(schema.validate(123).error).toBeDefined();
        });
        it('validates email format', () => {
            const schema = schemaBuilder_1.builder.string().email().required().build();
            expect(schema.validate('test@example.com').error).toBeUndefined();
            expect(schema.validate('invalid-email').error).toBeDefined();
        });
        it('validates password requirements', () => {
            const schema = schemaBuilder_1.builder.string().password().required().build();
            expect(schema.validate('Password123!').error).toBeUndefined();
            expect(schema.validate('weak').error).toBeDefined();
        });
    });
    describe('number validation', () => {
        it('validates number fields', () => {
            const schema = schemaBuilder_1.builder.number().required().build();
            expect(schema.validate(123).error).toBeUndefined();
            expect(schema.validate('123').error).toBeDefined();
        });
        it('validates integer fields', () => {
            const schema = schemaBuilder_1.builder.number().integer().required().build();
            expect(schema.validate(123).error).toBeUndefined();
            expect(schema.validate(123.45).error).toBeDefined();
        });
        it('validates number ranges', () => {
            const schema = schemaBuilder_1.builder.number().range(0, 100).required().build();
            expect(schema.validate(50).error).toBeUndefined();
            expect(schema.validate(150).error).toBeDefined();
        });
    });
    describe('array validation', () => {
        it('validates arrays', () => {
            const schema = schemaBuilder_1.builder.array().items(schemaBuilder_1.builder.string().build()).build();
            expect(schema.validate(['test']).error).toBeUndefined();
            expect(schema.validate([123]).error).toBeDefined();
        });
    });
    describe('object validation', () => {
        it('validates objects', () => {
            const schema = schemaBuilder_1.builder.object()
                .keys({
                name: schemaBuilder_1.builder.string().required().build(),
                age: schemaBuilder_1.builder.number().integer().required().build()
            })
                .build();
            expect(schema.validate({ name: 'test', age: 25 }).error).toBeUndefined();
            expect(schema.validate({ name: 'test' }).error).toBeDefined();
        });
    });
});
