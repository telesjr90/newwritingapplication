import { fireEvent, render, screen, waitFor } from '../utils/test-utils';
import React from 'react';
;
;
import { TestProviders } from '../utils/TestProviders';
import { AnalysisContent } from '../../components/chat/AnalysisContent';
import { CharacterAnalysisPanel } from '../../components/chat/CharacterAnalysisPanel';
import { mockAnalysisApi, setupApiMocks } from '../utils/apiMocks';
import { generateMockAnalysisResponse } from '../utils/mockDataGenerators';

describe('Analysis Flow Integration', () => {
    beforeEach(() => {
        setupApiMocks();
    });

    it('completes full analysis flow successfully', async () => {
        const mockAnalysis = generateMockAnalysisResponse();
        mockAnalysisApi.analyze.mockResolvedValueOnce(mockAnalysis);

        render(
            <TestProviders>
                <AnalysisContent analysis={mockAnalysis} onConfirm={jest.fn()} />
                <CharacterAnalysisPanel characters={mockAnalysis.narrativeAnalysis.characters} />
            </TestProviders>
        );

        // Verify initial analysis content
        expect(screen.getByText('Basic Statistics')).toBeInTheDocument();
        expect(screen.getByText('Characters')).toBeInTheDocument();

        // Interact with character visualization
        const characterNode = screen.getByText(mockAnalysis.narrativeAnalysis.characters[0].name);
        fireEvent.click(characterNode);

        // Verify character details are shown
        await waitFor(() => {
            expect(screen.getByText('Character Arc')).toBeInTheDocument();
        });

        // Confirm analysis
        const confirmButton = screen.getByLabelText('Confirm Analysis');
        fireEvent.click(confirmButton);

        // Verify API was called
        expect(mockAnalysisApi.updateAnalysis).toHaveBeenCalled();
    });

    it('handles error states gracefully', async () => {
        const mockError = new Error('Analysis failed');
        mockAnalysisApi.analyze.mockRejectedValueOnce(mockError);

        render(
            <TestProviders>
                <AnalysisContent 
                    analysis={generateMockAnalysisResponse()} 
                    onConfirm={jest.fn()} 
                />
            </TestProviders>
        );

        // Verify error handling
        const rejectButton = screen.getByLabelText('Reject Analysis');
        fireEvent.click(rejectButton);

        await waitFor(() => {
            expect(mockAnalysisApi.updateAnalysis).not.toHaveBeenCalled();
        });
    });

    it('handles relationship selection correctly', async () => {
        const mockAnalysis = generateMockAnalysisResponse(3); // Create with 3 characters
        mockAnalysisApi.analyze.mockResolvedValueOnce(mockAnalysis);

        render(
            <TestProviders>
                <AnalysisContent analysis={mockAnalysis} onConfirm={jest.fn()} />
                <CharacterAnalysisPanel characters={mockAnalysis.narrativeAnalysis.characters} />
            </TestProviders>
        );

        // Find and click a relationship line
        const firstCharacter = mockAnalysis.narrativeAnalysis.characters[0];
        const relationship = firstCharacter.relationships[0];
        const relationshipElement = screen.getByTestId(`relationship-${firstCharacter.id}-${relationship.characterId}`);
        
        fireEvent.click(relationshipElement);

        await waitFor(() => {
            expect(screen.getByText(relationship.description)).toBeInTheDocument();
        });
    });

    it('updates character details when switching between characters', async () => {
        const mockAnalysis = generateMockAnalysisResponse(2);
        mockAnalysisApi.analyze.mockResolvedValueOnce(mockAnalysis);

        render(
            <TestProviders>
                <AnalysisContent analysis={mockAnalysis} onConfirm={jest.fn()} />
                <CharacterAnalysisPanel characters={mockAnalysis.narrativeAnalysis.characters} />
            </TestProviders>
        );

        // Click first character
        const firstCharacter = mockAnalysis.narrativeAnalysis.characters[0];
        fireEvent.click(screen.getByText(firstCharacter.name));

        await waitFor(() => {
            expect(screen.getByText(firstCharacter.description)).toBeInTheDocument();
        });

        // Click second character
        const secondCharacter = mockAnalysis.narrativeAnalysis.characters[1];
        fireEvent.click(screen.getByText(secondCharacter.name));

        await waitFor(() => {
            expect(screen.getByText(secondCharacter.description)).toBeInTheDocument();
        });
    });
}); 