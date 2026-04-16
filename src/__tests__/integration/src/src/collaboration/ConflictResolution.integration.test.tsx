import { fireEvent, render, screen, waitFor } from '../core/test-utils';
import React from 'react';
;
import { CollaborationProvider } from '../../../contexts/CollaborationContext';
import { AuthProvider } from '../../../contexts/AuthContext';
import { ConflictResolver } from '../../../components/collaboration/ConflictResolver';
import { VersionControl } from '../../../components/collaboration/VersionControl';
import { useWebSocket } from '../../../hooks/useWebSocket';
import { useAISuggestions } from '../../../hooks/useAISuggestions';

// Mock hooks
jest.mock('../../../hooks/useWebSocket');
jest.mock('../../../hooks/useAISuggestions');

const mockUseWebSocket = useWebSocket as jest.MockedFunction<typeof useWebSocket>;
const mockUseAISuggestions = useAISuggestions as jest.MockedFunction<typeof useAISuggestions>;

// Mock data
const mockVersions = [
  {
    id: '1',
    userId: 'user1',
    message: 'Initial version',
    timestamp: new Date('2024-01-01T12:00:00'),
    changes: [
      { 
        type: 'patterns',
        action: 'add',
        data: { id: 'pattern1', content: 'Original content' }
      }
    ]
  },
  {
    id: '2',
    userId: 'user2',
    message: 'Conflicting changes',
    timestamp: new Date('2024-01-01T12:01:00'),
    changes: [
      {
        type: 'patterns',
        action: 'update',
        data: { id: 'pattern1', content: 'Modified content' }
      }
    ]
  }
];

describe('Conflict Resolution Integration', () => {
  const mockSendMessage = jest.fn();
  const mockOnResolved = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseWebSocket.mockReturnValue({
      sendMessage: mockSendMessage,
      lastMessage: null,
      readyState: WebSocket.OPEN
    });
    mockUseAISuggestions.mockReturnValue({
      suggestions: [
        { content: 'Accept newer version for non-conflicting changes' }
      ],
      loading: false
    });
  });

  const renderWithProviders = (analysisId: string) => {
    return render(
      <AuthProvider>
        <CollaborationProvider>
          <div>
            <VersionControl analysisId={analysisId} />
            <ConflictResolver 
              analysisId={analysisId}
              onResolved={mockOnResolved}
            />
          </div>
        </CollaborationProvider>
      </AuthProvider>
    );
  };

  describe('End-to-End Conflict Resolution Flow', () => {
    it('completes full conflict resolution workflow', async () => {
      renderWithProviders('analysis1');

      // 1. Initial state check
      expect(screen.getByText('Resolve Conflicts')).toBeInTheDocument();
      expect(screen.getByText(/2 conflicts found/i)).toBeInTheDocument();

      // 2. View differences
      fireEvent.click(screen.getByText('Show Diff'));
      expect(screen.getByText('Original content')).toBeInTheDocument();
      expect(screen.getByText('Modified content')).toBeInTheDocument();

      // 3. Try auto-merge
      fireEvent.click(screen.getByText('Auto Merge'));
      expect(screen.getByText(/auto-merge has selected/i)).toBeInTheDocument();

      // 4. Select changes manually
      const checkboxes = screen.getAllByRole('checkbox');
      fireEvent.click(checkboxes[1]); // Select second version

      // 5. Add merge message
      const textarea = screen.getByPlaceholderText('Describe the merge resolution...');
      fireEvent.change(textarea, { target: { value: 'Resolved conflict by taking newer version' } });

      // 6. Complete merge
      const mergeButton = screen.getByText('Merge Selected Changes');
      fireEvent.click(mergeButton);

      // 7. Verify WebSocket message sent
      await waitFor(() => {
        expect(mockSendMessage).toHaveBeenCalledWith({
          type: 'CREATE_VERSION',
          payload: {
            message: 'Resolved conflict by taking newer version',
            changes: [{ type: 'merge', action: 'merge', data: { changeId: '2' } }]
          }
        });
      });

      // 8. Verify resolution callback
      expect(mockOnResolved).toHaveBeenCalled();
    });

    it('handles real-time updates during conflict resolution', async () => {
      renderWithProviders('analysis1');

      // Simulate another user making changes
      const newVersion = {
        id: '3',
        userId: 'user3',
        message: 'Additional changes',
        timestamp: new Date(),
        changes: [
          {
            type: 'patterns',
            action: 'update',
            data: { id: 'pattern1', content: 'Third version content' }
          }
        ]
      };

      // Simulate WebSocket message
      mockUseWebSocket.mockImplementation(() => ({
        sendMessage: mockSendMessage,
        lastMessage: JSON.stringify({
          type: 'VERSION_CREATED',
          payload: newVersion
        }),
        readyState: WebSocket.OPEN
      }));

      // Verify UI updates
      await waitFor(() => {
        expect(screen.getByText('Additional changes')).toBeInTheDocument();
        expect(screen.getByText(/3 conflicts found/i)).toBeInTheDocument();
      });
    });

    it('handles merge conflicts with AI suggestions', async () => {
      mockUseAISuggestions.mockReturnValue({
        suggestions: [
          { content: 'Combine changes from both versions' },
          { content: 'Keep structure from first version, content from second' }
        ],
        loading: false
      });

      renderWithProviders('analysis1');

      // Verify AI suggestions are shown
      expect(screen.getByText('Merge Suggestions')).toBeInTheDocument();
      expect(screen.getByText(/combine changes/i)).toBeInTheDocument();

      // Follow AI suggestion
      const checkboxes = screen.getAllByRole('checkbox');
      fireEvent.click(checkboxes[0]);
      fireEvent.click(checkboxes[1]);

      const textarea = screen.getByPlaceholderText('Describe the merge resolution...');
      fireEvent.change(textarea, { target: { value: 'Combined changes as per AI suggestion' } });

      // Complete merge
      fireEvent.click(screen.getByText('Merge Selected Changes'));

      await waitFor(() => {
        expect(mockSendMessage).toHaveBeenCalledWith(expect.objectContaining({
          type: 'CREATE_VERSION',
          payload: expect.objectContaining({
            message: 'Combined changes as per AI suggestion'
          })
        }));
      });
    });
  });

  describe('Error Handling', () => {
    it('handles merge failures gracefully', async () => {
      mockSendMessage.mockRejectedValueOnce(new Error('Merge failed'));
      
      renderWithProviders('analysis1');

      // Attempt merge
      const checkbox = screen.getAllByRole('checkbox')[0];
      fireEvent.click(checkbox);

      const textarea = screen.getByPlaceholderText('Describe the merge resolution...');
      fireEvent.change(textarea, { target: { value: 'Test merge' } });

      fireEvent.click(screen.getByText('Merge Selected Changes'));

      // Verify error handling
      await waitFor(() => {
        expect(screen.getByText(/failed to merge changes/i)).toBeInTheDocument();
      });

      // Verify can retry
      expect(screen.getByText('Merge Selected Changes')).toBeEnabled();
    });
  });
}); 