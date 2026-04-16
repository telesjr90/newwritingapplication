"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const MonitoringDashboard_1 = require("../../../components/monitoring/MonitoringDashboard");
const monitoring_1 = require("../../../services/monitoring");
// Mock dependencies
vi.mock('../../../services/monitoring');
vi.mock('../../../hooks/usePerformanceMonitor', () => ({
    usePerformanceMonitor: vi.fn()
}));
// Mock Chart.js
vi.mock('react-chartjs-2', () => ({
    Line: () => <div data-testid="line-chart"/>,
    Bar: () => <div data-testid="bar-chart"/>
}));
describe('MonitoringDashboard', () => {
    const mockEvents = [
        {
            type: 'error',
            data: { message: 'Test error' },
            timestamp: Date.now(),
            sessionId: 'test-session'
        },
        {
            type: 'metric',
            data: { name: 'memory_usage', value: 0.8 },
            timestamp: Date.now(),
            sessionId: 'test-session'
        },
        {
            type: 'alert',
            data: {
                type: 'high_memory',
                severity: 'high',
                message: 'High memory usage'
            },
            timestamp: Date.now(),
            sessionId: 'test-session'
        }
    ];
    beforeEach(() => {
        vi.clearAllMocks();
        monitoring_1.monitoring.getEvents.mockReturnValue(mockEvents);
    });
    it('renders overview tab by default', () => {
        (0, react_2.render)(<MonitoringDashboard_1.MonitoringDashboard />);
        expect(react_2.screen.getByText('Total Events')).toBeInTheDocument();
        expect(react_2.screen.getByText('Error Rate')).toBeInTheDocument();
        expect(react_2.screen.getByText('Active Alerts')).toBeInTheDocument();
    });
    it('switches between tabs', () => {
        (0, react_2.render)(<MonitoringDashboard_1.MonitoringDashboard />);
        react_2.fireEvent.click(react_2.screen.getByText('Events'));
        expect(react_2.screen.getByText('Event Log')).toBeInTheDocument();
        react_2.fireEvent.click(react_2.screen.getByText('Metrics'));
        expect(react_2.screen.getByText('System Metrics')).toBeInTheDocument();
        react_2.fireEvent.click(react_2.screen.getByText('Alerts'));
        expect(react_2.screen.getByText('High memory usage')).toBeInTheDocument();
    });
    it('calculates metrics correctly', () => {
        (0, react_2.render)(<MonitoringDashboard_1.MonitoringDashboard />);
        // Error rate should be 1/3 = 33.3%
        expect(react_2.screen.getByText('33.3%')).toBeInTheDocument();
        expect(react_2.screen.getByText('1')).toBeInTheDocument(); // Active alerts
    });
    it('subscribes to monitoring events', () => {
        (0, react_2.render)(<MonitoringDashboard_1.MonitoringDashboard />);
        expect(monitoring_1.monitoring.subscribe).toHaveBeenCalled();
    });
    it('handles event clearing', () => {
        (0, react_2.render)(<MonitoringDashboard_1.MonitoringDashboard />);
        react_2.fireEvent.click(react_2.screen.getByText('Events'));
        react_2.fireEvent.click(react_2.screen.getByText('Clear Events'));
        expect(react_2.screen.queryByText('Test error')).not.toBeInTheDocument();
    });
});
