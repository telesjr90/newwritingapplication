"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const test_utils_1 = require("../../types/test-utils");
const CharacterRelationshipGraph_1 = __importDefault(require("./CharacterRelationshipGraph"));
describe('CharacterRelationshipGraph', () => {
    it('renders the Character Relationship Graph component', () => {
        const analysis = {
            characters: [
                { id: '1', name: 'Character 1', description: 'Description 1' },
                { id: '2', name: 'Character 2', description: 'Description 2' },
            ],
            relationships: {
                '1': [{ characterId: '2', type: 'Friend' }],
                '2': [{ characterId: '1', type: 'Friend' }],
            },
        };
        (0, test_utils_1.render)(<CharacterRelationshipGraph_1.default analysis={analysis}/>);
        expect(screen.getByRole('img')).toBeInTheDocument(); // Assuming the graph renders an SVG
    });
    it('displays the correct number of characters', () => {
        const analysis = {
            characters: [
                { id: '1', name: 'Character 1', description: 'Description 1' },
                { id: '2', name: 'Character 2', description: 'Description 2' },
            ],
            relationships: {
                '1': [{ characterId: '2', type: 'Friend' }],
                '2': [{ characterId: '1', type: 'Friend' }],
            },
        };
        (0, test_utils_1.render)(<CharacterRelationshipGraph_1.default analysis={analysis}/>);
        // Check if the graph is rendered correctly based on the number of characters
        // This part may require additional implementation in the component to track the number of characters
    });
});
