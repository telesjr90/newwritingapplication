import React from 'react';
import { render as rtlRender, RenderOptions } from '@testing-library/react';
import { renderHook } from '@testing-library/react-hooks';
import { AnalysisProvider } from '../contexts/AnalysisContext';
import type { BeliefSystemStructure } from '../types/beliefSystem';

interface WrapperProps {
    children: React.ReactNode;
}

const Wrapper: React.FC<WrapperProps> = ({ children }) => (
    <AnalysisProvider>
        {children}
    </AnalysisProvider>
);

function customRender(
    ui: React.ReactElement,
    options?: Omit<RenderOptions, 'wrapper'>
) {
    return rtlRender(ui, { wrapper: Wrapper, ...options });
}

export * from '@testing-library/react';
export { customRender as render, renderHook };

// Test helpers
export const createTestId = (...parts: string[]): string => parts.join('-');

// Mock data creators
export const createMockBeliefSystem = (): BeliefSystemStructure => ({
    hierarchy: {
        core: {
            fundamentalBeliefs: [],
            weight: 0,
            stability: 0
        },
        supporting: {
            beliefs: [],
            connections: [],
            flexibility: 0
        }
    },
    networks: [],
    conflicts: [],
    values: {
        core: [],
        hierarchy: [],
        alignment: {
            beliefAlignment: 0,
            behaviorAlignment: 0,
            decisionAlignment: 0
        }
    }
}); 