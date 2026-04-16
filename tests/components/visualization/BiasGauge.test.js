import { act, fireEvent, render, screen } from '../../../src/__tests__/utils/test-utils';
"use strict";
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import React from 'react';
;
import { BiasGauge } from '../../../components/visualization/BiasGauge';

const mockBias = {
    id: '1',
    name: 'Test Bias',
    description: 'Test description',
    severity: 0.8,
    occurrences: [
        { text: 'Occurrence 1', position: 0 },
        { text: 'Occurrence 2', position: 10 }
    ]
};

describe('BiasGauge', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('renders gauge with correct severity', () => {
        render(<BiasGauge bias={mockBias}/>);
        expect(screen.getByText('80%')).toBeInTheDocument();
    });

    it('shows tooltip on hover', () => {
        render(<BiasGauge bias={mockBias}/>);
        fireEvent.mouseEnter(screen.getByText('80%').parentElement);
        expect(screen.getByText('Test Bias')).toBeInTheDocument();
        expect(screen.getByText('Test description')).toBeInTheDocument();
    });

    it('expands with occurrences after delay', () => {
        render(<BiasGauge bias={mockBias}/>);
        fireEvent.mouseEnter(screen.getByText('80%').parentElement);
        act(() => {
            vi.advanceTimersByTime(1000);
        });
        expect(screen.getByText('Occurrence 1')).toBeInTheDocument();
        expect(screen.getByText('Occurrence 2')).toBeInTheDocument();
    });

    it('calls onClick handler when clicked', () => {
        const mockClick = vi.fn();
        render(<BiasGauge bias={mockBias} onBiasClick={mockClick}/>);
        fireEvent.click(screen.getByText('80%').parentElement);
        expect(mockClick).toHaveBeenCalledWith(mockBias);
    });

    it('applies correct color based on severity', () => {
        const { rerender } = render(<BiasGauge bias={{ ...mockBias, severity: 0.8 }}/>);
        expect(screen.getByText('80%').parentElement.querySelector('.bg-red-500')).toBeInTheDocument();

        rerender(<BiasGauge bias={{ ...mockBias, severity: 0.5 }}/>);
        expect(screen.getByText('50%').parentElement.querySelector('.bg-yellow-500')).toBeInTheDocument();

        rerender(<BiasGauge bias={{ ...mockBias, severity: 0.3 }}/>);
        expect(screen.getByText('30%').parentElement.querySelector('.bg-green-500')).toBeInTheDocument();
    });
});
