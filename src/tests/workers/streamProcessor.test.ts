import { StreamProcessor } from '../../workers/streamProcessor';
import type { ProcessingResult } from '../../types/worker';

describe('StreamProcessor', () => {
    let streamProcessor: StreamProcessor;
    let mockTextStream: ReadableStream<string>;
    
    beforeEach(() => {
        streamProcessor = new StreamProcessor();
    });

    it('should process text stream in chunks', async () => {
        // Create a mock text stream
        const text = 'This is a test text that will be processed in chunks.';
        mockTextStream = new ReadableStream({
            start(controller) {
                const chunks = text.match(/.{1,10}/g) || [];
                chunks.forEach(chunk => controller.enqueue(chunk));
                controller.close();
            }
        });

        const results = await streamProcessor.processStream(mockTextStream);
        
        expect(results).toBeDefined();
        expect(Array.isArray(results)).toBe(true);
        expect(results.length).toBeGreaterThan(0);
        
        // Verify each result has the correct structure
        results.forEach((result: ProcessingResult) => {
            expect(result).toHaveProperty('text');
            expect(result).toHaveProperty('analysis');
            expect(result).toHaveProperty('metadata');
            expect(result.metadata).toHaveProperty('chunkIndex');
            expect(result.metadata).toHaveProperty('processedLength');
            expect(result.metadata).toHaveProperty('processingTime');
        });
    });

    it('should call progress callback', async () => {
        const progressCallback = jest.fn();
        const text = 'Test text for progress tracking';
        mockTextStream = new ReadableStream({
            start(controller) {
                const chunks = text.match(/.{1,5}/g) || [];
                chunks.forEach(chunk => controller.enqueue(chunk));
                controller.close();
            }
        });

        await streamProcessor.processStream(mockTextStream, {
            onProgress: progressCallback
        });

        expect(progressCallback).toHaveBeenCalled();
        const calls = progressCallback.mock.calls;
        expect(calls[calls.length - 1][0]).toBe(text.length);
    });

    it('should handle empty stream', async () => {
        mockTextStream = new ReadableStream({
            start(controller) {
                controller.close();
            }
        });

        const results = await streamProcessor.processStream(mockTextStream);
        expect(results).toEqual([]);
    });

    it('should handle stream errors', async () => {
        mockTextStream = new ReadableStream({
            start(controller) {
                controller.error(new Error('Stream error'));
            }
        });

        await expect(streamProcessor.processStream(mockTextStream))
            .rejects
            .toThrow('Stream error');
    });

    it('should optimize chunk size based on available memory', () => {
        const customMemorySize = 1024 * 1024 * 512; // 512MB
        const processor = new StreamProcessor({
            chunkSize: customMemorySize
        });

        expect(processor['chunkSize']).toBeDefined();
        expect(processor['chunkSize']).toBeLessThanOrEqual(customMemorySize);
    });
}); 