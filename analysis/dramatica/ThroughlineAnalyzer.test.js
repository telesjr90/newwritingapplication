"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ThroughlineAnalyzer_1 = require("./ThroughlineAnalyzer");
describe('ThroughlineAnalyzer', () => {
    let analyzer;
    beforeEach(() => {
        analyzer = new ThroughlineAnalyzer_1.ThroughlineAnalyzer();
    });
    test('should analyze all throughline types', async () => {
        const text = `
            The kingdom faced a physical threat from invaders.
            John struggled with his inner doubts about leadership.
            Mary represented the established order's resistance to change.
            Their conflict reflected deeper societal issues.
        `;
        const result = await analyzer.analyze(text);
        expect(result.overall).toBeDefined();
        expect(result.main_character).toBeDefined();
        expect(result.impact_character).toBeDefined();
        expect(result.relationship).toBeDefined();
    });
    test('should correctly identify domains', async () => {
        const physicsText = 'The battle raged across the physical landscape';
        const mindText = 'He contemplated the logical implications';
        const physicsResult = await analyzer.analyze(physicsText);
        const mindResult = await analyzer.analyze(mindText);
        expect(physicsResult.overall.domain).toBe('Physics');
        expect(mindResult.overall.domain).toBe('Mind');
    });
});
