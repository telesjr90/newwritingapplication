"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const MetricsPanel_1 = require("../../../components/monitoring/MetricsPanel");
// Mock Chart.js
vi.mock('react-chartjs-2', () => ({
    Line: () => <div data-testid="line-chart"/>
}));
describe('MetricsPanel', () => {
    const mockEvents = [
        {
            type: 'metric',
            data: { name: 'memory_usage', value: 0.8 },
            timestamp: Date.now(),
            sessionId: 'test-session'
        },
        {
            type: 'metric',
            data: { name: 'cpu_usage', value: 0.6 },
            timestamp: Date.now(),
            sessionId: 'test-session'
        }
    ];
    const mockChartData = {
        labels: ['10:00', '10:01'],
        datasets: [
            {
                label: 'Memory Usage',
                data: [0.7, 0.8],
                borderColor: 'rgb(59, 130, 246)'
            },
            {
                label: 'CPU Usage',
                data: [0.5, 0.6],
                borderColor: 'rgb(16, 185, 129)'
            }
        ]
    };
    it('renders metrics chart', () => {
        (0, react_2.render)(<MetricsPanel_1.MetricsPanel data={mockChartData} events={mockEvents}/>);
        expect(react_2.screen.getByTestId('line-chart')).toBeInTheDocument();
    });
    it('displays current metric values', () => {
        (0, react_2.render)(<MetricsPanel_1.MetricsPanel data={mockChartData} events={mockEvents}/>);
        expect(react_2.screen.getByText('80.0%')).toBeInTheDocument(); // Memory usage
        expect(react_2.screen.getByText('60.0%')).toBeInTheDocument(); // CPU usage
    });
    it('handles missing metric values', () => {
        (0, react_2.render)(<MetricsPanel_1.MetricsPanel data={mockChartData} events={[]}/>);
        expect(react_2.screen.getByText('0.0%')).toBeInTheDocument();
    });
});
