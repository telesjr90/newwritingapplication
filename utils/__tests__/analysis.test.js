"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const analysis_1 = require("../analysis");
describe('Analysis Utilities', () => {
    describe('splitTextIntoChunks', () => {
        it('should split text at natural break points', () => {
            const text = 'First paragraph.\n\nSecond paragraph.\n\nThird paragraph.';
            const chunks = (0, analysis_1.splitTextIntoChunks)(text, 20);
            expect(chunks).toHaveLength(3);
            expect(chunks[0].text).toBe('First paragraph.');
            expect(chunks[1].text).toBe('Second paragraph.');
            expect(chunks[2].text).toBe('Third paragraph.');
        });
        it('should respect maximum chunk size', () => {
            const longText = 'A'.repeat(100000);
            const chunks = (0, analysis_1.splitTextIntoChunks)(longText, 50000);
            expect(chunks.length).toBeGreaterThan(1);
            chunks.forEach(chunk => {
                expect(chunk.text.length).toBeLessThanOrEqual(50000);
            });
        });
    });
    describe('mergeAnalysisResults', () => {
        const mockResults = [
            {
                characters: [{ name: 'John', occurrences: [] }],
                traits: [['John', [{ name: 'brave', category: 'personality' }]]],
                relationships: [['John', [{ targetId: 'Mary', type: 'friend' }]]]
            },
            {
                characters: [{ name: 'Mary', occurrences: [] }],
                traits: [['Mary', [{ name: 'kind', category: 'personality' }]]],
                relationships: [['Mary', [{ targetId: 'John', type: 'friend' }]]]
            }
        ];
        it('should merge characters without duplicates', () => {
            const merged = (0, analysis_1.mergeAnalysisResults)(mockResults);
            expect(merged.characters).toHaveLength(2);
        });
        it('should combine metadata correctly', () => {
            const merged = (0, analysis_1.mergeAnalysisResults)(mockResults);
            expect(merged.metadata.chunkCount).toBe(2);
            expect(merged.metadata.version).toBe('1.0.0');
        });
    });
    describe('calculateConfidence', () => {
        const mockResults = [
            { confidence: 0.8, context: '"John said something."', lineNumber: 1, position: 0 },
            { confidence: 0.6, context: 'John went there.', lineNumber: 2, position: 100 }
        ];
        it('should calculate weighted confidence score', () => {
            const confidence = (0, analysis_1.calculateConfidence)(mockResults);
            expect(confidence).toBeGreaterThan(0);
            expect(confidence).toBeLessThanOrEqual(1);
        });
        it('should return 0 for empty results', () => {
            expect((0, analysis_1.calculateConfidence)([])).toBe(0);
        });
    });
});
