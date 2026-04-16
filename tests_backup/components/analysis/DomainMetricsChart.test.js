"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const DomainMetricsChart_1 = require("../../../components/analysis/DomainMetricsChart");
// Mock Chart.js to avoid canvas rendering issues in tests
jest.mock('react-chartjs-2', () => ({
    Line: () => <div data-testid="line-chart"/>
}));
describe('DomainMetricsChart', () => {
    const mockMetrics = [
        {
            stability: 0.85,
            complexity: 0.3,
            coverage: 0.75
        },
        {
            stability: 0.87,
            complexity: 0.28,
            coverage: 0.78
        },
        {
            stability: 0.9,
            complexity: 0.25,
            coverage: 0.82
        }
    ];
    it('renders the chart component', () => {
        (0, react_2.render)(<DomainMetricsChart_1.DomainMetricsChart metrics={mockMetrics} timeRange="week"/>);
        expect(react_2.screen.getByTestId('line-chart')).toBeInTheDocument();
    });
    it('renders within a container with proper styling', () => {
        const { container } = (0, react_2.render)(<DomainMetricsChart_1.DomainMetricsChart metrics={mockMetrics} timeRange="week"/>);
        const chartContainer = container.firstChild;
        expect(chartContainer.className).toContain('bg-white shadow rounded-lg p-6');
    });
    it('applies custom height when provided', () => {
        (0, react_2.render)(<DomainMetricsChart_1.DomainMetricsChart metrics={mockMetrics} timeRange="week" height={400}/>);
        const chartDiv = react_2.screen.getByTestId('line-chart').parentElement;
        expect(chartDiv).toHaveStyle({ height: '400px' });
    });
});
