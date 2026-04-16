import { 
    splitTextIntoChunks, 
    mergeAnalysisResults, 
    calculateConfidence 
} from '../analysis';
import type { TextAnalysis, DetectionResult } from '../../types/analysis';

describe('Analysis Utilities', () => {
    describe('splitTextIntoChunks', () => {
        it('should split text at natural break points', () => {
            const text = 'First paragraph.\n\nSecond paragraph.\n\nThird paragraph.';
            const chunks = splitTextIntoChunks(text, 20);
            
            expect(chunks).toHaveLength(3);
            expect(chunks[0].text).toBe('First paragraph.');
            expect(chunks[1].text).toBe('Second paragraph.');
            expect(chunks[2].text).toBe('Third paragraph.');
        });

        it('should respect maximum chunk size', () => {
            const longText = 'A'.repeat(100000);
            const chunks = splitTextIntoChunks(longText, 50000);
            
            expect(chunks.length).toBeGreaterThan(1);
            chunks.forEach(chunk => {
                expect(chunk.text.length).toBeLessThanOrEqual(50000);
            });
        });
    });

    describe('mergeAnalysisResults', () => {
        const mockResults: Partial<TextAnalysis>[] = [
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
            const merged = mergeAnalysisResults(mockResults);
            expect(merged.characters).toHaveLength(2);
        });

        it('should combine metadata correctly', () => {
            const merged = mergeAnalysisResults(mockResults);
            expect(merged.metadata.chunkCount).toBe(2);
            expect(merged.metadata.version).toBe('1.0.0');
        });
    });

    describe('calculateConfidence', () => {
        const mockResults: DetectionResult[] = [
            { confidence: 0.8, context: '"John said something."', lineNumber: 1, position: 0 },
            { confidence: 0.6, context: 'John went there.', lineNumber: 2, position: 100 }
        ];

        it('should calculate weighted confidence score', () => {
            const confidence = calculateConfidence(mockResults);
            expect(confidence).toBeGreaterThan(0);
            expect(confidence).toBeLessThanOrEqual(1);
        });

        it('should return 0 for empty results', () => {
            expect(calculateConfidence([])).toBe(0);
        });
    });
}); 