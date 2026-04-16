/**
 * Test file for the VisualizationDashboard component
 */
import { dramaticaApi } from '@/services/api/dramaticaApi';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { VisualizationDashboard } from '../VisualizationDashboard';

// Mock the dramaticaApi
jest.mock('@/services/api/dramaticaApi', () => ({
  dramaticaApi: {
    getAnalysisResults: jest.fn(),
  },
}));

// Mock data for testing
const mockAnalysisData = {
  id: 'test-analysis-123',
  title: 'Test Analysis',
  characters: [
    {
      id: 'char1',
      name: 'Hero',
      type: 'protagonist',
      importance: 0.9,
      mentions: 150,
      traits: ['brave', 'determined', 'compassionate'],
      relationships: [
        { targetId: 'char2', type: 'mentor', strength: 0.8 },
        { targetId: 'char3', type: 'ally', strength: 0.7 },
      ],
      arc: {
        stage: 'transformation',
        progress: 75,
      },
      sentiment: {
        positive: 0.7,
        negative: 0.2,
        neutral: 0.1,
      },
    },
    {
      id: 'char2',
      name: 'Mentor',
      type: 'supporting',
      importance: 0.7,
      mentions: 85,
      traits: ['wise', 'experienced', 'mysterious'],
      relationships: [{ targetId: 'char1', type: 'student', strength: 0.8 }],
      sentiment: {
        positive: 0.6,
        negative: 0.1,
        neutral: 0.3,
      },
    },
    {
      id: 'char3',
      name: 'Antagonist',
      type: 'villain',
      importance: 0.8,
      mentions: 120,
      traits: ['cunning', 'powerful', 'ruthless'],
      relationships: [{ targetId: 'char1', type: 'enemy', strength: 0.9 }],
      sentiment: {
        positive: 0.1,
        negative: 0.8,
        neutral: 0.1,
      },
    },
  ],
  themes: [
    {
      id: 'theme1',
      name: 'Redemption',
      strength: 0.85,
      occurrences: 24,
      relatedCharacterIds: ['char1', 'char3'],
      examples: [
        {
          text: 'Despite his failures, he chose to stand up again.',
          context: 'Chapter 7, after the first defeat',
          sentiment: 0.7,
        },
      ],
      progression: [
        { chapter: 1, strength: 0.2 },
        { chapter: 7, strength: 0.6 },
        { chapter: 12, strength: 0.85 },
      ],
    },
    {
      id: 'theme2',
      name: 'Sacrifice',
      strength: 0.75,
      occurrences: 18,
      relatedCharacterIds: ['char1', 'char2'],
      examples: [
        {
          text: 'The mentor stepped forward, knowing the cost.',
          context: 'Chapter 9, the dark cave',
          sentiment: 0.4,
        },
      ],
      progression: [
        { chapter: 5, strength: 0.3 },
        { chapter: 9, strength: 0.7 },
        { chapter: 14, strength: 0.75 },
      ],
    },
  ],
  beliefs: [
    {
      id: 'belief1',
      name: 'Power corrupts',
      evidence: ["Antagonist's descent into cruelty", "The mentor's warnings"],
      strength: 0.8,
      impact: 0.9,
      connections: [{ targetId: 'belief2', type: 'supports', strength: 0.7 }],
    },
    {
      id: 'belief2',
      name: 'Redemption is possible',
      evidence: ["Hero's journey after failure", "Antagonist's moment of doubt"],
      strength: 0.75,
      impact: 0.85,
      connections: [{ targetId: 'belief1', type: 'challenges', strength: 0.6 }],
    },
  ],
};

describe('VisualizationDashboard', () => {
  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();

    // Mock the API response
    (dramaticaApi.getAnalysisResults as jest.Mock).mockResolvedValue(mockAnalysisData);
  });

  it('renders the loading state when fetching data', () => {
    render(<VisualizationDashboard analysisId="test-123" />);

    // Check for loading indicator
    expect(screen.getByText(/loading visualizations/i)).toBeInTheDocument();
  });

  it('renders the dashboard with visualization tabs after data is loaded', async () => {
    render(<VisualizationDashboard analysisId="test-123" title="Story Analysis Dashboard" />);

    // Wait for the data to load
    await waitFor(() => {
      expect(screen.queryByText(/loading visualizations/i)).not.toBeInTheDocument();
    });

    // Check that the title is rendered
    expect(screen.getByText('Story Analysis Dashboard')).toBeInTheDocument();

    // Check that the tabs are rendered
    expect(screen.getByText('Character Network')).toBeInTheDocument();
    expect(screen.getByText('Theme Network')).toBeInTheDocument();
    expect(screen.getByText('Belief System')).toBeInTheDocument();

    // Check that the first tab content is visible
    expect(
      screen.getByText('This visualization shows relationships between characters in the story.')
    ).toBeInTheDocument();
  });

  it('shows an error message when the API call fails', async () => {
    // Mock an API error
    (dramaticaApi.getAnalysisResults as jest.Mock).mockRejectedValue(new Error('API error'));

    render(<VisualizationDashboard analysisId="test-123" />);

    // Wait for the error to be displayed
    await waitFor(() => {
      expect(screen.getByText(/API error/i)).toBeInTheDocument();
    });
  });

  it('does not fetch data when no analysisId is provided', () => {
    render(<VisualizationDashboard />);

    // Verify the API was not called
    expect(dramaticaApi.getAnalysisResults).not.toHaveBeenCalled();

    // Check that the component still renders with a title
    expect(screen.getByText('Story Analysis')).toBeInTheDocument();
  });
});
