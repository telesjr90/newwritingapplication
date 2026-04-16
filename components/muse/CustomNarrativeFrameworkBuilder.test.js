"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const test_utils_1 = require("../../types/test-utils");
const CustomNarrativeFrameworkBuilder_1 = __importDefault(require("./CustomNarrativeFrameworkBuilder"));
describe('CustomNarrativeFrameworkBuilder', () => {
    it('renders the Custom Narrative Framework Builder component', () => {
        (0, test_utils_1.render)(<CustomNarrativeFrameworkBuilder_1.default />);
        expect(test_utils_1.screen.getByText('Custom Narrative Framework Builder')).toBeInTheDocument();
        expect(test_utils_1.screen.getByPlaceholderText('Framework Name')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Add Framework')).toBeInTheDocument();
        expect(test_utils_1.screen.getByPlaceholderText('Element Title')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Add Element')).toBeInTheDocument();
    });
    it('adds a new framework', () => {
        (0, test_utils_1.render)(<CustomNarrativeFrameworkBuilder_1.default />);
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Framework Name'), { target: { value: 'Framework 1' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Add Framework'));
        expect(test_utils_1.screen.getByText('Framework 1')).toBeInTheDocument(); // Check if the framework is displayed
    });
    it('adds a new element to a framework', () => {
        (0, test_utils_1.render)(<CustomNarrativeFrameworkBuilder_1.default />);
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Framework Name'), { target: { value: 'Framework 1' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Add Framework'));
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Element Title'), { target: { value: 'Element 1' } });
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Element Description'), { target: { value: 'Description of Element 1' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Add Element'));
        expect(test_utils_1.screen.getByText('Element 1: Description of Element 1')).toBeInTheDocument(); // Check if the element is displayed
    });
});
