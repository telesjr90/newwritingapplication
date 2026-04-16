"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const EventList_1 = require("../../../components/monitoring/EventList");
describe('EventList', () => {
    const mockEvents = [
        {
            type: 'error',
            data: { message: 'Test error' },
            timestamp: Date.now() - 1000,
            sessionId: 'test-session'
        },
        {
            type: 'info',
            data: { message: 'Test info' },
            timestamp: Date.now(),
            sessionId: 'test-session'
        }
    ];
    const mockClear = vi.fn();
    it('renders list of events', () => {
        (0, react_2.render)(<EventList_1.EventList events={mockEvents} onClear={mockClear}/>);
        expect(react_2.screen.getByText('Test error')).toBeInTheDocument();
        expect(react_2.screen.getByText('Test info')).toBeInTheDocument();
    });
    it('formats timestamps correctly', () => {
        (0, react_2.render)(<EventList_1.EventList events={mockEvents} onClear={mockClear}/>);
        mockEvents.forEach(event => {
            expect(react_2.screen.getByText(new Date(event.timestamp).toLocaleString())).toBeInTheDocument();
        });
    });
    it('calls onClear when clear button is clicked', () => {
        (0, react_2.render)(<EventList_1.EventList events={mockEvents} onClear={mockClear}/>);
        react_2.fireEvent.click(react_2.screen.getByText('Clear Events'));
        expect(mockClear).toHaveBeenCalled();
    });
    it('handles empty event list', () => {
        (0, react_2.render)(<EventList_1.EventList events={[]} onClear={mockClear}/>);
        expect(react_2.screen.queryByRole('listitem')).not.toBeInTheDocument();
    });
});
