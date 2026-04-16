"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const user_event_1 = __importDefault(require("@testing-library/user-event"));
const LogViewer_1 = require("../../../components/observability/LogViewer");
describe('LogViewer Specific Cases', () => {
    describe('Search Functionality', () => {
        test('handles regex special characters in search', () => {
            (0, react_2.render)(<LogViewer_1.LogViewer />);
            const searchInput = react_2.screen.getByPlaceholderText('Search logs...');
            react_2.fireEvent.change(searchInput, { target: { value: '[test].*+?' } });
            expect(react_2.screen.queryByText('Error in search pattern')).not.toBeInTheDocument();
        });
        test('debounces search input', async () => {
            jest.useFakeTimers();
            const user = user_event_1.default.setup();
            (0, react_2.render)(<LogViewer_1.LogViewer />);
            const searchInput = react_2.screen.getByPlaceholderText('Search logs...');
            await user.type(searchInput, 'test');
            expect(searchInput).toHaveValue('test');
            expect(react_2.screen.queryByText('Searching...')).toBeInTheDocument();
            jest.advanceTimersByTime(300);
            expect(react_2.screen.queryByText('Searching...')).not.toBeInTheDocument();
        });
    });
    describe('Filter Combinations', () => {
        test('combines multiple filters correctly', () => {
            (0, react_2.render)(<LogViewer_1.LogViewer />);
            // Set level filter
            react_2.fireEvent.change(react_2.screen.getByRole('combobox', { name: /level/i }), {
                target: { value: 'ERROR' }
            });
            // Set time range
            react_2.fireEvent.change(react_2.screen.getByRole('combobox', { name: /time range/i }), {
                target: { value: '24h' }
            });
            // Set search
            react_2.fireEvent.change(react_2.screen.getByPlaceholderText('Search logs...'), {
                target: { value: 'test' }
            });
            // Verify filters are combined with AND logic
            const filteredLogs = react_2.screen.getAllByRole('listitem');
            filteredLogs.forEach(log => {
                expect(log).toHaveTextContent(/ERROR/);
                expect(log).toHaveTextContent(/test/i);
                // Verify timestamp is within 24h
                const timestamp = new Date(log.getAttribute('data-timestamp') || '');
                expect(Date.now() - timestamp.getTime()).toBeLessThan(24 * 60 * 60 * 1000);
            });
        });
    });
    describe('Edge Cases', () => {
        test('handles logs with missing fields', () => {
            const incompleteLog = {
                message: 'Test message',
                // Missing level and timestamp
            };
            (0, react_2.render)(<LogViewer_1.LogViewer initialLogs={[incompleteLog]}/>);
            expect(react_2.screen.getByText('Test message')).toBeInTheDocument();
            expect(react_2.screen.getByText('UNKNOWN')).toBeInTheDocument();
        });
        test('handles extremely long log messages', () => {
            const longMessage = 'a'.repeat(10000);
            (0, react_2.render)(<LogViewer_1.LogViewer initialLogs={[{ message: longMessage, level: 'INFO' }]}/>);
            const logEntry = react_2.screen.getByRole('listitem');
            expect(logEntry).toHaveStyle({ overflow: 'hidden' });
            expect(logEntry.textContent?.length).toBeLessThan(longMessage.length);
        });
    });
});
