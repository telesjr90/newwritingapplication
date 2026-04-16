"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, vi } from 'vitest';
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const VersionControl_1 = require("../../../components/collaboration/VersionControl");
const CollaborationContext_1 = require("../../../contexts/CollaborationContext");

// Mock the collaboration hook
vi.mock('../../../contexts/CollaborationContext');
const mockUseCollaboration = CollaborationContext_1.useCollaboration;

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
    const mockCreateVersion = vi.fn();
    const mockSwitchVersion = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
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
        });
    });

    it('renders version history correctly', () => {
        (0, react_2.render)(<VersionControl_1.VersionControl analysisId="analysis1"/>);
        expect(react_2.screen.getByText('Version History')).toBeInTheDocument();
        expect(react_2.screen.getByText('First version')).toBeInTheDocument();
        expect(react_2.screen.getByText('Second version')).toBeInTheDocument();
    });

    it('handles version creation', async () => {
        (0, react_2.render)(<VersionControl_1.VersionControl analysisId="analysis1"/>);
        // Open create version form
        react_2.fireEvent.click(react_2.screen.getByText('Create Version'));
        // Fill in version message
        const textarea = react_2.screen.getByPlaceholderText('Version description...');
        react_2.fireEvent.change(textarea, { target: { value: 'New version' } });
        // Submit form
        react_2.fireEvent.click(react_2.screen.getByText('Create'));
        await (0, react_2.waitFor)(() => {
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
        });
        (0, react_2.render)(<VersionControl_1.VersionControl analysisId="analysis1"/>);
        expect(react_2.screen.getByText('Create Version')).toBeDisabled();
    });

    it('handles version switching', () => {
        (0, react_2.render)(<VersionControl_1.VersionControl analysisId="analysis1"/>);
        // Find and click switch button for second version
        const switchButton = react_2.screen.getByText('Switch to this version');
        react_2.fireEvent.click(switchButton);
        expect(mockSwitchVersion).toHaveBeenCalledWith('2');
    });

    it('shows current version with different styling', () => {
        (0, react_2.render)(<VersionControl_1.VersionControl analysisId="analysis1"/>);
        const currentVersion = react_2.screen.getByText('First version').closest('div');
        expect(currentVersion).toHaveClass('border-blue-500', 'bg-blue-50');
        const otherVersion = react_2.screen.getByText('Second version').closest('div');
        expect(otherVersion).toHaveClass('border-gray-200', 'bg-white');
    });

    it('cancels version creation', () => {
        (0, react_2.render)(<VersionControl_1.VersionControl analysisId="analysis1"/>);
        // Open create version form
        react_2.fireEvent.click(react_2.screen.getByText('Create Version'));
        expect(react_2.screen.getByPlaceholderText('Version description...')).toBeInTheDocument();
        // Cancel creation
        react_2.fireEvent.click(react_2.screen.getByText('Cancel'));
        expect(react_2.screen.queryByPlaceholderText('Version description...')).not.toBeInTheDocument();
    });

    it('shows change count for each version', () => {
        (0, react_2.render)(<VersionControl_1.VersionControl analysisId="analysis1"/>);
        const changeCounts = react_2.screen.getAllByText(/1 changes/);
        expect(changeCounts).toHaveLength(2);
    });
});
