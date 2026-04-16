"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const analyzeDramaticaPatterns = (conflicts) => {
    const patterns = [];
    // Analyze sequential patterns
    const sequentialPatterns = analyzeSequentialPatterns(conflicts);
    patterns.push(...sequentialPatterns);
    // Analyze thematic patterns
    const thematicPatterns = analyzeThematicPatterns(conflicts);
    patterns.push(...thematicPatterns);
    // Analyze structural patterns
    const structuralPatterns = analyzeStructuralPatterns(conflicts);
    patterns.push(...structuralPatterns);
    return patterns;
};
const analyzeSequentialPatterns = (conflicts) => {
    const sequences = [];
    const windowSize = 3; // Look for patterns in groups of 3 conflicts
    for (let i = 0; i <= conflicts.length - windowSize; i++) {
        const window = conflicts.slice(i, i + windowSize);
        const pattern = identifySequencePattern(window);
        if (pattern)
            sequences.push(pattern);
    }
    return sequences;
};
const identifySequencePattern = (conflicts) => {
    // Calculate pattern characteristics
    const intensity = calculateIntensityProgression(conflicts);
    const throughlineImpact = aggregateThroughlineImpact(conflicts);
    const dramaticFunction = identifyDramaticFunction(conflicts);
    if (intensity.trend > 0.7) {
        return {
            type: 'Escalating Conflict',
            elements: ['Problem', 'Catalyst', 'Crisis'],
            throughlineImpact,
            progression: intensity.progression,
            characteristics: {
                intensity: intensity.value,
                complexity: calculateComplexity(conflicts),
                resolution: calculateResolutionStrength(conflicts),
                throughlineAlignment: calculateThroughlineAlignment(conflicts),
                dramaticFunction,
                quad: determineQuad(conflicts)
            }
        };
    }
    // Add more pattern types...
    return null;
};
const calculateIntensityProgression = (conflicts) => {
    const progression = conflicts.map((conflict, index) => ({
        phase: `Phase ${index + 1}`,
        value: calculateConflictIntensity(conflict),
        signpost: determineSignpost(conflict)
    }));
    const trend = progression.reduce((acc, curr, idx, arr) => {
        if (idx === 0)
            return 0;
        return acc + (curr.value - arr[idx - 1].value);
    }, 0) / (progression.length - 1);
    return {
        progression,
        trend,
        value: progression.reduce((acc, curr) => acc + curr.value, 0) / progression.length
    };
};
const calculateConflictIntensity = (conflict) => {
    const metrics = [
        // Story point impact
        Object.values(conflict.storyPoints).reduce((acc, val) => acc + val, 0) / 3,
        // Throughline impact
        Object.values(conflict.throughlineImpact).reduce((acc, val) => acc + val, 0) / 4,
        // Pattern complexity
        conflict.patterns.length / 5
    ];
    return metrics.reduce((acc, val) => acc + val, 0) / metrics.length;
};
const determineSignpost = (conflict) => {
    // Implement signpost determination based on Dramatica theory
    return 'Signpost';
};
const calculateComplexity = (conflicts) => {
    const metrics = [
        // Pattern variety
        new Set(conflicts.flatMap(c => c.patterns.map(p => p.type))).size / 10,
        // Throughline involvement
        new Set(conflicts.flatMap(c => Object.entries(c.throughlineImpact)
            .filter(([_, value]) => value > 0.3)
            .map(([key]) => key))).size / 4,
        // Story point complexity
        conflicts.reduce((acc, c) => acc + Object.values(c.storyPoints)
            .filter(v => v > 0.5).length, 0) / (conflicts.length * 3)
    ];
    return metrics.reduce((acc, val) => acc + val, 0) / metrics.length;
};
// ... rest of the implementation
