"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const test_utils_1 = require("../../types/test-utils");
const InspirationalResources_1 = __importDefault(require("./InspirationalResources"));
describe('InspirationalResources', () => {
    it('renders the inspirational resources component', () => {
        (0, test_utils_1.render)(<InspirationalResources_1.default />);
        expect(test_utils_1.screen.getByText('Inspirational Resources')).toBeInTheDocument();
        expect(test_utils_1.screen.getByPlaceholderText('Resource Title')).toBeInTheDocument();
        expect(test_utils_1.screen.getByPlaceholderText('Resource Description')).toBeInTheDocument();
        expect(test_utils_1.screen.getByPlaceholderText('Resource Link')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Add Resource')).toBeInTheDocument();
    });
    it('adds resources to the list', () => {
        (0, test_utils_1.render)(<InspirationalResources_1.default />);
        const titleInput = test_utils_1.screen.getByPlaceholderText('Resource Title');
        const descriptionInput = test_utils_1.screen.getByPlaceholderText('Resource Description');
        const linkInput = test_utils_1.screen.getByPlaceholderText('Resource Link');
        const button = test_utils_1.screen.getByText('Add Resource');
        test_utils_1.fireEvent.change(titleInput, { target: { value: 'Inspiration 1' } });
        test_utils_1.fireEvent.change(descriptionInput, { target: { value: 'Description for Inspiration 1' } });
        test_utils_1.fireEvent.change(linkInput, { target: { value: 'https://example.com/inspiration1' } });
        test_utils_1.fireEvent.click(button);
        expect(test_utils_1.screen.getByText('Inspiration 1')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Description for Inspiration 1')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('View Resource')).toHaveAttribute('href', 'https://example.com/inspiration1');
    });
    it('does not add resources with empty title or link', () => {
        (0, test_utils_1.render)(<InspirationalResources_1.default />);
        const button = test_utils_1.screen.getByText('Add Resource');
        test_utils_1.fireEvent.click(button); // Attempt to add an empty resource
        expect(test_utils_1.screen.queryByText('Inspiration 1')).not.toBeInTheDocument(); // No resource should be added
    });
    it('handles adding multiple resources', () => {
        (0, test_utils_1.render)(<InspirationalResources_1.default />);
        const titleInput = test_utils_1.screen.getByPlaceholderText('Resource Title');
        const descriptionInput = test_utils_1.screen.getByPlaceholderText('Resource Description');
        const linkInput = test_utils_1.screen.getByPlaceholderText('Resource Link');
        const button = test_utils_1.screen.getByText('Add Resource');
        // Add first resource
        test_utils_1.fireEvent.change(titleInput, { target: { value: 'Inspiration 1' } });
        test_utils_1.fireEvent.change(descriptionInput, { target: { value: 'Description for Inspiration 1' } });
        test_utils_1.fireEvent.change(linkInput, { target: { value: 'https://example.com/inspiration1' } });
        test_utils_1.fireEvent.click(button);
        // Add second resource
        test_utils_1.fireEvent.change(titleInput, { target: { value: 'Inspiration 2' } });
        test_utils_1.fireEvent.change(descriptionInput, { target: { value: 'Description for Inspiration 2' } });
        test_utils_1.fireEvent.change(linkInput, { target: { value: 'https://example.com/inspiration2' } });
        test_utils_1.fireEvent.click(button);
        expect(test_utils_1.screen.getByText('Inspiration 1')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Inspiration 2')).toBeInTheDocument();
    });
});
