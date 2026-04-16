import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { NarrativeProvider, useNarrative } from '../../contexts/NarrativeContext';
import { mockData } from '../../config/test';

const TestComponent = () => {
    const { state, dispatch } = useNarrative();

    return (
        <div>
            <div data-testid="character-count">
                {state.characters.length}
            </div>
            <button
                data-testid="add-character"
                onClick={() => dispatch({
                    type: 'ADD_CHARACTER',
                    payload: mockData.characters[0]
                })}
            >
                Add Character
            </button>
            <button
                data-testid="set-loading"
                onClick={() => dispatch({
                    type: 'SET_LOADING',
                    payload: true
                })}
            >
                Set Loading
            </button>
        </div>
    );
};

describe('NarrativeContext', () => {
    it('provides initial state', () => {
        render(
            <NarrativeProvider>
                <TestComponent />
            </NarrativeProvider>
        );

        expect(screen.getByTestId('character-count')).toHaveTextContent('0');
    });

    it('handles ADD_CHARACTER action', () => {
        render(
            <NarrativeProvider>
                <TestComponent />
            </NarrativeProvider>
        );

        fireEvent.click(screen.getByTestId('add-character'));
        expect(screen.getByTestId('character-count')).toHaveTextContent('1');
    });

    it('handles SET_LOADING action', () => {
        render(
            <NarrativeProvider>
                <TestComponent />
            </NarrativeProvider>
        );

        fireEvent.click(screen.getByTestId('set-loading'));
        // Add assertions for loading state
    });

    it('throws error when used outside provider', () => {
        const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
        
        expect(() => {
            render(<TestComponent />);
        }).toThrow('useNarrative must be used within a NarrativeProvider');

        consoleError.mockRestore();
    });
}); 