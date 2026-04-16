import { fireEvent, render, screen, waitFor } from '../core/test-utils';
import React from 'react';
;
import { ConflictResolver } from '../../../components/collaboration/ConflictResolver';
import { useCollaboration } from '../../../contexts/CollaborationContext';
import { useAISuggestions } from '../../../hooks/useAISuggestions';

jest.mock('../../../contexts/CollaborationContext');
jest.mock('../../../hooks/useAISuggestions');

const mockUseCollaboration = useCollaboration as jest.MockedFunction<typeof useCollaboration>;
const mockUseAISuggestions = useAISuggestions as jest.MockedFunction<typeof useAISuggestions>;

const mockVersions = [
  {
    id: '1',
    userId: 'user1',
    message: 'First version',
    timestamp: new Date('2024-01-01T12:00:00'),
    changes: [
      { type: 'patterns', action: 'add', data: {} }
    ]
  },
  {
    id: '2',
    userId: 'user2',
    message: 'Conflicting version',
    timestamp: new Date('2024-01-01T12:01:00'),
    changes: [
      { type: 'patterns', action: 'update', data: {} }
    ]
  }
];

describe('ConflictResolver', () => {
  const mockCreateVersion = jest.fn();
  const mockOnResolved = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseCollaboration.mockReturnValue({
      state: {
        versions: { 'analysis1': mockVersions },
        currentVersion: '1'
      },
      createVersion: mockCreateVersion
    } as any);
  });

  it('renders conflicting versions', () => {
    render(
      <ConflictResolver 
        analysisId="analysis1"
        onResolved={mockOnResolved}
      />
    );

    expect(screen.getByText('First version')).toBeInTheDocument();
    expect(screen.getByText('Conflicting version')).toBeInTheDocument();
  });

  it('handles change selection', () => {
    render(
      <ConflictResolver 
        analysisId="analysis1"
        onResolved={mockOnResolved}
      />
    );

    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]);
    fireEvent.click(checkboxes[1]);

    expect(checkboxes[0]).toBeChecked();
    expect(checkboxes[1]).toBeChecked();
  });

  it('handles merge with selected changes', async () => {
    render(
      <ConflictResolver 
        analysisId="analysis1"
        onResolved={mockOnResolved}
      />
    );

    // Select changes
    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]);

    // Add merge message
    const textarea = screen.getByPlaceholderText('Describe the merge resolution...');
    fireEvent.change(textarea, { target: { value: 'Merged changes' } });

    // Click merge button
    const mergeButton = screen.getByText('Merge Selected Changes');
    fireEvent.click(mergeButton);

    expect(mockCreateVersion).toHaveBeenCalledWith({
      message: 'Merged changes',
      changes: [{ type: 'merge', action: 'merge', data: { changeId: '1' } }]
    });
    expect(mockOnResolved).toHaveBeenCalled();
  });

  it('disables merge button when no changes selected', () => {
    render(
      <ConflictResolver 
        analysisId="analysis1"
        onResolved={mockOnResolved}
      />
    );

    const mergeButton = screen.getByText('Merge Selected Changes');
    expect(mergeButton).toBeDisabled();

    // Add message but no changes selected
    const textarea = screen.getByPlaceholderText('Describe the merge resolution...');
    fireEvent.change(textarea, { target: { value: 'Merged changes' } });
    expect(mergeButton).toBeDisabled();
  });

  it('handles cancellation', () => {
    render(
      <ConflictResolver 
        analysisId="analysis1"
        onResolved={mockOnResolved}
      />
    );

    const cancelButton = screen.getByText('Cancel');
    fireEvent.click(cancelButton);

    expect(mockOnResolved).toHaveBeenCalled();
  });

  it('shows diff view when toggled', () => {
    render(
      <ConflictResolver 
        analysisId="analysis1"
        onResolved={mockOnResolved}
      />
    );

    const diffButton = screen.getByText('Show Diff');
    fireEvent.click(diffButton);

    expect(screen.getByText('Hide Diff')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /diff view/i })).toBeInTheDocument();
  });

  it('handles auto merge', () => {
    render(
      <ConflictResolver 
        analysisId="analysis1"
        onResolved={mockOnResolved}
      />
    );

    const autoMergeButton = screen.getByText('Auto Merge');
    fireEvent.click(autoMergeButton);

    expect(autoMergeButton).toBeDisabled();
    expect(screen.getByText(/auto-merge has selected/i)).toBeInTheDocument();
  });

  it('shows merge suggestions when available', () => {
    mockUseAISuggestions.mockReturnValue({
      suggestions: [
        { content: 'Accept newer version for non-conflicting changes' },
        { content: 'Merge both changes for complementary updates' }
      ],
      loading: false
    });

    render(
      <ConflictResolver 
        analysisId="analysis1"
        onResolved={mockOnResolved}
      />
    );

    expect(screen.getByText(/accept newer version/i)).toBeInTheDocument();
    expect(screen.getByText(/merge both changes/i)).toBeInTheDocument();
  });

  it('shows loading state while analyzing conflicts', () => {
    mockUseAISuggestions.mockReturnValue({
      suggestions: [],
      loading: true
    });

    render(
      <ConflictResolver 
        analysisId="analysis1"
        onResolved={mockOnResolved}
      />
    );

    expect(screen.getByText(/analyzing conflicts/i)).toBeInTheDocument();
  });
}); 