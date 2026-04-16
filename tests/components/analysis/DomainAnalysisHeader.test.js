"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const DomainAnalysisHeader_1 = require("../../../components/analysis/DomainAnalysisHeader");
const domain_1 = require("../../../types/domain");
describe('DomainAnalysisHeader', () => {
    const mockDomain = {
        id: 'test-domain',
        name: 'Test Domain',
        type: domain_1.DomainType.CORE,
        description: 'Test description',
        metrics: {
            stability: 0.85,
            complexity: 0.3,
            coverage: 0.75
        },
        relationships: []
    };
    const mockOnRefresh = jest.fn();
    beforeEach(() => {
        jest.clearAllMocks();
    });
    it('renders domain name and description', () => {
        (0, react_2.render)(<DomainAnalysisHeader_1.DomainAnalysisHeader domain={mockDomain} onRefresh={mockOnRefresh}/>);
        expect(react_2.screen.getByText('Test Domain')).toBeInTheDocument();
        expect(react_2.screen.getByText('Test description')).toBeInTheDocument();
    });
    it('displays fallback text when description is missing', () => {
        const domainWithoutDesc = { ...mockDomain, description: undefined };
        (0, react_2.render)(<DomainAnalysisHeader_1.DomainAnalysisHeader domain={domainWithoutDesc} onRefresh={mockOnRefresh}/>);
        expect(react_2.screen.getByText('No description available')).toBeInTheDocument();
    });
    it('displays metrics with correct formatting', () => {
        (0, react_2.render)(<DomainAnalysisHeader_1.DomainAnalysisHeader domain={mockDomain} onRefresh={mockOnRefresh}/>);
        expect(react_2.screen.getByText('85%')).toHaveClass('text-green-500');
        expect(react_2.screen.getByText('30%')).toHaveClass('text-green-500'); // Inverted for complexity
        expect(react_2.screen.getByText('75%')).toHaveClass('text-yellow-500');
    });
    it('handles refresh button click', () => {
        (0, react_2.render)(<DomainAnalysisHeader_1.DomainAnalysisHeader domain={mockDomain} onRefresh={mockOnRefresh}/>);
        react_2.fireEvent.click(react_2.screen.getByText('Refresh Analysis'));
        expect(mockOnRefresh).toHaveBeenCalledTimes(1);
    });
    it('disables refresh button when loading', () => {
        (0, react_2.render)(<DomainAnalysisHeader_1.DomainAnalysisHeader domain={mockDomain} onRefresh={mockOnRefresh} isLoading={true}/>);
        const button = react_2.screen.getByText('Refreshing...');
        expect(button).toBeDisabled();
        expect(button).toHaveClass('disabled:opacity-50');
    });
});
