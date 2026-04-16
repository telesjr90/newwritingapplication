"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const DomainAnalysisContainer_1 = require("../../../components/analysis/DomainAnalysisContainer");
const domain_1 = require("../../../types/domain");
// Mock child components
jest.mock('../../../components/analysis/DomainAnalysisHeader', () => ({
    DomainAnalysisHeader: () => <div data-testid="domain-header"/>
}));
jest.mock('../../../components/analysis/DomainAnalysisToolbar', () => ({
    DomainAnalysisToolbar: () => <div data-testid="domain-toolbar"/>
}));
jest.mock('../../../components/analysis/DomainRelationshipGraph', () => ({
    DomainRelationshipGraph: () => <div data-testid="domain-graph"/>
}));
jest.mock('../../../components/analysis/DomainMetricsCard', () => ({
    DomainMetricsCard: () => <div data-testid="metrics-card"/>
}));
jest.mock('../../../components/analysis/DomainMetricsChart', () => ({
    DomainMetricsChart: () => <div data-testid="metrics-chart"/>
}));
describe('DomainAnalysisContainer', () => {
    const mockDomain = {
        id: 'domain-1',
        name: 'Test Domain',
        type: domain_1.DomainType.CORE,
        metrics: {
            stability: 0.8,
            complexity: 0.3,
            coverage: 0.9
        },
        relationships: []
    };
    const mockRelatedDomains = [
        {
            id: 'domain-2',
            name: 'Related Domain',
            type: domain_1.DomainType.SUPPORTING,
            metrics: {
                stability: 0.7,
                complexity: 0.4,
                coverage: 0.8
            },
            relationships: []
        }
    ];
    const mockHistoricalMetrics = [
        mockDomain.metrics,
        mockDomain.metrics,
        mockDomain.metrics
    ];
    const mockProps = {
        domain: mockDomain,
        relatedDomains: mockRelatedDomains,
        historicalMetrics: mockHistoricalMetrics,
        onRefresh: jest.fn(),
        onExport: jest.fn()
    };
    beforeEach(() => {
        jest.clearAllMocks();
    });
    it('renders all child components', () => {
        (0, react_2.render)(<DomainAnalysisContainer_1.DomainAnalysisContainer {...mockProps}/>);
        expect(react_2.screen.getByTestId('domain-header')).toBeInTheDocument();
        expect(react_2.screen.getByTestId('domain-toolbar')).toBeInTheDocument();
        expect(react_2.screen.getByTestId('domain-graph')).toBeInTheDocument();
        expect(react_2.screen.getByTestId('metrics-card')).toBeInTheDocument();
        expect(react_2.screen.getByTestId('metrics-chart')).toBeInTheDocument();
    });
    it('applies proper layout classes', () => {
        const { container } = (0, react_2.render)(<DomainAnalysisContainer_1.DomainAnalysisContainer {...mockProps}/>);
        expect(container.firstChild).toHaveClass('space-y-6');
        const metricsContainer = react_2.screen.getByTestId('metrics-card').parentElement;
        expect(metricsContainer).toHaveClass('grid');
        expect(metricsContainer).toHaveClass('grid-cols-2');
        expect(metricsContainer).toHaveClass('gap-6');
    });
    // Note: More detailed interaction tests would be added here
    // but they require proper component mocks that expose event handlers
});
