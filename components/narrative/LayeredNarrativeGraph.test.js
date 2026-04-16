"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const test_utils_1 = require("../../types/test-utils");
const LayeredNarrativeGraph_1 = __importDefault(require("./LayeredNarrativeGraph"));
describe('LayeredNarrativeGraph', () => {
    it('renders plotlines, themes, and character arcs', () => {
        const plotlines = [{ title: 'Plotline 1' }, { title: 'Plotline 2' }];
        const themes = [{ name: 'Theme 1' }, { name: 'Theme 2' }];
        const characterArcs = [{ name: 'Character Arc 1' }, { name: 'Character Arc 2' }];
        const { container } = (0, test_utils_1.render)(<LayeredNarrativeGraph_1.default plotlines={plotlines} themes={themes} characterArcs={characterArcs}/>);
        expect(container.querySelectorAll('rect').length).toBe(plotlines.length);
        expect(container.querySelectorAll('circle').length).toBe(themes.length);
        expect(container.querySelectorAll('line').length).toBe(characterArcs.length);
    });
});
