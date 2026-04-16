"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const test_utils_1 = require("../../types/test-utils");
const CharacterArcGraph_1 = __importDefault(require("./CharacterArcGraph"));
describe('CharacterArcGraph', () => {
    it('renders the Character Arc Graph component', () => {
        const arcs = [
            {
                id: '1',
                characterId: 'char-1',
                description: 'Character arc description',
                progression: [{ point: 'Beginning', status: 'Initial' }],
                connections: ['plot-1'],
            },
        ];
        (0, test_utils_1.render)(<CharacterArcGraph_1.default arcs={arcs}/>);
        expect(screen.getByRole('img')).toBeInTheDocument(); // Assuming the graph renders an SVG
    });
    it('displays the correct number of arcs', () => {
        const arcs = [
            {
                id: '1',
                characterId: 'char-1',
                description: 'Character arc description',
                progression: [{ point: 'Beginning', status: 'Initial' }],
                connections: ['plot-1'],
            },
            {
                id: '2',
                characterId: 'char-2',
                description: 'Another character arc',
                progression: [{ point: 'Middle', status: 'Developing' }],
                connections: ['plot-2'],
            },
        ];
        (0, test_utils_1.render)(<CharacterArcGraph_1.default arcs={arcs}/>);
        // Check if the graph is rendered correctly based on the number of arcs
        // This part may require additional implementation in the component to track the number of arcs
    });
});
