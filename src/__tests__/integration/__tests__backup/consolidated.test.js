"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const analysisService_1 = require("../../integration/analysisService");
const dramaticaApi_1 = require("../../api/dramaticaApi");
const fs_1 = require("fs");
const path_1 = __importDefault(require("path"));
describe('Consolidated System Integration', () => {
    let analysisService;
    beforeEach(() => {
        analysisService = new analysisService_1.AnalysisService();
    });
    test('full system integration', async () => {
        // Test data from consolidated fixtures
        const sampleText = (0, fs_1.readFileSync)(path_1.default.join(__dirname, '../fixtures/consolidated-sample.txt'), 'utf8');
        // Perform analysis
        const result = await analysisService.performIntegratedAnalysis(sampleText);
        // Verify all consolidated components
        expect(result.dramatica).toBeDefined();
        expect(result.characters).toBeDefined();
        expect(result.metadata).toBeDefined();
        // Verify API integration
        const apiResult = await dramaticaApi_1.DramaticaApi.analyzeThroughlines(sampleText);
        expect(result.dramatica.throughlines).toEqual(expect.objectContaining(apiResult));
        // Verify monitoring integration
        expect(global.performanceMetrics.get('analysis_duration')).toBeDefined();
    });
    test('consolidated error handling', async () => {
        const errorCases = [
            { input: '', expectedError: 'Invalid input' },
            { input: 'a'.repeat(50001), expectedError: 'Text too long' },
            { input: '{"invalid": "json"}', expectedError: 'Invalid format' }
        ];
        for (const { input, expectedError } of errorCases) {
            await expect(analysisService.performIntegratedAnalysis(input)).rejects.toThrow(expectedError);
        }
    });
});
