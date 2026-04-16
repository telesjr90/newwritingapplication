"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, vi } from 'vitest';
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const CommentContent_1 = require("../../../components/collaboration/CommentContent");
const AuthContext_1 = require("../../../contexts/AuthContext");

// Mock the auth hook
vi.mock('../../../contexts/AuthContext');
const mockUseAuth = AuthContext_1.useAuth;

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
    const mockReply = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
        mockUseAuth.mockReturnValue({
            user: { id: 'user1', name: 'Test User', status: 'online', lastActive: new Date() },
            isAuthenticated: true,
            isLoading: false,
            error: null,
            login: vi.fn(),
            logout: vi.fn(),
            updateProfile: vi.fn()
        });
    });

    it('renders comment content correctly', () => {
        (0, react_2.render)(<CommentContent_1.CommentContent comment={mockComment} onReply={mockReply}/>);
        expect(react_2.screen.getByText('Test User')).toBeInTheDocument();
        expect(react_2.screen.getByText('Test comment content')).toBeInTheDocument();
        expect(react_2.screen.getByText(/ago/)).toBeInTheDocument();
    });

    it('shows reply button and handles click', () => {
        (0, react_2.render)(<CommentContent_1.CommentContent comment={mockComment} onReply={mockReply}/>);
        const replyButton = react_2.screen.getByRole('button', { name: /reply/i });
        react_2.fireEvent.click(replyButton);
        expect(mockReply).toHaveBeenCalled();
    });

    it('shows options button for own comments', () => {
        (0, react_2.render)(<CommentContent_1.CommentContent comment={mockComment} onReply={mockReply}/>);
        expect(react_2.screen.getByLabelText('Comment options')).toBeInTheDocument();
    });

    it('hides options button for other users comments', () => {
        mockUseAuth.mockReturnValue({
            user: { id: 'other-user', name: 'Other User', status: 'online', lastActive: new Date() },
            isAuthenticated: true,
            isLoading: false,
            error: null,
            login: vi.fn(),
            logout: vi.fn(),
            updateProfile: vi.fn()
        });
        (0, react_2.render)(<CommentContent_1.CommentContent comment={mockComment} onReply={mockReply}/>);
        expect(react_2.screen.queryByLabelText('Comment options')).not.toBeInTheDocument();
    });

    it('shows reply context when comment is a reply', () => {
        const replyComment = {
            ...mockComment,
            replyTo: 'comment2',
            replyToUserName: 'Original User'
        };
        (0, react_2.render)(<CommentContent_1.CommentContent comment={replyComment} onReply={mockReply}/>);
        expect(react_2.screen.getByText(/replying to Original User/)).toBeInTheDocument();
    });
});
