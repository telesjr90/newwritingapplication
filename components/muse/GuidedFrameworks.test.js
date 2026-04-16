"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const test_utils_1 = require("../../types/test-utils");
const GuidedFrameworks_1 = __importDefault(require("./GuidedFrameworks"));
const storyTemplates_1 = require("../../types/storyTemplates");
describe('GuidedFrameworks', () => {
    it('renders the Guided Frameworks component', () => {
        const mockOnSelectTemplate = jest.fn();
        (0, test_utils_1.render)(<GuidedFrameworks_1.default onSelectTemplate={mockOnSelectTemplate}/>);
        expect(test_utils_1.screen.getByText('Guided Frameworks')).toBeInTheDocument();
        storyTemplates_1.storyTemplates.forEach(template => {
            expect(test_utils_1.screen.getByText(template.title)).toBeInTheDocument(); // Check if each template title is rendered
        });
    });
    it('calls onSelectTemplate with the correct template when a button is clicked', () => {
        const mockOnSelectTemplate = jest.fn();
        (0, test_utils_1.render)(<GuidedFrameworks_1.default onSelectTemplate={mockOnSelectTemplate}/>);
        const button = test_utils_1.screen.getByText(storyTemplates_1.storyTemplates[0].title); // Get the first template button
        test_utils_1.fireEvent.click(button);
        expect(mockOnSelectTemplate).toHaveBeenCalledWith(storyTemplates_1.storyTemplates[0]); // Check if the correct template is passed to the callback
    });
});
