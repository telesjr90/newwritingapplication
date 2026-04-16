import { fireEvent, render, screen } from '../core/test-utils';
import React from 'react';
;
import { CommentContent } from '../../../components/collaboration/CommentContent';
import { useAuth } from '../../../contexts/AuthContext';

// Mock the auth hook
jest.mock('../../../contexts/AuthContext');
const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

const mockComment = {
  id: '1',
  userId: 'user1',
  userName: 'Test User',
  content: 'Test comment content',
  timestamp: new Date('2024-01-01T12:00:00'),
  reactions: {},
  replyTo: null,
  replyToUserName: null
};

describe('CommentContent', () => {
  const mockReply = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseAuth.mockReturnValue({
      user: { id: 'user1', name: 'Test User', status: 'online', lastActive: new Date() },
      isAuthenticated: true,
      isLoading: false,
      error: null,
      login: jest.fn(),
      logout: jest.fn(),
      updateProfile: jest.fn()
    });
  });

  it('renders comment content correctly', () => {
    render(<CommentContent comment={mockComment} onReply={mockReply} />);

    expect(screen.getByText('Test User')).toBeInTheDocument();
    expect(screen.getByText('Test comment content')).toBeInTheDocument();
    expect(screen.getByText(/ago/)).toBeInTheDocument();
  });

  it('shows reply button and handles click', () => {
    render(<CommentContent comment={mockComment} onReply={mockReply} />);

    const replyButton = screen.getByRole('button', { name: /reply/i });
    fireEvent.click(replyButton);

    expect(mockReply).toHaveBeenCalled();
  });

  it('shows options button for own comments', () => {
    render(<CommentContent comment={mockComment} onReply={mockReply} />);

    expect(screen.getByLabelText('Comment options')).toBeInTheDocument();
  });

  it('hides options button for other users comments', () => {
    mockUseAuth.mockReturnValue({
      user: { id: 'other-user', name: 'Other User', status: 'online', lastActive: new Date() },
      isAuthenticated: true,
      isLoading: false,
      error: null,
      login: jest.fn(),
      logout: jest.fn(),
      updateProfile: jest.fn()
    });

    render(<CommentContent comment={mockComment} onReply={mockReply} />);

    expect(screen.queryByLabelText('Comment options')).not.toBeInTheDocument();
  });

  it('shows reply context when comment is a reply', () => {
    const replyComment = {
      ...mockComment,
      replyTo: 'comment2',
      replyToUserName: 'Original User'
    };

    render(<CommentContent comment={replyComment} onReply={mockReply} />);

    expect(screen.getByText(/replying to Original User/)).toBeInTheDocument();
  });
}); 