"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const LogViewer_1 = require("../../../components/observability/LogViewer");
const logging_1 = require("../../../services/logging");
jest.mock('../../../services/logging');
// Mock URL.createObjectURL and URL.revokeObjectURL
const mockCreateObjectURL = jest.fn();
const mockRevokeObjectURL = jest.fn();
window.URL.createObjectURL = mockCreateObjectURL;
window.URL.revokeObjectURL = mockRevokeObjectURL;
describe('LogViewer', () => {
    const mockLogs = [
        {
            level: logging_1.LogLevel.ERROR,
            message: 'Test error message',
            timestamp: Date.now(),
            context: { error: 'Test error' },
            userId: 'user1'
        },
        {
            level: logging_1.LogLevel.INFO,
            message: 'Test info message',
            timestamp: Date.now() - 1000,
            context: { data: 'Test data' },
            userId: 'user2'
        }
    ];
    beforeEach(() => {
        jest.clearAllMocks();
        logging_1.logging.getLogs.mockReturnValue(mockLogs);
    });
    it('renders logs with correct formatting', () => {
        (0, react_2.render)(<LogViewer_1.LogViewer />);
        expect(react_2.screen.getByText('Test error message')).toBeInTheDocument();
        expect(react_2.screen.getByText('Test info message')).toBeInTheDocument();
        expect(react_2.screen.getByText('ERROR')).toHaveClass('text-red-600');
        expect(react_2.screen.getByText('INFO')).toHaveClass('text-blue-600');
    });
    it('filters logs by level', () => {
        (0, react_2.render)(<LogViewer_1.LogViewer />);
        react_2.fireEvent.change(react_2.screen.getByRole('combobox', { name: /level/i }), {
            target: { value: logging_1.LogLevel.ERROR }
        });
        expect(react_2.screen.getByText('Test error message')).toBeInTheDocument();
        expect(react_2.screen.queryByText('Test info message')).not.toBeInTheDocument();
    });
    it('filters logs by search term', () => {
        (0, react_2.render)(<LogViewer_1.LogViewer />);
        react_2.fireEvent.change(react_2.screen.getByPlaceholderText('Search logs...'), {
            target: { value: 'error' }
        });
        expect(react_2.screen.getByText('Test error message')).toBeInTheDocument();
        expect(react_2.screen.queryByText('Test info message')).not.toBeInTheDocument();
    });
    it('displays context information when available', () => {
        (0, react_2.render)(<LogViewer_1.LogViewer />);
        expect(react_2.screen.getByText(/"error": "Test error"/)).toBeInTheDocument();
        expect(react_2.screen.getByText(/"data": "Test data"/)).toBeInTheDocument();
    });
    it('shows no logs message when filters match nothing', () => {
        (0, react_2.render)(<LogViewer_1.LogViewer />);
        react_2.fireEvent.change(react_2.screen.getByPlaceholderText('Search logs...'), {
            target: { value: 'nonexistent' }
        });
        expect(react_2.screen.getByText('No logs found matching the current filters')).toBeInTheDocument();
    });
    describe('Statistics Panel', () => {
        it('displays correct log statistics', () => {
            (0, react_2.render)(<LogViewer_1.LogViewer />);
            expect(react_2.screen.getByText('Total Logs')).toBeInTheDocument();
            expect(react_2.screen.getByText('2')).toBeInTheDocument(); // Total logs count
            expect(react_2.screen.getByText('50.0%')).toBeInTheDocument(); // Error rate
        });
        it('shows time range correctly', () => {
            (0, react_2.render)(<LogViewer_1.LogViewer />);
            const startTime = new Date(mockLogs[1].timestamp).toLocaleString();
            const endTime = new Date(mockLogs[0].timestamp).toLocaleString();
            expect(react_2.screen.getByText(new RegExp(startTime))).toBeInTheDocument();
            expect(react_2.screen.getByText(new RegExp(endTime))).toBeInTheDocument();
        });
        it('highlights error rate when above threshold', () => {
            (0, react_2.render)(<LogViewer_1.LogViewer />);
            const errorRate = react_2.screen.getByText('50.0%');
            expect(errorRate.parentElement).toHaveClass('text-red-600');
        });
    });
    describe('Export Functionality', () => {
        it('exports logs as JSON', async () => {
            (0, react_2.render)(<LogViewer_1.LogViewer />);
            const exportButton = react_2.screen.getByText('JSON');
            react_2.fireEvent.click(exportButton);
            expect(mockCreateObjectURL).toHaveBeenCalledWith(expect.any(Blob));
            // Verify blob content
            const blob = mockCreateObjectURL.mock.calls[0][0];
            const reader = new FileReader();
            reader.readAsText(blob);
            await new Promise(resolve => {
                reader.onloadend = () => {
                    const content = JSON.parse(reader.result);
                    expect(content).toEqual(mockLogs);
                    resolve(null);
                };
            });
        });
        it('exports logs as CSV', async () => {
            (0, react_2.render)(<LogViewer_1.LogViewer />);
            const exportButton = react_2.screen.getByText('CSV');
            react_2.fireEvent.click(exportButton);
            expect(mockCreateObjectURL).toHaveBeenCalledWith(expect.any(Blob));
            // Verify blob content
            const blob = mockCreateObjectURL.mock.calls[0][0];
            const reader = new FileReader();
            reader.readAsText(blob);
            await new Promise(resolve => {
                reader.onloadend = () => {
                    const content = reader.result;
                    const lines = content.split('\n');
                    expect(lines[0]).toBe('Timestamp,Level,Message,Context,User ID');
                    expect(lines.length).toBe(3); // Header + 2 logs
                    resolve(null);
                };
            });
        });
        it('cleans up object URLs after export', () => {
            (0, react_2.render)(<LogViewer_1.LogViewer />);
            react_2.fireEvent.click(react_2.screen.getByText('JSON'));
            expect(mockRevokeObjectURL).toHaveBeenCalled();
        });
    });
    describe('Filter Updates', () => {
        it('updates multiple filters simultaneously', () => {
            (0, react_2.render)(<LogViewer_1.LogViewer />);
            // Update level and search together
            react_2.fireEvent.change(react_2.screen.getByRole('combobox', { name: /level/i }), {
                target: { value: logging_1.LogLevel.ERROR }
            });
            react_2.fireEvent.change(react_2.screen.getByPlaceholderText('Search logs...'), {
                target: { value: 'error' }
            });
            expect(react_2.screen.getByText('Test error message')).toBeInTheDocument();
            expect(react_2.screen.queryByText('Test info message')).not.toBeInTheDocument();
        });
        it('maintains filter state when updating individual filters', () => {
            (0, react_2.render)(<LogViewer_1.LogViewer />);
            // Set level filter
            react_2.fireEvent.change(react_2.screen.getByRole('combobox', { name: /level/i }), {
                target: { value: logging_1.LogLevel.ERROR }
            });
            // Then set search filter
            react_2.fireEvent.change(react_2.screen.getByPlaceholderText('Search logs...'), {
                target: { value: 'error' }
            });
            // Level filter should still be active
            expect(react_2.screen.getByRole('combobox', { name: /level/i })).toHaveValue(logging_1.LogLevel.ERROR);
        });
    });
});
