"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, vi } from 'vitest';
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const ConflictResolver_1 = require("../../../components/collaboration/ConflictResolver");
const CollaborationContext_1 = require("../../../contexts/CollaborationContext");
const useAISuggestions_1 = require("../../../hooks/useAISuggestions");

vi.mock('../../../contexts/CollaborationContext');
vi.mock('../../../hooks/useAISuggestions');

const mockUseCollaboration = CollaborationContext_1.useCollaboration;
const mockUseAISuggestions = useAISuggestions_1.useAISuggestions;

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
    const mockCreateVersion = vi.fn();
    const mockOnResolved = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
        mockUseCollaboration.mockReturnValue({
            state: {
                versions: { 'analysis1': mockVersions },
                currentVersion: '1'
            },
            createVersion: mockCreateVersion
        });
    });

    it('renders conflicting versions', () => {
        (0, react_2.render)(<ConflictResolver_1.ConflictResolver analysisId="analysis1" onResolved={mockOnResolved}/>);
        expect(react_2.screen.getByText('First version')).toBeInTheDocument();
        expect(react_2.screen.getByText('Conflicting version')).toBeInTheDocument();
    });

    it('handles change selection', () => {
        (0, react_2.render)(<ConflictResolver_1.ConflictResolver analysisId="analysis1" onResolved={mockOnResolved}/>);
        const checkboxes = react_2.screen.getAllByRole('checkbox');
        react_2.fireEvent.click(checkboxes[0]);
        react_2.fireEvent.click(checkboxes[1]);
        expect(checkboxes[0]).toBeChecked();
        expect(checkboxes[1]).toBeChecked();
    });

    it('handles merge with selected changes', async () => {
        (0, react_2.render)(<ConflictResolver_1.ConflictResolver analysisId="analysis1" onResolved={mockOnResolved}/>);
        // Select changes
        const checkboxes = react_2.screen.getAllByRole('checkbox');
        react_2.fireEvent.click(checkboxes[0]);
        // Add merge message
        const textarea = react_2.screen.getByPlaceholderText('Describe the merge resolution...');
        react_2.fireEvent.change(textarea, { target: { value: 'Merged changes' } });
        // Click merge button
        const mergeButton = react_2.screen.getByText('Merge Selected Changes');
        react_2.fireEvent.click(mergeButton);
        expect(mockCreateVersion).toHaveBeenCalledWith({
            message: 'Merged changes',
            changes: [{ type: 'merge', action: 'merge', data: { changeId: '1' } }]
        });
        expect(mockOnResolved).toHaveBeenCalled();
    });

    it('disables merge button when no changes selected', () => {
        (0, react_2.render)(<ConflictResolver_1.ConflictResolver analysisId="analysis1" onResolved={mockOnResolved}/>);
        const mergeButton = react_2.screen.getByText('Merge Selected Changes');
        expect(mergeButton).toBeDisabled();
        // Add message but no changes selected
        const textarea = react_2.screen.getByPlaceholderText('Describe the merge resolution...');
        react_2.fireEvent.change(textarea, { target: { value: 'Merged changes' } });
        expect(mergeButton).toBeDisabled();
    });

    it('handles cancellation', () => {
        (0, react_2.render)(<ConflictResolver_1.ConflictResolver analysisId="analysis1" onResolved={mockOnResolved}/>);
        const cancelButton = react_2.screen.getByText('Cancel');
        react_2.fireEvent.click(cancelButton);
        expect(mockOnResolved).toHaveBeenCalled();
    });

    it('shows diff view when toggled', () => {
        (0, react_2.render)(<ConflictResolver_1.ConflictResolver analysisId="analysis1" onResolved={mockOnResolved}/>);
        const diffButton = react_2.screen.getByText('Show Diff');
        react_2.fireEvent.click(diffButton);
        expect(react_2.screen.getByText('Hide Diff')).toBeInTheDocument();
        expect(react_2.screen.getByRole('region', { name: /diff view/i })).toBeInTheDocument();
    });

    it('handles auto merge', () => {
        (0, react_2.render)(<ConflictResolver_1.ConflictResolver analysisId="analysis1" onResolved={mockOnResolved}/>);
        const autoMergeButton = react_2.screen.getByText('Auto Merge');
        react_2.fireEvent.click(autoMergeButton);
        expect(autoMergeButton).toBeDisabled();
        expect(react_2.screen.getByText(/auto-merge has selected/i)).toBeInTheDocument();
    });

    it('shows merge suggestions when available', () => {
        mockUseAISuggestions.mockReturnValue({
            suggestions: [
                { content: 'Accept newer version for non-conflicting changes' },
                { content: 'Merge both changes for complementary updates' }
            ],
            loading: false
        });
        (0, react_2.render)(<ConflictResolver_1.ConflictResolver analysisId="analysis1" onResolved={mockOnResolved}/>);
        expect(react_2.screen.getByText(/accept newer version/i)).toBeInTheDocument();
        expect(react_2.screen.getByText(/merge both changes/i)).toBeInTheDocument();
    });

    it('shows loading state while analyzing conflicts', () => {
        mockUseAISuggestions.mockReturnValue({
            suggestions: [],
            loading: true
        });
        (0, react_2.render)(<ConflictResolver_1.ConflictResolver analysisId="analysis1" onResolved={mockOnResolved}/>);
        expect(react_2.screen.getByText(/analyzing conflicts/i)).toBeInTheDocument();
    });
});
