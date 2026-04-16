import { fireEvent, render, screen } from '../../../src/__tests__/utils/test-utils';
"use strict";
import { describe, it, expect, beforeEach, vi } from 'vitest';
import React from 'react';
;
import { HeuristicsChart } from '../../../components/visualization/HeuristicsChart';

const mockHeuristics = [
    {
        id: '1',
        name: 'High Effectiveness',
        description: 'Test description 1',
        effectiveness: 0.9,
        applications: ['App 1', 'App 2']
    },
    {
        id: '2',
        name: 'Low Effectiveness',
        description: 'Test description 2',
        effectiveness: 0.4,
        applications: ['App 3']
    }
];

describe('HeuristicsChart', () => {
    const mockSelect = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders chart with all heuristics initially', () => {
        render(<HeuristicsChart heuristics={mockHeuristics} onHeuristicSelect={mockSelect}/>);
        expect(screen.getByText('High Effectiveness')).toBeInTheDocument();
        expect(screen.getByText('Low Effectiveness')).toBeInTheDocument();
    });

    it('filters heuristics based on effectiveness', () => {
        render(<HeuristicsChart heuristics={mockHeuristics} onHeuristicSelect={mockSelect}/>);
        const filter = screen.getByRole('combobox', { name: /effectiveness/i });
        fireEvent.change(filter, { target: { value: 'high' } });
        expect(screen.getByText('High Effectiveness')).toBeInTheDocument();
        expect(screen.queryByText('Low Effectiveness')).not.toBeInTheDocument();
    });

    it('sorts heuristics by name', () => {
        render(<HeuristicsChart heuristics={mockHeuristics} onHeuristicSelect={mockSelect}/>);
        const sort = screen.getByRole('combobox', { name: /sort/i });
        fireEvent.change(sort, { target: { value: 'name' } });
        const labels = screen.getAllByRole('columnheader').map(el => el.textContent);
        expect(labels).toEqual(['High Effectiveness', 'Low Effectiveness']);
    });

    it('shows correct count of filtered heuristics', () => {
        render(<HeuristicsChart heuristics={mockHeuristics} onHeuristicSelect={mockSelect}/>);
        expect(screen.getByText('Showing 2 of 2 heuristics')).toBeInTheDocument();
        const filter = screen.getByRole('combobox', { name: /effectiveness/i });
        fireEvent.change(filter, { target: { value: 'high' } });
        expect(screen.getByText('Showing 1 of 2 heuristics')).toBeInTheDocument();
    });

    it('calls onHeuristicSelect when bar is clicked', () => {
        render(<HeuristicsChart heuristics={mockHeuristics} onHeuristicSelect={mockSelect}/>);
        const chart = screen.getByRole('img');
        fireEvent.click(chart, { clientX: 100, clientY: 100 }); // Simulate click on first bar
        expect(mockSelect).toHaveBeenCalledWith(mockHeuristics[0]);
    });
});
