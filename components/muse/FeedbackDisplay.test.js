"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const test_utils_1 = require("../../types/test-utils");
const FeedbackDisplay_1 = __importDefault(require("./FeedbackDisplay"));
describe('FeedbackDisplay', () => {
    it('renders the FeedbackDisplay component', () => {
        const feedbackMessages = ['Feedback 1', 'Feedback 2'];
        (0, test_utils_1.render)(<FeedbackDisplay_1.default feedback={feedbackMessages}/>);
        expect(test_utils_1.screen.getByText('Feedback')).toBeInTheDocument();
        feedbackMessages.forEach(message => {
            expect(test_utils_1.screen.getByText(message)).toBeInTheDocument(); // Check if each feedback message is rendered
        });
    });
});
