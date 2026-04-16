"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TextAnalyzer = void 0;
exports.processLargeText = processLargeText;
exports.analyzeText = analyzeText;
const workerManager_1 = require("./workerManager");
const CHUNK_SIZE = 50000; // 50KB chunks
const MAX_WORKERS = navigator.hardwareConcurrency || 4;
class TextAnalyzer {
    constructor(options = {}) {
        this.options = options;
        this.workers = [];
        this.activeChunks = new Map();
        this.progress = {
            processed: 0,
            total: 0,
            status: 'idle'
        };
        this.startTime = 0;
        this.initializeWorkers();
    }
    initializeWorkers() {
        for (let i = 0; i < MAX_WORKERS; i++) {
            const worker = (0, workerManager_1.createWorker)((result) => this.handleWorkerMessage(result), (error) => this.handleWorkerError(error));
            this.workers.push(worker);
        }
    }
    handleWorkerMessage(result) {
        // Handle successful worker results
        this.progress.processed += result.processedLength || 0;
        return result;
    }
    handleWorkerError(error) {
        this.progress.status = 'error';
        throw error;
    }
    async analyze(text, onProgress) {
        try {
            this.startTime = Date.now();
            this.progress = {
                processed: 0,
                total: text.length,
                status: 'processing'
            };
            // Split text into chunks
            const chunks = this.splitIntoChunks(text);
            // Process chunks in parallel
            const results = await this.processChunks(chunks, onProgress);
            // Merge results
            const mergedResults = this.mergeResults(results);
            this.progress.status = 'complete';
            onProgress?.(this.progress);
            return mergedResults;
        }
        catch (error) {
            this.progress.status = 'error';
            onProgress?.(this.progress);
            throw error;
        }
        finally {
            this.cleanup();
        }
    }
    splitIntoChunks(text) {
        const chunks = [];
        let start = 0;
        while (start < text.length) {
            // Find the next paragraph break or sentence end
            let end = start + CHUNK_SIZE;
            if (end < text.length) {
                end = text.indexOf('\n\n', end);
                if (end === -1) {
                    end = text.indexOf('. ', end);
                }
                if (end === -1) {
                    end = text.length;
                }
            }
            else {
                end = text.length;
            }
            chunks.push(text.slice(start, end));
            start = end;
        }
        return chunks;
    }
    async processChunks(chunks, onProgress) {
        const results = [];
        let workerIndex = 0;
        for (let i = 0; i < chunks.length; i++) {
            const worker = this.workers[workerIndex];
            const chunkPromise = new Promise((resolve) => {
                worker.analyze(chunks[i]);
                resolve({
                    characters: this.extractCharacters(chunks[i]),
                    themes: this.extractThemes(chunks[i]),
                    relationships: new Map(),
                    metadata: {
                        processedLength: chunks[i].length,
                        chunkCount: 1,
                        processingTime: 0
                    }
                });
            });
            this.activeChunks.set(i, chunkPromise);
            const result = await chunkPromise;
            results[i] = result;
            this.progress.processed += chunks[i].length;
            onProgress?.(this.progress);
            workerIndex = (workerIndex + 1) % this.workers.length;
        }
        return results;
    }
    extractCharacters(text) {
        // Simple character extraction based on capitalized words
        const matches = text.match(/[A-Z][a-z]+/g) || [];
        return matches.map(name => ({
            name,
            occurrences: [name],
            type: 'character'
        }));
    }
    extractThemes(text) {
        // Simple theme extraction (placeholder implementation)
        const commonThemes = ['love', 'war', 'peace', 'family', 'magic'];
        return commonThemes
            .filter(theme => text.toLowerCase().includes(theme))
            .map(theme => ({
            name: theme,
            strength: 1,
            references: [theme]
        }));
    }
    mergeResults(results) {
        // Initialize with default values
        const defaultResult = {
            characters: [],
            themes: [],
            relationships: new Map(),
            metadata: {
                processedLength: 0,
                chunkCount: 0,
                processingTime: 0
            }
        };
        if (!results || !results.length) {
            return defaultResult;
        }
        try {
            const characters = new Map();
            const themes = new Map();
            const relationships = new Map();
            results.forEach(result => {
                // Merge characters with proper ID generation
                result.characters?.forEach(char => {
                    if (!char.id) {
                        char.id = `char_${char.name.toLowerCase()}_${Date.now()}`;
                    }
                    characters.set(char.id, {
                        ...char,
                        occurrences: [...(characters.get(char.id)?.occurrences || []), ...(char.occurrences || [])]
                    });
                });
                // Merge themes
                result.themes?.forEach(theme => {
                    const key = theme.name;
                    if (themes.has(key)) {
                        const existing = themes.get(key);
                        themes.set(key, {
                            name: key,
                            strength: Math.max(existing.strength, theme.strength)
                        });
                    }
                    else {
                        themes.set(key, theme);
                    }
                });
                // Merge relationships
                if (result.relationships) {
                    result.relationships.forEach((value, key) => {
                        relationships.set(key, value);
                    });
                }
            });
            return {
                characters: Array.from(characters.values()),
                themes: Array.from(themes.values()),
                relationships: relationships,
                metadata: {
                    processedLength: this.progress.total,
                    chunkCount: results.length,
                    processingTime: Date.now() - this.startTime
                }
            };
        }
        catch (error) {
            console.error('Error merging results:', error);
            return defaultResult;
        }
    }
    cleanup() {
        this.workers.forEach(worker => {
            worker.terminate();
        });
        this.workers = [];
        this.activeChunks.clear();
    }
}
exports.TextAnalyzer = TextAnalyzer;
// Export the processLargeText function as a simplified interface
async function processLargeText(text) {
    const analyzer = new TextAnalyzer();
    return analyzer.analyze(text);
}
async function analyzeText(text) {
    const analyzer = new TextAnalyzer();
    return analyzer.analyze(text);
}
