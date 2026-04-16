"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyzeProgressionPattern = exports.analyzeDramaticaQuad = exports.DRAMATICA_QUADS = void 0;
exports.DRAMATICA_QUADS = {
    Universe: {
        quad: 'Universe',
        opposites: [
            ['Past', 'Future'],
            ['Progress', 'Present'],
            ['Understanding', 'Doing'],
            ['Learning', 'Obtaining']
        ],
        dynamics: [
            ['Past', 'Progress'],
            ['Future', 'Present']
        ],
        companions: [
            ['Past', 'Present'],
            ['Future', 'Progress']
        ]
    },
    Physics: {
        quad: 'Physics',
        opposites: [
            ['Ability', 'Desire'],
            ['Knowledge', 'Thought']
        ],
        dynamics: [
            ['Ability', 'Knowledge'],
            ['Desire', 'Thought']
        ],
        companions: [
            ['Ability', 'Thought'],
            ['Desire', 'Knowledge']
        ]
    },
    Psychology: {
        quad: 'Psychology',
        opposites: [
            ['Memory', 'Projection'],
            ['Contemplation', 'Response']
        ],
        dynamics: [
            ['Memory', 'Contemplation'],
            ['Projection', 'Response']
        ],
        companions: [
            ['Memory', 'Response'],
            ['Projection', 'Contemplation']
        ]
    },
    Mind: {
        quad: 'Mind',
        opposites: [
            ['Knowledge', 'Thought'],
            ['Memory', 'Projection']
        ],
        dynamics: [
            ['Knowledge', 'Memory'],
            ['Thought', 'Projection']
        ],
        companions: [
            ['Knowledge', 'Projection'],
            ['Thought', 'Memory']
        ]
    }
};
const analyzeDramaticaQuad = (pattern) => {
    const quad = exports.DRAMATICA_QUADS[pattern.characteristics.quad];
    if (!quad)
        return { quadStrength: 0, elementBalance: 0, dynamicTension: 0 };
    // Calculate quad strength based on element presence
    const quadStrength = pattern.elements.reduce((strength, element) => {
        const isInQuad = quad.opposites.flat().includes(element) ||
            quad.dynamics.flat().includes(element) ||
            quad.companions.flat().includes(element);
        return strength + (isInQuad ? 1 : 0);
    }, 0) / pattern.elements.length;
    // Calculate element balance
    const elementBalance = calculateElementBalance(pattern.elements, quad);
    // Calculate dynamic tension
    const dynamicTension = calculateDynamicTension(pattern.elements, quad);
    return {
        quadStrength,
        elementBalance,
        dynamicTension
    };
};
exports.analyzeDramaticaQuad = analyzeDramaticaQuad;
const calculateElementBalance = (elements, quad) => {
    let balance = 0;
    // Check opposite pairs
    quad.opposites.forEach(([a, b]) => {
        const hasA = elements.includes(a);
        const hasB = elements.includes(b);
        if (hasA && hasB)
            balance += 1; // Perfect balance
        else if (hasA || hasB)
            balance += 0.5; // Partial balance
    });
    return balance / quad.opposites.length;
};
const calculateDynamicTension = (elements, quad) => {
    let tension = 0;
    // Check dynamic relationships
    quad.dynamics.forEach(([a, b]) => {
        const hasA = elements.includes(a);
        const hasB = elements.includes(b);
        if (hasA && hasB)
            tension += 1;
    });
    return tension / quad.dynamics.length;
};
const analyzeProgressionPattern = (pattern) => {
    // Calculate phase alignment
    const phaseAlignment = pattern.progression.reduce((alignment, phase, index, arr) => {
        if (index === 0)
            return alignment;
        const prevPhase = arr[index - 1];
        return alignment + (1 - Math.abs(phase.value - prevPhase.value));
    }, 0) / (pattern.progression.length - 1);
    // Calculate signpost progression
    const signpostProgression = pattern.progression.reduce((prog, phase, index) => {
        const expectedValue = index / (pattern.progression.length - 1);
        return prog + (1 - Math.abs(phase.value - expectedValue));
    }, 0) / pattern.progression.length;
    // Calculate throughline integration
    const throughlineIntegration = Object.values(pattern.throughlineImpact)
        .reduce((sum, val) => sum + val, 0) / Object.keys(pattern.throughlineImpact).length;
    return {
        phaseAlignment,
        signpostProgression,
        throughlineIntegration
    };
};
exports.analyzeProgressionPattern = analyzeProgressionPattern;
