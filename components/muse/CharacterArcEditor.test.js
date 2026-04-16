"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const test_utils_1 = require("../../types/test-utils");
const CharacterArcEditor_1 = __importDefault(require("./CharacterArcEditor"));
const firebaseConfig_1 = require("../../firebaseConfig");
// Mock Firebase
jest.mock('../../firebaseConfig', () => ({
    database: {
        ref: jest.fn().mockReturnThis(),
        push: jest.fn(),
    },
}));
describe('CharacterArcEditor', () => {
    it('renders the Character Arc Editor component', () => {
        (0, test_utils_1.render)(<CharacterArcEditor_1.default />);
        expect(test_utils_1.screen.getByText('Character Arc Editor')).toBeInTheDocument();
        expect(test_utils_1.screen.getByPlaceholderText('Character ID')).toBeInTheDocument();
        expect(test_utils_1.screen.getByPlaceholderText('Arc Description')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Add Character Arc')).toBeInTheDocument();
    });
    it('adds a character arc', () => {
        (0, test_utils_1.render)(<CharacterArcEditor_1.default />);
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Character ID'), { target: { value: 'char-1' } });
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Arc Description'), { target: { value: 'Character arc description' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Add Character Arc'));
        expect(firebaseConfig_1.database.ref).toHaveBeenCalledWith('characterArcs'); // Check if ref was called
        expect(firebaseConfig_1.database.ref().push).toHaveBeenCalledWith(expect.objectContaining({
            characterId: 'char-1',
            description: 'Character arc description',
            progression: [],
            connections: [],
        })); // Check if push was called with the correct data
    });
    it('resets fields after adding a character arc', () => {
        (0, test_utils_1.render)(<CharacterArcEditor_1.default />);
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Character ID'), { target: { value: 'char-1' } });
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Arc Description'), { target: { value: 'Character arc description' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Add Character Arc'));
        expect(test_utils_1.screen.getByPlaceholderText('Character ID').value).toBe('');
        expect(test_utils_1.screen.getByPlaceholderText('Arc Description').value).toBe('');
    });
});
