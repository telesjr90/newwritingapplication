import { fireEvent, render, screen } from '../../../src/__tests__/utils/test-utils';
"use strict";
import { describe, it, expect, beforeEach, vi } from 'vitest';
import React from 'react';
;
import { PatternChart } from '../../../components/visualization/PatternChart';

const mockPatterns = [
    {
        id: '1',
        type: 'thinking',
        description: 'Test thinking pattern',
        frequency: 0.8,
        impact: 0.7,
        examples: ['Example 1', 'Example 2']
    },
    {
        id: '2',
        type: 'decision',
        description: 'Test decision pattern',
        frequency: 0.6,
        impact: 0.5,
        examples: ['Example 3']
    }
];

describe('PatternChart', () => {
    const mockSelect = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders chart with correct data', () => {
        render(<PatternChart patterns={mockPatterns} onPatternTypeSelect={mockSelect}/>);
        expect(screen.getByRole('group')).toBeInTheDocument();
    });

    it('handles keyboard navigation', () => {
        render(<PatternChart patterns={mockPatterns} onPatternTypeSelect={mockSelect}/>);
        const chart = screen.getByRole('group');
        fireEvent.focus(chart);

        // Navigate with arrow keys
        fireEvent.keyDown(chart, { key: 'ArrowRight' });
        expect(screen.getByText(/decision patterns/i)).toBeInTheDocument();

        fireEvent.keyDown(chart, { key: 'ArrowLeft' });
        expect(screen.getByText(/thinking patterns/i)).toBeInTheDocument();

        // Select with Enter
        fireEvent.keyDown(chart, { key: 'Enter' });
        expect(mockSelect).toHaveBeenCalledWith('thinking');
    });

    it('shows accessibility instructions when focused', () => {
        render(<PatternChart patterns={mockPatterns} onPatternTypeSelect={mockSelect}/>);
        const chart = screen.getByRole('group');
        fireEvent.focus(chart);
        expect(screen.getByText(/use arrow keys to navigate/i)).toBeInTheDocument();
    });

    it('provides correct ARIA attributes', () => {
        render(<PatternChart patterns={mockPatterns} onPatternTypeSelect={mockSelect}/>);
        expect(screen.getByRole('group')).toHaveAttribute('aria-label', 'Pattern type distribution');
        expect(screen.getByRole('status')).toBeInTheDocument();
    });
});
