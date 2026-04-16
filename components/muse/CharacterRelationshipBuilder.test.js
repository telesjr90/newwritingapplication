"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const test_utils_1 = require("../../types/test-utils");
const CharacterRelationshipBuilder_1 = __importDefault(require("./CharacterRelationshipBuilder"));
describe('CharacterRelationshipBuilder', () => {
    it('renders the Character Relationship Builder component', () => {
        (0, test_utils_1.render)(<CharacterRelationshipBuilder_1.default />);
        expect(test_utils_1.screen.getByText('Character Relationship Builder')).toBeInTheDocument();
        expect(test_utils_1.screen.getByPlaceholderText('Character Name')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Add Character')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Add Relationship')).toBeInTheDocument();
    });
    it('adds a new character', () => {
        (0, test_utils_1.render)(<CharacterRelationshipBuilder_1.default />);
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Character Name'), { target: { value: 'Character 1' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Add Character'));
        expect(test_utils_1.screen.getByText('Character 1')).toBeInTheDocument(); // Check if the character is displayed
    });
    it('adds a new relationship', () => {
        (0, test_utils_1.render)(<CharacterRelationshipBuilder_1.default />);
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Character Name'), { target: { value: 'Character 1' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Add Character'));
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Relationship Type'), { target: { value: 'Friend' } });
        test_utils_1.fireEvent.change(test_utils_1.screen.getByRole('combobox'), { target: { value: '1' } }); // Assuming the first character has ID '1'
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Add Relationship'));
        expect(test_utils_1.screen.getByText('Friend')).toBeInTheDocument(); // Check if the relationship is displayed
    });
});
