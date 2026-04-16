"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const test_utils_1 = require("../../types/test-utils");
const TimelineGraph_1 = __importDefault(require("./TimelineGraph"));
describe('TimelineGraph', () => {
    it('renders the Timeline Graph component', () => {
        const timeline = {
            id: '1',
            title: 'My Timeline',
            events: [
                { id: '1', title: 'Event 1', description: 'Description 1', date: new Date() },
                { id: '2', title: 'Event 2', description: 'Description 2', date: new Date() },
            ],
        };
        (0, test_utils_1.render)(<TimelineGraph_1.default timeline={timeline}/>);
        expect(screen.getByRole('img')).toBeInTheDocument(); // Assuming the graph renders an SVG
    });
    it('displays the correct number of events', () => {
        const timeline = {
            id: '1',
            title: 'My Timeline',
            events: [
                { id: '1', title: 'Event 1', description: 'Description 1', date: new Date() },
                { id: '2', title: 'Event 2', description: 'Description 2', date: new Date() },
            ],
        };
        (0, test_utils_1.render)(<TimelineGraph_1.default timeline={timeline}/>);
        // Check if the graph is rendered correctly based on the number of events
        // This part may require additional implementation in the component to track the number of events
    });
});
