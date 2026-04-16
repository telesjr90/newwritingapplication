import { fireEvent, render, screen, waitFor } from '../core/test-utils';
import React from 'react';
;
import { VersionControl } from '../../../components/collaboration/VersionControl';
import { useCollaboration } from '../../../contexts/CollaborationContext';

// Mock the collaboration hook
jest.mock('../../../contexts/CollaborationContext');
const mockUseCollaboration = useCollaboration as jest.MockedFunction<typeof useCollaboration>;

const mockVersions = [
  {
    id: '1',
    userId: 'user1',
    message: 'First version',
    timestamp: new Date('2024-01-01T12:00:00'),
    changes: [{ type: 'patterns', action: 'add', data: {} }]
  },
  {
    id: '2',
    userId: 'user1',
    message: 'Second version',
    timestamp: new Date('2024-01-01T13:00:00'),
    changes: [{ type: 'biases', action: 'update', data: {} }]
  }
];

describe('VersionControl', () => {
  const mockCreateVersion = jest.fn();
  const mockSwitchVersion = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseCollaboration.mockReturnValue({
      state: {
        versions: { 'analysis1': mockVersions },
        currentVersion: '1',
        pendingChanges: true,
        users: [],
        activeUsers: new Set(),
        comments: {}
      },
      createVersion: mockCreateVersion,
      switchVersion: mockSwitchVersion
    } as any);
  });

  it('renders version history correctly', () => {
    render(<VersionControl analysisId="analysis1" />);

    expect(screen.getByText('Version History')).toBeInTheDocument();
    expect(screen.getByText('First version')).toBeInTheDocument();
    expect(screen.getByText('Second version')).toBeInTheDocument();
  });

  it('handles version creation', async () => {
    render(<VersionControl analysisId="analysis1" />);

    // Open create version form
    fireEvent.click(screen.getByText('Create Version'));

    // Fill in version message
    const textarea = screen.getByPlaceholderText('Version description...');
    fireEvent.change(textarea, { target: { value: 'New version' } });

    // Submit form
    fireEvent.click(screen.getByText('Create'));

    await waitFor(() => {
      expect(mockCreateVersion).toHaveBeenCalledWith({
        message: 'New version',
        changes: []
      });
    });
  });

  it('disables create button when no pending changes', () => {
    mockUseCollaboration.mockReturnValue({
      state: {
        versions: { 'analysis1': mockVersions },
        currentVersion: '1',
        pendingChanges: false,
        users: [],
        activeUsers: new Set(),
        comments: {}
      },
      createVersion: mockCreateVersion,
      switchVersion: mockSwitchVersion
    } as any);

    render(<VersionControl analysisId="analysis1" />);

    expect(screen.getByText('Create Version')).toBeDisabled();
  });

  it('handles version switching', () => {
    render(<VersionControl analysisId="analysis1" />);

    // Find and click switch button for second version
    const switchButton = screen.getByText('Switch to this version');
    fireEvent.click(switchButton);

    expect(mockSwitchVersion).toHaveBeenCalledWith('2');
  });

  it('shows current version with different styling', () => {
    render(<VersionControl analysisId="analysis1" />);

    const currentVersion = screen.getByText('First version').closest('div');
    expect(currentVersion).toHaveClass('border-blue-500', 'bg-blue-50');

    const otherVersion = screen.getByText('Second version').closest('div');
    expect(otherVersion).toHaveClass('border-gray-200', 'bg-white');
  });

  it('cancels version creation', () => {
    render(<VersionControl analysisId="analysis1" />);

    // Open create version form
    fireEvent.click(screen.getByText('Create Version'));
    expect(screen.getByPlaceholderText('Version description...')).toBeInTheDocument();

    // Cancel creation
    fireEvent.click(screen.getByText('Cancel'));
    expect(screen.queryByPlaceholderText('Version description...')).not.toBeInTheDocument();
  });

  it('shows change count for each version', () => {
    render(<VersionControl analysisId="analysis1" />);

    const changeCounts = screen.getAllByText(/1 changes/);
    expect(changeCounts).toHaveLength(2);
  });
}); 