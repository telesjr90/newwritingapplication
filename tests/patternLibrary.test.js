"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const patternLibrary_1 = require("../utils/patternLibrary");
const patternMatcher_1 = require("../utils/patternMatcher");
describe('Domain Pattern Library', () => {
    const library = new patternLibrary_1.DomainPatternLibrary();
    const matcher = new patternMatcher_1.PatternMatcher();
    test('contains comprehensive interaction patterns', () => {
        const patterns = library.patterns.interaction;
        expect(patterns.direct.support).toHaveLength.greaterThan(1);
        expect(patterns.direct.conflict).toHaveLength.greaterThan(0);
        expect(patterns.indirect.influence).toHaveLength.greaterThan(0);
        expect(patterns.composite.chain).toHaveLength.greaterThan(0);
    });
    test('contains transformation patterns', () => {
        const patterns = library.patterns.transformation;
        expect(patterns.structural.merge).toHaveLength.greaterThan(0);
        expect(patterns.dynamic.escalation).toBeDefined();
        expect(patterns.thematic.reflection).toBeDefined();
    });
    test('successfully matches patterns', () => {
        const relationship = createTestRelationship();
        const matches = matcher.matchPatterns(relationship);
        expect(matches).toHaveLength.greaterThan(0);
        expect(matches[0].confidence).toBeGreaterThan(0.7);
        expect(matches[0].matches).toBeDefined();
    });
    test('ranks and filters matches appropriately', () => {
        const relationship = createTestRelationship();
        const matches = matcher.matchPatterns(relationship);
        const topMatch = matches[0];
        expect(topMatch.confidence).toBeGreaterThan(matches[1].confidence);
        expect(matches.every(m => m.confidence > 0.5)).toBe(true);
    });
});
