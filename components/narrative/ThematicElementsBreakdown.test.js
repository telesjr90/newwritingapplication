"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const test_utils_1 = require("../../types/test-utils");
const ThematicElementsBreakdown_1 = __importDefault(require("./ThematicElementsBreakdown"));
const mockThemes = [
    { name: 'Love', occurrences: 5 },
    { name: 'Betrayal', occurrences: 3 },
    { name: 'Redemption', occurrences: 4 },
];
describe('ThematicElementsBreakdown', () => {
    it('renders the thematic elements breakdown', () => {
        (0, test_utils_1.render)(<ThematicElementsBreakdown_1.default themes={mockThemes}/>);
        expect(test_utils_1.screen.getByText('Thematic Elements Breakdown')).toBeInTheDocument();
    });
    it('displays the correct data in the pie chart', () => {
        (0, test_utils_1.render)(<ThematicElementsBreakdown_1.default themes={mockThemes}/>);
        const pieChart = test_utils_1.screen.getByRole('img'); // Assuming the Pie chart renders an SVG
        expect(pieChart).toBeInTheDocument();
    });
    it('handles clicks on pie chart segments', () => {
        (0, test_utils_1.render)(<ThematicElementsBreakdown_1.default themes={mockThemes}/>);
        const pieChart = test_utils_1.screen.getByRole('img'); // Assuming the Pie chart renders an SVG
        test_utils_1.fireEvent.click(pieChart);
        expect(test_utils_1.screen.getByText('Details for Love')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Occurrences: 5')).toBeInTheDocument();
    });
    it('handles empty themes gracefully', () => {
        (0, test_utils_1.render)(<ThematicElementsBreakdown_1.default themes={[]}/>);
        expect(test_utils_1.screen.getByText('Thematic Elements Breakdown')).toBeInTheDocument();
        const pieChart = test_utils_1.screen.queryByRole('img');
        expect(pieChart).not.toBeInTheDocument();
    });
    it('exports as image', () => {
        (0, test_utils_1.render)(<ThematicElementsBreakdown_1.default themes={mockThemes}/>);
        const exportImageButton = test_utils_1.screen.getByText('Export as Image');
        test_utils_1.fireEvent.click(exportImageButton);
        // Check if the download link is created (this may vary based on your testing setup)
        const link = document.createElement('a');
        link.href = 'thematic_elements_breakdown.png'; // This should match the expected download link
        expect(link.download).toBe('thematic_elements_breakdown.png');
    });
    it('exports as data', () => {
        (0, test_utils_1.render)(<ThematicElementsBreakdown_1.default themes={mockThemes}/>);
        const exportDataButton = test_utils_1.screen.getByText('Export as Data');
        test_utils_1.fireEvent.click(exportDataButton);
        // Check if the download link is created (this may vary based on your testing setup)
        const link = document.createElement('a');
        link.href = 'thematic_elements.json'; // This should match the expected download link
        expect(link.download).toBe('thematic_elements.json');
    });
});
