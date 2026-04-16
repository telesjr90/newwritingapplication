import { TextAnalyzer } from '../../utils/textAnalysis';
import { WorkerPool } from '../../utils/workerPool';
import type { AnalysisChunk, WorkerMessage } from '../../types/worker';

describe('Worker Integration', () => {
    let workerPool: WorkerPool;
    
    beforeEach(() => {
        workerPool = new WorkerPool(2); // Use 2 workers for testing
    });
    
    afterEach(() => {
        workerPool.terminate();
    });

    it('should process text chunks in parallel', async () => {
        const chunks: AnalysisChunk[] = [
            { text: 'First chunk', startIndex: 0, options: {} },
            { text: 'Second chunk', startIndex: 11, options: {} },
            { text: 'Third chunk', startIndex: 23, options: {} }
        ];

        const results = await Promise.all(
            chunks.map(chunk => workerPool.processChunk(chunk))
        );

        expect(results).toHaveLength(3);
        results.forEach(result => {
            expect(result.error).toBeNull();
            expect(result.payload).toBeDefined();
        });
    });

    it('should handle worker errors gracefully', async () => {
        const invalidChunk: AnalysisChunk = {
            text: '', // Empty text should trigger error
            startIndex: 0,
            options: {}
        };

        await expect(workerPool.processChunk(invalidChunk))
            .rejects
            .toThrow('Invalid input');
    });

    it('should maintain correct order of results', async () => {
        const analyzer = new TextAnalyzer();
        const text = 'First. Second. Third.';
        
        const result = await analyzer.analyze(text);
        
        expect(result.metadata.chunkOrder).toEqual([0, 1, 2]);
        expect(result.metadata.processedLength).toBe(text.length);
    });
}); 