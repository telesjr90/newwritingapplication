"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const test_utils_1 = require("../../types/test-utils");
const StoryOutlineBuilder_1 = __importDefault(require("./StoryOutlineBuilder"));
const firebaseConfig_1 = require("../../firebaseConfig");
const feedback_1 = require("../../utils/feedback");
const export_1 = require("../../utils/export");
// Mock Firebase
jest.mock('../../firebaseConfig', () => ({
    database: {
        ref: jest.fn().mockReturnThis(),
        push: jest.fn(),
    },
}));
jest.mock('../../utils/feedback', () => ({
    analyzeOutline: jest.fn(),
}));
jest.mock('../../utils/export', () => ({
    exportToPDF: jest.fn(),
    exportToWord: jest.fn(),
    exportToPlainText: jest.fn(),
}));
describe('StoryOutlineBuilder', () => {
    it('renders the Story Outline Builder component', () => {
        (0, test_utils_1.render)(<StoryOutlineBuilder_1.default />);
        expect(test_utils_1.screen.getByText('Story Outline Builder')).toBeInTheDocument();
        expect(test_utils_1.screen.getByPlaceholderText('Story Title')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Add Act')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Save Outline')).toBeInTheDocument();
    });
    it('adds a new act', () => {
        (0, test_utils_1.render)(<StoryOutlineBuilder_1.default />);
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Story Title'), { target: { value: 'My Story' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Add Act'));
        expect(test_utils_1.screen.getByPlaceholderText('Act Title')).toBeInTheDocument(); // Check if act title input is present
    });
    it('saves the outline', () => {
        (0, test_utils_1.render)(<StoryOutlineBuilder_1.default />);
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Story Title'), { target: { value: 'My Story' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Add Act'));
        const actTitleInput = test_utils_1.screen.getByPlaceholderText('Act Title');
        test_utils_1.fireEvent.change(actTitleInput, { target: { value: 'Act 1' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Save Outline'));
        expect(firebaseConfig_1.database.ref).toHaveBeenCalledWith('storyOutlines'); // Check if ref was called
        expect(firebaseConfig_1.database.ref().push).toHaveBeenCalledWith(expect.objectContaining({
            title: 'My Story',
            acts: expect.any(Array),
        })); // Check if push was called with the correct data
    });
    it('updates act title correctly', () => {
        (0, test_utils_1.render)(<StoryOutlineBuilder_1.default />);
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Story Title'), { target: { value: 'My Story' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Add Act'));
        const actTitleInput = test_utils_1.screen.getByPlaceholderText('Act Title');
        test_utils_1.fireEvent.change(actTitleInput, { target: { value: 'Act 1' } });
        expect(actTitleInput.value).toBe('Act 1'); // Check if the act title input updates correctly
    });
    it('displays feedback based on the outline', () => {
        feedback_1.analyzeOutline.mockReturnValue(['Consider adding more acts to enhance the story structure.']);
        (0, test_utils_1.render)(<StoryOutlineBuilder_1.default />);
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Story Title'), { target: { value: 'My Story' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Add Act'));
        expect(test_utils_1.screen.getByText('Feedback')).toBeInTheDocument(); // Check if feedback section is rendered
        expect(test_utils_1.screen.getByText('Consider adding more acts to enhance the story structure.')).toBeInTheDocument(); // Check if feedback message is displayed
    });
    it('renders the export buttons', () => {
        (0, test_utils_1.render)(<StoryOutlineBuilder_1.default />);
        expect(test_utils_1.screen.getByText('Export Options')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Export as PDF')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Export as Word')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Export as Plain Text')).toBeInTheDocument();
    });
    it('exports the outline as PDF', () => {
        (0, test_utils_1.render)(<StoryOutlineBuilder_1.default />);
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Story Title'), { target: { value: 'My Story' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Add Act'));
        const actTitleInput = test_utils_1.screen.getByPlaceholderText('Act Title');
        test_utils_1.fireEvent.change(actTitleInput, { target: { value: 'Act 1' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Export as PDF'));
        expect(export_1.exportToPDF).toHaveBeenCalled(); // Check if exportToPDF was called
    });
    it('exports the outline as Word', () => {
        (0, test_utils_1.render)(<StoryOutlineBuilder_1.default />);
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Story Title'), { target: { value: 'My Story' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Add Act'));
        const actTitleInput = test_utils_1.screen.getByPlaceholderText('Act Title');
        test_utils_1.fireEvent.change(actTitleInput, { target: { value: 'Act 1' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Export as Word'));
        expect(export_1.exportToWord).toHaveBeenCalled(); // Check if exportToWord was called
    });
    it('exports the outline as Plain Text', () => {
        (0, test_utils_1.render)(<StoryOutlineBuilder_1.default />);
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Story Title'), { target: { value: 'My Story' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Add Act'));
        const actTitleInput = test_utils_1.screen.getByPlaceholderText('Act Title');
        test_utils_1.fireEvent.change(actTitleInput, { target: { value: 'Act 1' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Export as Plain Text'));
        expect(export_1.exportToPlainText).toHaveBeenCalled(); // Check if exportToPlainText was called
    });
});
