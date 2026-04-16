"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const test_utils_1 = require("../../types/test-utils");
const BrainstormingCanvas_1 = __importDefault(require("./BrainstormingCanvas"));
describe('BrainstormingCanvas', () => {
    it('renders the brainstorming canvas', () => {
        (0, test_utils_1.render)(<BrainstormingCanvas_1.default />);
        expect(test_utils_1.screen.getByText('Brainstorming Canvas')).toBeInTheDocument();
        expect(test_utils_1.screen.getByPlaceholderText('Enter your idea...')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Add Idea')).toBeInTheDocument();
    });
    it('adds ideas to the canvas', () => {
        (0, test_utils_1.render)(<BrainstormingCanvas_1.default />);
        const input = test_utils_1.screen.getByPlaceholderText('Enter your idea...');
        const button = test_utils_1.screen.getByText('Add Idea');
        test_utils_1.fireEvent.change(input, { target: { value: 'New Idea' } });
        test_utils_1.fireEvent.click(button);
        expect(test_utils_1.screen.getByText('New Idea')).toBeInTheDocument();
    });
    it('does not add empty ideas', () => {
        (0, test_utils_1.render)(<BrainstormingCanvas_1.default />);
        const button = test_utils_1.screen.getByText('Add Idea');
        test_utils_1.fireEvent.click(button);
        expect(test_utils_1.screen.queryByText('')).not.toBeInTheDocument(); // No empty idea should be added
    });
    it('allows dragging ideas', () => {
        (0, test_utils_1.render)(<BrainstormingCanvas_1.default />);
        const input = test_utils_1.screen.getByPlaceholderText('Enter your idea...');
        const button = test_utils_1.screen.getByText('Add Idea');
        test_utils_1.fireEvent.change(input, { target: { value: 'Draggable Idea' } });
        test_utils_1.fireEvent.click(button);
        const idea = test_utils_1.screen.getByText('Draggable Idea');
        test_utils_1.fireEvent.dragStart(idea);
        test_utils_1.fireEvent.dragEnd(idea, { clientX: 100, clientY: 100 }); // Simulate dragging
        // Check if the idea's position has changed (you may need to implement a way to check position)
        // This part may require additional implementation in the component to track positions
    });
});
