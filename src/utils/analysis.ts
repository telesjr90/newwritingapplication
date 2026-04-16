import type { 
    TextAnalysis, 
    AnalysisChunk, 
    DetectionResult 
} from '@/utils/types/analysis';

export const splitTextIntoChunks = (
    text: string,
    chunkSize: number = 50000
): AnalysisChunk[] => {
    const chunks: AnalysisChunk[] = [];
    let startIndex = 0;

    while (startIndex < text.length) {
        let endIndex = startIndex + chunkSize;
        
        // Find a natural break point
        if (endIndex < text.length) {
            const nextParagraph = text.indexOf('\n\n', endIndex);
            const nextSentence = text.indexOf('. ', endIndex);
            
            if (nextParagraph !== -1 && nextParagraph - endIndex < 1000) {
                endIndex = nextParagraph;
            } else if (nextSentence !== -1 && nextSentence - endIndex < 500) {
                endIndex = nextSentence + 1;
            }
        }

        chunks.push({
            text: text.slice(startIndex, endIndex),
            startIndex,
            options: {}
        });

        startIndex = endIndex;
    }

    return chunks;
};

export const mergeAnalysisResults = (
    results: Partial<TextAnalysis>[]
): TextAnalysis => {
    const merged: TextAnalysis = {
        characters: [],
        traits: [],
        relationships: [],
        metadata: {
            processedLength: 0,
            chunkCount: results.length,
            processingTime: 0,
            timestamp: Date.now(),
            version: '1.0.0'
        }
    };

    results.forEach(result => {
        if (result.characters) {
            merged.characters.push(...result.characters);
        }
        if (result.traits) {
            merged.traits.push(...result.traits);
        }
        if (result.relationships) {
            merged.relationships.push(...result.relationships);
        }
        if (result.metadata) {
            merged.metadata.processedLength += result.metadata.processedLength;
            merged.metadata.processingTime += result.metadata.processingTime;
        }
    });

    // Deduplicate and normalize results
    merged.characters = deduplicateCharacters(merged.characters);
    merged.traits = normalizeTraits(merged.traits);
    merged.relationships = normalizeRelationships(merged.relationships);

    return merged;
};

export const calculateConfidence = (
    results: DetectionResult[]
): number => {
    if (!results.length) {return 0;}

    const weights = results.map((result, index) => {
        // More recent mentions have higher weight
        const recency = index / results.length;
        // Higher individual confidence increases weight
        const confidence = result.confidence;
        // Context quality affects weight
        const contextQuality = calculateContextQuality(result.context);

        return (recency * 0.4 + confidence * 0.4 + contextQuality * 0.2);
    });

    const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
    return totalWeight / weights.length;
};

const calculateContextQuality = (context: string): number => {
    // Implement context quality heuristics
    const hasQuotes = /["'].*["']/.test(context);
    const hasActionVerbs = /\b(?:said|went|thought|felt|did)\b/i.test(context);
    const hasProperSentence = /[A-Z].*[.!?]/.test(context);

    let quality = 0.5;
    if (hasQuotes) {quality += 0.2;}
    if (hasActionVerbs) {quality += 0.2;}
    if (hasProperSentence) {quality += 0.1;}

    return Math.min(1, quality);
}; 
