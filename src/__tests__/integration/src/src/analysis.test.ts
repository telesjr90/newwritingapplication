import { AnalysisService } from '../../integration/analysisService';
import { DramaticaApi } from '../../api/dramaticaApi';
import { createTestEngine } from '../utils/test-helpers';

describe('Analysis Integration Tests', () => {
    let analysisService: AnalysisService;

    beforeEach(() => {
        analysisService = new AnalysisService();
    });

    test('should perform complete analysis flow', async () => {
        const sampleText = `
            John faced his greatest challenge yet. 
            As the determined hero, he knew Mary would oppose his every move.
            But with Bob's guidance, he pressed forward.
        `;

        const result = await analysisService.performIntegratedAnalysis(sampleText);

        expect(result.dramatica).toBeDefined();
        expect(result.characters).toHaveLength(3);
        expect(result.metadata.processingTime).toBeDefined();
    });

    test('should handle API integration', async () => {
        const text = 'Sample analysis text';
        
        const [localAnalysis, apiAnalysis] = await Promise.all([
            analysisService.performIntegratedAnalysis(text),
            DramaticaApi.analyzeThroughlines(text)
        ]);

        expect(localAnalysis.dramatica.throughlines).toEqual(
            expect.objectContaining(apiAnalysis)
        );
    });
}); 