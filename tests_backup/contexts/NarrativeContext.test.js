import { fireEvent, render, screen } from '../../src/__tests__/utils/test-utils';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
;
import { NarrativeProvider, useNarrative } from '../../contexts/NarrativeContext';

describe('NarrativeContext', () => {
    const TestComponent = () => {
        const { state, dispatch } = useNarrative();
        return (
            <div>
                <div data-testid="state">{JSON.stringify(state)}</div>
                <button
                    data-testid="update-button"
                    onClick={() => dispatch({ type: 'UPDATE_STORY', payload: { title: 'New Title' } })}
                >
                    Update Story
                </button>
            </div>
        );
    };

    beforeEach(() => {
        // Clear any previous state
        localStorage.clear();
    });

    afterEach(() => {
        // Clean up
        localStorage.clear();
    });

    it('provides initial state', () => {
        render(
            <NarrativeProvider>
                <TestComponent />
            </NarrativeProvider>
        );

        const stateElement = screen.getByTestId('state');
        const state = JSON.parse(stateElement.textContent);
        expect(state).toEqual({
            story: {
                title: '',
                content: '',
                characters: [],
                scenes: [],
                themes: []
            },
            analysis: null,
            loading: false,
            error: null
        });
    });

    it('updates state through dispatch', () => {
        render(
            <NarrativeProvider>
                <TestComponent />
            </NarrativeProvider>
        );

        const updateButton = screen.getByTestId('update-button');
        fireEvent.click(updateButton);

        const stateElement = screen.getByTestId('state');
        const state = JSON.parse(stateElement.textContent);
        expect(state.story.title).toBe('New Title');
    });

    it('persists state to localStorage', () => {
        render(
            <NarrativeProvider>
                <TestComponent />
            </NarrativeProvider>
        );

        const updateButton = screen.getByTestId('update-button');
        fireEvent.click(updateButton);

        const savedState = JSON.parse(localStorage.getItem('narrativeState'));
        expect(savedState.story.title).toBe('New Title');
    });

    it('loads persisted state from localStorage', () => {
        const initialState = {
            story: {
                title: 'Persisted Title',
                content: 'Persisted Content',
                characters: [],
                scenes: [],
                themes: []
            },
            analysis: null,
            loading: false,
            error: null
        };
        localStorage.setItem('narrativeState', JSON.stringify(initialState));

        render(
            <NarrativeProvider>
                <TestComponent />
            </NarrativeProvider>
        );

        const stateElement = screen.getByTestId('state');
        const state = JSON.parse(stateElement.textContent);
        expect(state.story.title).toBe('Persisted Title');
    });

    it('handles invalid persisted state', () => {
        // Mock console.error to prevent error output in tests
        const consoleError = vi.spyOn(console, 'error').mockImplementation(() => { });

        localStorage.setItem('narrativeState', 'invalid json');

        render(
            <NarrativeProvider>
                <TestComponent />
            </NarrativeProvider>
        );

        const stateElement = screen.getByTestId('state');
        const state = JSON.parse(stateElement.textContent);
        expect(state).toEqual({
            story: {
                title: '',
                content: '',
                characters: [],
                scenes: [],
                themes: []
            },
            analysis: null,
            loading: false,
            error: null
        });

        consoleError.mockRestore();
    });

    it('handles async actions', async () => {
        const AsyncTestComponent = () => {
            const { state, dispatch } = useNarrative();
            return (
                <div>
                    <div data-testid="state">{JSON.stringify(state)}</div>
                    <button
                        data-testid="analyze-button"
                        onClick={() => dispatch({ type: 'ANALYZE_STORY' })}
                    >
                        Analyze Story
                    </button>
                </div>
            );
        };

        render(
            <NarrativeProvider>
                <AsyncTestComponent />
            </NarrativeProvider>
        );

        const analyzeButton = screen.getByTestId('analyze-button');
        fireEvent.click(analyzeButton);

        const stateElement = screen.getByTestId('state');
        const state = JSON.parse(stateElement.textContent);
        expect(state.loading).toBe(true);
    });
});
