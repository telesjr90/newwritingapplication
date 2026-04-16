"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const processor_1 = require("../nlp/processor");
const analyzer_1 = require("../graph/analyzer");
const matcher_1 = require("../semantic/matcher");
describe('NLPProcessor', () => {
    let processor;
    beforeEach(() => {
        processor = new processor_1.NLPProcessor();
    });
    describe('getEmbedding', () => {
        it('should generate valid embeddings', async () => {
            const embedding = await processor.getEmbedding('test text');
            expect(Array.isArray(embedding)).toBeTruthy();
            expect(embedding.length).toBe(128);
        });
        it('should handle empty text', async () => {
            await expect(processor.getEmbedding('')).rejects.toThrow();
        });
    });
    describe('extractPropositions', () => {
        it('should extract valid propositions', async () => {
            const props = await processor.extractPropositions('Earth is round. Sky is blue.');
            expect(Array.isArray(props)).toBeTruthy();
            expect(props.length).toBeGreaterThan(0);
        });
    });
});
describe('GraphAnalyzer', () => {
    let analyzer;
    beforeEach(() => {
        analyzer = new analyzer_1.GraphAnalyzer();
    });
    describe('analyzeSubgraph', () => {
        it('should calculate valid metrics', () => {
            const result = analyzer.analyzeSubgraph([
                { id: '1', connections: ['2'] },
                { id: '2', connections: ['1', '3'] },
                { id: '3', connections: ['2'] }
            ]);
            expect(result.density).toBeGreaterThan(0);
            expect(result.clustering).toBeGreaterThanOrEqual(0);
            expect(result.cohesion).toBeLessThanOrEqual(1);
        });
    });
});
describe('SemanticMatcher', () => {
    let matcher;
    beforeEach(() => {
        matcher = new matcher_1.SemanticMatcher();
    });
    describe('calculateSimilarity', () => {
        it('should calculate valid similarity scores', async () => {
            const embedding1 = new Array(128).fill(0.1);
            const embedding2 = new Array(128).fill(0.2);
            const similarity = await matcher.calculateSimilarity(embedding1, embedding2);
            expect(similarity).toBeGreaterThanOrEqual(0);
            expect(similarity).toBeLessThanOrEqual(1);
        });
        it('should handle identical embeddings', async () => {
            const embedding = new Array(128).fill(0.5);
            const similarity = await matcher.calculateSimilarity(embedding, embedding);
            expect(similarity).toBe(1);
        });
    });
});
