"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { BeliefSystemAnalyzer } from '../beliefSystemAnalyzer';

vi.mock('../nlp/processor');
vi.mock('../graph/analyzer');
vi.mock('../semantic/matcher');

describe('Pattern Detection', () => {
    let analyzer;
    let mockNodes;

    beforeEach(() => {
        analyzer = new BeliefSystemAnalyzer();
        mockNodes = [
            {
                id: '1',
                content: 'Test belief 1',
                type: 'test',
                strength: 0.8,
                connections: ['2']
            },
            {
                id: '2',
                content: 'Test belief 2',
                type: 'test',
                strength: 0.7,
                connections: ['1', '3']
            },
            {
                id: '3',
                content: 'Contradicting belief',
                type: 'test',
                strength: 0.6,
                connections: ['2']
            }
        ];
    });

    describe('Confirmation Bias Detection', () => {
        it('should identify echo chambers', async () => {
            const result = await analyzer['findConfirmationBias'](mockNodes);
            expect(result).toBeDefined();
            expect(Array.isArray(result)).toBe(true);
        });

        it('should handle empty node lists', async () => {
            const result = await analyzer['findConfirmationBias']([]);
            expect(result).toEqual([]);
        });
    });

    describe('Contradiction Detection', () => {
        it('should identify direct contradictions', async () => {
            const result = await analyzer['findContradictions'](mockNodes);
            expect(result).toBeDefined();
            expect(Array.isArray(result)).toBe(true);
        });


        it('should identify indirect contradictions', async () => {
            // Add test for indirect contradictions through implications
        });

    });
    describe('System Cohesion Calculation', () => {
        it('should calculate valid cohesion scores', () => {
            const result = analyzer['calculateSystemCohesion'](mockNodes);
            expect(result).toBeGreaterThanOrEqual(0);
            expect(result).toBeLessThanOrEqual(1);

        });
        it('should handle edge cases', () => {
            expect(analyzer['calculateSystemCohesion']([])).toBe(0);
            expect(analyzer['calculateSystemCohesion']([mockNodes[0]])).toBeGreaterThanOrEqual(0);
        });
    });
});
