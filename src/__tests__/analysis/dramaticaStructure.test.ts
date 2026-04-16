describe('Dramatica Structure Analysis', () => {
    const sampleText = loadTestFile('sample_story.txt');
    
    test('identifies correct story domains', async () => {
        const analysis = await analyzeText(sampleText);
        expect(analysis.dramatica.throughlines).toHaveLength(4);
        expect(analysis.dramatica.throughlines.map(t => t.domain))
            .toEqual(expect.arrayContaining(['Universe', 'Physics', 'Psychology', 'Mind']));
    });
    
    test('validates story structure', async () => {
        const analysis = await analyzeText(sampleText);
        const validation = validateDramaticaStructure(
            analysis.dramatica.throughlines,
            analysis.dramatica.storyPoints
        );
        expect(validation.isValid).toBe(true);
    });
}); 