"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// src/tests/imports.test.ts
const dialogflow_1 = require("@google-cloud/dialogflow");
const axios_1 = __importDefault(require("axios"));
const app_1 = __importDefault(require("firebase/app"));
require("firebase/auth");
require("firebase/database");
const test_utils_1 = require("./test-utils");
const NarrativeContext_1 = require("../contexts/NarrativeContext");
const performance_1 = require("../utils/performance");
const errorTracking_1 = require("../utils/errorTracking");
const cache_1 = require("../utils/cache");
const security_1 = require("../utils/security");
const test_1 = require("../config/test");
describe('Import Tests', () => {
    it('should import all dependencies correctly', () => {
        expect(dialogflow_1.SessionsClient).toBeDefined();
        expect(axios_1.default).toBeDefined();
        expect(app_1.default.app).toBeDefined();
    });
    it('imports test utilities correctly', () => {
        expect(test_utils_1.render).toBeDefined();
    });
    it('imports context correctly', () => {
        expect(NarrativeContext_1.NarrativeProvider).toBeDefined();
        expect(NarrativeContext_1.useNarrative).toBeDefined();
    });
    it('imports utilities correctly', () => {
        expect(performance_1.performanceMonitor).toBeDefined();
        expect(errorTracking_1.errorTracker).toBeDefined();
        expect(cache_1.narrativeCache).toBeDefined();
        expect(cache_1.userCache).toBeDefined();
        expect(security_1.securityService).toBeDefined();
    });
    it('imports mock data correctly', () => {
        expect(test_1.mockData.characters).toBeDefined();
        expect(test_1.mockData.plotPoints).toBeDefined();
        expect(Array.isArray(test_1.mockData.characters)).toBe(true);
        expect(Array.isArray(test_1.mockData.plotPoints)).toBe(true);
    });
});
