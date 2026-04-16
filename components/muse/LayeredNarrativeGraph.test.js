"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const test_utils_1 = require("../../types/test-utils");
const LayeredNarrativeGraph_1 = __importDefault(require("./LayeredNarrativeGraph"));
describe('LayeredNarrativeGraph', () => {
    it('renders the Layered Narrative Graph component', () => {
        const analysis = {
            plotlines: [
                { id: '1', title: 'Plotline 1', description: 'Description of Plotline 1' },
                { id: '2', title: 'Plotline 2', description: 'Description of Plotline 2' },
            ],
            themes: [
                { id: '1', title: 'Theme 1', description: 'Description of Theme 1' },
                { id: '2', title: 'Theme 2', description: 'Description of Theme 2' },
            ],
            characterArcs: [
                { id: '1', characterId: '1', description: 'Character 1 Arc' },
                { id: '2', characterId: '2', description: 'Character 2 Arc' },
            ],
        };
        (0, test_utils_1.render)(<LayeredNarrativeGraph_1.default analysis={analysis}/>);
        expect(screen.getByRole('img')).toBeInTheDocument(); // Assuming the graph renders an SVG
    });
    it('displays the correct number of plotlines', () => {
        const analysis = {
            plotlines: [
                { id: '1', title: 'Plotline 1', description: 'Description of Plotline 1' },
                { id: '2', title: 'Plotline 2', description: 'Description of Plotline 2' },
            ],
            themes: [],
            characterArcs: [],
        };
        (0, test_utils_1.render)(<LayeredNarrativeGraph_1.default analysis={analysis}/>);
        // Check if the graph is rendered correctly based on the number of plotlines
        // This part may require additional implementation in the component to track the number of plotlines
    });
});
