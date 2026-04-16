"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const test_utils_1 = require("../../types/test-utils");
const LayeredNarrativeBuilder_1 = __importDefault(require("./LayeredNarrativeBuilder"));
const exportUtils = __importStar(require("../../utils/export")); // Import the export functions
jest.mock('../../utils/export'); // Mock the export functions
describe('LayeredNarrativeBuilder', () => {
    it('renders the Layered Narrative Builder component', () => {
        (0, test_utils_1.render)(<LayeredNarrativeBuilder_1.default />);
        expect(test_utils_1.screen.getByText('Layered Narrative Builder')).toBeInTheDocument();
        expect(test_utils_1.screen.getByPlaceholderText('Plotline Title')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Add Plotline')).toBeInTheDocument();
        expect(test_utils_1.screen.getByPlaceholderText('Theme Title')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Add Theme')).toBeInTheDocument();
        expect(test_utils_1.screen.getByPlaceholderText('Character Arc Description')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Add Character Arc')).toBeInTheDocument();
    });
    it('adds a new plotline', () => {
        (0, test_utils_1.render)(<LayeredNarrativeBuilder_1.default />);
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Plotline Title'), { target: { value: 'Plotline 1' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Add Plotline'));
        expect(test_utils_1.screen.getByText('Plotline 1')).toBeInTheDocument(); // Check if the plotline is displayed
    });
    it('adds a new theme', () => {
        (0, test_utils_1.render)(<LayeredNarrativeBuilder_1.default />);
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Theme Title'), { target: { value: 'Theme 1' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Add Theme'));
        expect(test_utils_1.screen.getByText('Theme 1')).toBeInTheDocument(); // Check if the theme is displayed
    });
    it('adds a new character arc', () => {
        (0, test_utils_1.render)(<LayeredNarrativeBuilder_1.default />);
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Character Arc Description'), { target: { value: 'Character Arc 1' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Add Character Arc'));
        expect(test_utils_1.screen.getByText('Character Arc 1')).toBeInTheDocument(); // Check if the character arc is displayed
    });
    it('analyzes narrative text and displays results', () => {
        (0, test_utils_1.render)(<LayeredNarrativeBuilder_1.default />);
        const textarea = test_utils_1.screen.getByPlaceholderText('Enter your narrative text here');
        test_utils_1.fireEvent.change(textarea, { target: { value: 'Harry Potter went to Hogwarts.' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Analyze Narrative'));
        expect(test_utils_1.screen.getByText('Analysis Results')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Characters: Harry Potter')).toBeInTheDocument();
        // Add more assertions for themes and plot points as needed
    });
    it('provides feedback on narrative analysis', () => {
        (0, test_utils_1.render)(<LayeredNarrativeBuilder_1.default />);
        const textarea = test_utils_1.screen.getByPlaceholderText('Enter your narrative text here');
        test_utils_1.fireEvent.change(textarea, { target: { value: 'Harry Potter went to Hogwarts.' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Analyze Narrative'));
        expect(test_utils_1.screen.getByText('Feedback')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText(/The narrative is coherent/)).toBeInTheDocument(); // Adjust based on actual feedback logic
        // Add more assertions for pacing and logical flow as needed
    });
    it('exports narrative as PDF', () => {
        (0, test_utils_1.render)(<LayeredNarrativeBuilder_1.default />);
        const textarea = test_utils_1.screen.getByPlaceholderText('Enter your narrative text here');
        test_utils_1.fireEvent.change(textarea, { target: { value: 'Sample narrative text.' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Export as PDF'));
        expect(exportUtils.exportToPDF).toHaveBeenCalledWith('Sample narrative text.');
    });
    it('exports narrative as Word', () => {
        (0, test_utils_1.render)(<LayeredNarrativeBuilder_1.default />);
        const textarea = test_utils_1.screen.getByPlaceholderText('Enter your narrative text here');
        test_utils_1.fireEvent.change(textarea, { target: { value: 'Sample narrative text.' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Export as Word'));
        expect(exportUtils.exportToWord).toHaveBeenCalledWith('Sample narrative text.');
    });
    it('exports narrative as Plain Text', () => {
        (0, test_utils_1.render)(<LayeredNarrativeBuilder_1.default />);
        const textarea = test_utils_1.screen.getByPlaceholderText('Enter your narrative text here');
        test_utils_1.fireEvent.change(textarea, { target: { value: 'Sample narrative text.' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Export as Plain Text'));
        expect(exportUtils.exportToPlainText).toHaveBeenCalledWith('Sample narrative text.');
    });
    it('provides contextual feedback based on Dramatica analysis', () => {
        (0, test_utils_1.render)(<LayeredNarrativeBuilder_1.default />);
        const textarea = test_utils_1.screen.getByPlaceholderText('Enter your narrative text here');
        test_utils_1.fireEvent.change(textarea, { target: { value: 'Harry Potter went to Hogwarts. There is a conflict.' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Analyze Narrative'));
        expect(test_utils_1.screen.getByText('Dramatica Feedback')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText(/The overall story has a clear conflict/)).toBeInTheDocument();
        expect(test_utils_1.screen.getByText(/Consider adding character development/)).toBeInTheDocument();
        // Add more assertions for other feedback as needed
    });
});
