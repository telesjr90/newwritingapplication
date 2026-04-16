"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const DomainAnalysisContent_1 = require("../../../components/analysis/DomainAnalysisContent");
describe('DomainAnalysisContent', () => {
    const mockAnalysis = {
        nodes: [
            {
                id: 'domain1',
                name: 'Domain 1',
                type: 'core',
                attributes: { stability: 0.8, complexity: 0.5 },
                metrics: { maintainability: 0.75, coupling: 0.3, cohesion: 0.8 }
            },
            {
                id: 'domain2',
                name: 'Domain 2',
                type: 'supporting',
                attributes: { stability: 0.6, complexity: 0.7 },
                metrics: { maintainability: 0.65, coupling: 0.4, cohesion: 0.7 }
            }
        ],
        patterns: [],
        antiPatterns: [],
        metrics: {
            stability: { overall: 0.7, trend: 0.1, components: {} },
            coupling: { afferent: 2, efferent: 3, instability: 0.4, abstractness: 0.5, distance: 0.3 },
            cohesion: { conceptual: 0.8, structural: 0.7, semantic: 0.9, overall: 0.8 },
            complexity: { cyclomatic: 5, cognitive: 3, halstead: 20, maintainability: 0.7 },
            quality: { reliability: 0.8, maintainability: 0.7, testability: 0.75, reusability: 0.7 },
            evolution: { changeFrequency: 0.2, growthRate: 0.1, ageInDays: 30, lastModified: '2024-01-15T12:00:00Z' }
        },
        timestamp: '2024-01-15T12:00:00Z'
    };
    it('renders all tabs', () => {
        (0, react_2.render)(<DomainAnalysisContent_1.DomainAnalysisContent analysis={mockAnalysis} view="grid"/>);
        expect(react_2.screen.getByText('Overview')).toBeInTheDocument();
        expect(react_2.screen.getByText('Domains')).toBeInTheDocument();
        expect(react_2.screen.getByText('Detailed Metrics')).toBeInTheDocument();
    });
    it('switches between tabs', () => {
        (0, react_2.render)(<DomainAnalysisContent_1.DomainAnalysisContent analysis={mockAnalysis} view="grid"/>);
        react_2.fireEvent.click(react_2.screen.getByText('Domains'));
        expect(react_2.screen.getByText('Domain 1')).toBeInTheDocument();
        react_2.fireEvent.click(react_2.screen.getByText('Detailed Metrics'));
        expect(react_2.screen.getByText('Detailed Metrics')).toBeInTheDocument();
    });
    it('filters domains correctly', () => {
        (0, react_2.render)(<DomainAnalysisContent_1.DomainAnalysisContent analysis={mockAnalysis} view="grid" filter="core"/>);
        react_2.fireEvent.click(react_2.screen.getByText('Domains'));
        expect(react_2.screen.getByText('Domain 1')).toBeInTheDocument();
        expect(react_2.screen.queryByText('Domain 2')).not.toBeInTheDocument();
    });
    it('sorts domains correctly', () => {
        const { rerender } = (0, react_2.render)(<DomainAnalysisContent_1.DomainAnalysisContent analysis={mockAnalysis} view="grid" sort="stability"/>);
        react_2.fireEvent.click(react_2.screen.getByText('Domains'));
        const domains = react_2.screen.getAllByRole('row');
        expect(domains[1]).toHaveTextContent('Domain 1'); // First domain after header
        rerender(<DomainAnalysisContent_1.DomainAnalysisContent analysis={mockAnalysis} view="grid" sort="complexity"/>);
        const sortedDomains = react_2.screen.getAllByRole('row');
        expect(sortedDomains[1]).toHaveTextContent('Domain 2');
    });
    it('switches between views', () => {
        const { rerender } = (0, react_2.render)(<DomainAnalysisContent_1.DomainAnalysisContent analysis={mockAnalysis} view="grid"/>);
        react_2.fireEvent.click(react_2.screen.getByText('Domains'));
        expect(react_2.screen.getByRole('grid')).toBeInTheDocument();
        rerender(<DomainAnalysisContent_1.DomainAnalysisContent analysis={mockAnalysis} view="graph"/>);
        expect(react_2.screen.queryByRole('grid')).not.toBeInTheDocument();
        expect(react_2.screen.getByTestId('domain-relationship-graph')).toBeInTheDocument();
    });
});
