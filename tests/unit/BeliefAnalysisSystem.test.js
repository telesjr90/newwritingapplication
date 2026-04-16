"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { BeliefAnalysisSystem } from '../../utils/BeliefAnalysisSystem';

describe('Belief Analysis System', () => {
    let system;

    beforeEach(() => {
        system = new BeliefAnalysisSystem();
    });

    afterEach(() => {
        system.dispose();
    });

    it('should analyze beliefs', () => {
        const beliefs = [
            { id: 1, content: 'Test belief 1', confidence: 0.8 },
            { id: 2, content: 'Test belief 2', confidence: 0.6 }
        ];

        const analysis = system.analyzeBeliefs(beliefs);
        
        expect(analysis).toBeDefined();
        expect(analysis.beliefs).toHaveLength(2);
        expect(analysis.averageConfidence).toBe(0.7);
    });

    it('should detect patterns', () => {
        const handler = vi.fn();
        system.onPatternDetected(handler);

        const beliefs = [
            { id: 1, content: 'Similar belief 1', confidence: 0.8 },
            { id: 2, content: 'Similar belief 2', confidence: 0.7 },
            { id: 3, content: 'Different belief', confidence: 0.6 }
        ];

        system.analyzeBeliefs(beliefs);
        
        expect(handler).toHaveBeenCalledWith(expect.objectContaining({
            type: 'similarity',
            beliefs: expect.arrayContaining([
                expect.objectContaining({ id: 1 }),
                expect.objectContaining({ id: 2 })
            ])
        }));
    });

    it('should handle multiple pattern handlers', () => {
        const handlers = [vi.fn(), vi.fn(), vi.fn()];
        handlers.forEach(handler => system.onPatternDetected(handler));

        const beliefs = [
            { id: 1, content: 'Test belief', confidence: 0.8 }
        ];

        system.analyzeBeliefs(beliefs);
        
        handlers.forEach(handler => {
            expect(handler).toHaveBeenCalled();
        });
    });

    it('should remove pattern handlers', () => {
        const handler = vi.fn();
        const unsubscribe = system.onPatternDetected(handler);

        unsubscribe();

        const beliefs = [
            { id: 1, content: 'Test belief', confidence: 0.8 }
        ];

        system.analyzeBeliefs(beliefs);
        
        expect(handler).not.toHaveBeenCalled();
    });
});
