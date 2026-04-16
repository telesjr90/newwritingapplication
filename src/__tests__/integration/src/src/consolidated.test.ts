import { AnalysisService } from '../../integration/analysisService';
import { DramaticaApi } from '../../api/dramaticaApi';
import { readFileSync } from 'fs';
import path from 'path';

describe('Consolidated System Integration', () => {
    let analysisService: AnalysisService;
    
    beforeEach(() => {
        analysisService = new AnalysisService();
    });

    test('full system integration', async () => {
        // Test data from consolidated fixtures
        const sampleText = readFileSync(
            path.join(__dirname, '../fixtures/consolidated-sample.txt'),
            'utf8'
        );

        // Perform analysis
        const result = await analysisService.performIntegratedAnalysis(sampleText);

        // Verify all consolidated components
        expect(result.dramatica).toBeDefined();
        expect(result.characters).toBeDefined();
        expect(result.metadata).toBeDefined();

        // Verify API integration
        const apiResult = await DramaticaApi.analyzeThroughlines(sampleText);
        expect(result.dramatica.throughlines).toEqual(
            expect.objectContaining(apiResult)
        );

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
            await expect(
                analysisService.performIntegratedAnalysis(input)
            ).rejects.toThrow(expectedError);
        }
    });
}); 