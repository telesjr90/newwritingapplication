"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const test_utils_1 = require("../../types/test-utils");
const TimelineBuilder_1 = __importDefault(require("./TimelineBuilder"));
const firebaseConfig_1 = require("../../firebaseConfig");
// Mock Firebase
jest.mock('../../firebaseConfig', () => ({
    database: {
        ref: jest.fn().mockReturnThis(),
        push: jest.fn(),
    },
}));
describe('TimelineBuilder', () => {
    it('renders the Timeline Builder component', () => {
        (0, test_utils_1.render)(<TimelineBuilder_1.default />);
        expect(test_utils_1.screen.getByText('Timeline Builder')).toBeInTheDocument();
        expect(test_utils_1.screen.getByPlaceholderText('Timeline Title')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Add Event')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Save Timeline')).toBeInTheDocument();
    });
    it('adds a new event', () => {
        (0, test_utils_1.render)(<TimelineBuilder_1.default />);
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Timeline Title'), { target: { value: 'My Timeline' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Add Event'));
        expect(test_utils_1.screen.getByPlaceholderText('Event Title')).toBeInTheDocument(); // Check if event title input is present
    });
    it('saves the timeline', () => {
        (0, test_utils_1.render)(<TimelineBuilder_1.default />);
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Timeline Title'), { target: { value: 'My Timeline' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Add Event'));
        const eventTitleInput = test_utils_1.screen.getByPlaceholderText('Event Title');
        test_utils_1.fireEvent.change(eventTitleInput, { target: { value: 'Event 1' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Save Timeline'));
        expect(firebaseConfig_1.database.ref).toHaveBeenCalledWith('storyTimelines'); // Check if ref was called
        expect(firebaseConfig_1.database.ref().push).toHaveBeenCalledWith(expect.objectContaining({
            title: 'My Timeline',
            events: expect.any(Array),
        })); // Check if push was called with the correct data
    });
    it('updates event title correctly', () => {
        (0, test_utils_1.render)(<TimelineBuilder_1.default />);
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Timeline Title'), { target: { value: 'My Timeline' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Add Event'));
        const eventTitleInput = test_utils_1.screen.getByPlaceholderText('Event Title');
        test_utils_1.fireEvent.change(eventTitleInput, { target: { value: 'Event 1' } });
        expect(eventTitleInput.value).toBe('Event 1'); // Check if the event title input updates correctly
    });
});
