"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const characterDetection_1 = require("../utils/characterDetection");
const ctx = self;
// Handle incoming messages
ctx.addEventListener('message', async (event) => {
    const { type, payload, chunkId } = event.data;
    try {
        switch (type) {
            case 'ANALYZE_CHUNK':
                const result = await analyzeChunk(payload);
                ctx.postMessage({
                    type: 'CHUNK_COMPLETE',
                    payload: result,
                    chunkId,
                    error: null
                });
                break;
            case 'TERMINATE':
                ctx.close();
                break;
            default:
                throw new Error(`Unknown message type: ${type}`);
        }
    }
    catch (error) {
        ctx.postMessage({
            type: 'ERROR',
            payload: null,
            chunkId,
            error: error.message
        });
    }
});
async function analyzeChunk(chunk) {
    const { text, startIndex, options } = chunk;
    // Detect characters in chunk
    const characters = await (0, characterDetection_1.detectCharacters)(text);
    // Extract traits if enabled
    const traits = options.includeTraits
        ? await Promise.all(characters.map(char => (0, characterDetection_1.extractTraits)(char, text)))
        : [];
    // Extract relationships if enabled
    const relationships = options.includeRelationships
        ? await (0, characterDetection_1.extractRelationships)(characters, text)
        : new Map();
    return {
        characters,
        traits,
        relationships,
        startIndex
    };
}
