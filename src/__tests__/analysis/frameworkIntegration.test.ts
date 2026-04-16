import { AnalysisManager } from '../utils/analysisManager';
import { CustomNarrativeFramework } from '../types/customNarrativeFramework';

describe('Framework Integration', () => {
    const customFramework: CustomNarrativeFramework = {
        id: 'test-framework',
        name: 'Test Framework',
        elements: [
            {
                id: 'hero-journey',
                title: 'Hero\'s Journey',
                description: 'Character growth through challenges and transformation'
            },
            {
                id: 'conflict-resolution',
                title: 'Conflict Resolution',
                description: 'Process of overcoming obstacles and resolving tensions'
            }
        ]
    };

    const analysisManager = new AnalysisManager(customFramework);

    test('integrates custom framework with Dramatica analysis', async () => {
        const text = 'Sample story text...';
        const analysis = await analysisManager.analyzeText(text);

        expect(analysis.throughlines).toBeDefined();
        expect(analysis.storyPoints).toBeDefined();
        expect(analysis.validation.isValid).toBe(true);
    });

    test('preserves custom framework elements in analysis', async () => {
        const text = 'Sample story text...';
        const analysis = await analysisManager.analyzeText(text);

        // Check if custom elements are properly mapped
        const customElements = Object.values(analysis.throughlines)
            .flatMap(t => t.elements)
            .filter(e => customFramework.elements
                .some(ce => ce.id === e.originalFrameworkId));

        expect(customElements.length).toBeGreaterThan(0);
    });
}); 