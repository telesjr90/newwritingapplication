"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const DomainAnalysisView_1 = require("../../../components/analysis/DomainAnalysisView");
describe('DomainAnalysisView', () => {
    const mockDomains = [
        {
            id: 'domain1',
            name: 'Domain 1',
            type: 'entity',
            attributes: {
                complexity: 0.7,
                stability: 0.8,
                importance: 0.9,
                maturity: 0.7
            },
            relationships: []
        }
    ];
    const mockPatterns = [
        {
            id: 'pattern1',
            name: 'Test Pattern',
            type: 'architectural',
            confidence: 0.8,
            affectedNodes: ['domain1'],
            description: 'Test pattern description'
        }
    ];
    const mockMetrics = {
        cohesion: 0.8,
        coupling: 0.3,
        complexity: 0.6,
        stability: 0.75,
        coverage: 0.85
    };
    it('renders all components correctly', () => {
        (0, react_2.render)(<DomainAnalysisView_1.DomainAnalysisView domains={mockDomains} patterns={mockPatterns} metrics={mockMetrics}/>);
        expect(react_2.screen.getByText('Domain Metrics')).toBeInTheDocument();
        expect(react_2.screen.getByText('Detected Patterns')).toBeInTheDocument();
        expect(react_2.screen.getByText('Analysis Summary')).toBeInTheDocument();
    });
    it('displays correct summary information', () => {
        (0, react_2.render)(<DomainAnalysisView_1.DomainAnalysisView domains={mockDomains} patterns={mockPatterns} metrics={mockMetrics}/>);
        expect(react_2.screen.getByText('1')).toBeInTheDocument(); // Total Domains
        expect(react_2.screen.getByText('Good')).toBeInTheDocument(); // Overall Health
    });
    it('handles domain selection', () => {
        (0, react_2.render)(<DomainAnalysisView_1.DomainAnalysisView domains={mockDomains} patterns={mockPatterns} metrics={mockMetrics}/>);
        const domainElement = react_2.screen.getByText('Domain 1');
        react_2.fireEvent.click(domainElement);
        // Verify domain is selected (implementation specific)
        expect(domainElement.closest('div')).toHaveClass('selected');
    });
    it('handles pattern selection', () => {
        (0, react_2.render)(<DomainAnalysisView_1.DomainAnalysisView domains={mockDomains} patterns={mockPatterns} metrics={mockMetrics}/>);
        const patternElement = react_2.screen.getByText('Test Pattern');
        react_2.fireEvent.click(patternElement);
        // Verify pattern is selected
        expect(patternElement.closest('li')).toHaveClass('border-blue-500');
    });
});
