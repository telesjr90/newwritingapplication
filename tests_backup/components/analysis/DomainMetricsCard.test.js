"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const DomainMetricsCard_1 = require("../../../components/analysis/DomainMetricsCard");
describe('DomainMetricsCard', () => {
    const mockMetrics = {
        stability: 0.85,
        complexity: 0.3,
        coverage: 0.75
    };
    it('renders metrics with correct formatting', () => {
        (0, react_2.render)(<DomainMetricsCard_1.DomainMetricsCard metrics={mockMetrics}/>);
        expect(react_2.screen.getByText('85%')).toHaveClass('text-green-500');
        expect(react_2.screen.getByText('30%')).toHaveClass('text-green-500'); // Inverted for complexity
        expect(react_2.screen.getByText('75%')).toHaveClass('text-yellow-500');
    });
    it('displays custom title when provided', () => {
        (0, react_2.render)(<DomainMetricsCard_1.DomainMetricsCard metrics={mockMetrics} title="Custom Title"/>);
        expect(react_2.screen.getByText('Custom Title')).toBeInTheDocument();
    });
    it('shows trends when enabled', () => {
        (0, react_2.render)(<DomainMetricsCard_1.DomainMetricsCard metrics={mockMetrics} showTrends={true}/>);
        const trends = react_2.screen.getAllByText(/[→↑↓]/);
        expect(trends).toHaveLength(3);
    });
    it('does not show trends by default', () => {
        (0, react_2.render)(<DomainMetricsCard_1.DomainMetricsCard metrics={mockMetrics}/>);
        const trends = react_2.screen.queryAllByText(/[→↑↓]/);
        expect(trends).toHaveLength(0);
    });
    it('renders all metric labels', () => {
        (0, react_2.render)(<DomainMetricsCard_1.DomainMetricsCard metrics={mockMetrics}/>);
        expect(react_2.screen.getByText('Stability')).toBeInTheDocument();
        expect(react_2.screen.getByText('Complexity')).toBeInTheDocument();
        expect(react_2.screen.getByText('Coverage')).toBeInTheDocument();
    });
});
