"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const MetricsDisplay_1 = require("../../../components/analysis/MetricsDisplay");
describe('MetricsDisplay', () => {
    const mockDomainMetrics = {
        stability: 0.85,
        cohesion: 0.75,
        coupling: 0.3,
        complexity: 0.4,
        coverage: 0.9
    };
    const mockCognitiveMetrics = {
        clarity: 0.85,
        consistency: 0.75,
        adaptability: 0.9,
        rationality: 0.8,
        awareness: 0.7
    };
    it('renders section titles', () => {
        (0, react_2.render)(<MetricsDisplay_1.MetricsDisplay domainMetrics={mockDomainMetrics} cognitiveMetrics={mockCognitiveMetrics}/>);
        expect(react_2.screen.getByText('System Health Overview')).toBeInTheDocument();
        expect(react_2.screen.getByText('Domain Metrics')).toBeInTheDocument();
        expect(react_2.screen.getByText('Cognitive Metrics')).toBeInTheDocument();
    });
    it('displays all domain metrics', () => {
        (0, react_2.render)(<MetricsDisplay_1.MetricsDisplay domainMetrics={mockDomainMetrics} cognitiveMetrics={mockCognitiveMetrics}/>);
        expect(react_2.screen.getByText('85%')).toBeInTheDocument(); // Stability
        expect(react_2.screen.getByText('75%')).toBeInTheDocument(); // Cohesion
        expect(react_2.screen.getByText('70%')).toBeInTheDocument(); // Inverse of Coupling
        expect(react_2.screen.getByText('60%')).toBeInTheDocument(); // Inverse of Complexity
    });
    it('displays all cognitive metrics', () => {
        (0, react_2.render)(<MetricsDisplay_1.MetricsDisplay domainMetrics={mockDomainMetrics} cognitiveMetrics={mockCognitiveMetrics}/>);
        expect(react_2.screen.getByText('85%')).toBeInTheDocument(); // Clarity
        expect(react_2.screen.getByText('75%')).toBeInTheDocument(); // Consistency
        expect(react_2.screen.getByText('90%')).toBeInTheDocument(); // Adaptability
        expect(react_2.screen.getByText('80%')).toBeInTheDocument(); // Rationality
    });
    it('calculates and displays overall health score', () => {
        (0, react_2.render)(<MetricsDisplay_1.MetricsDisplay domainMetrics={mockDomainMetrics} cognitiveMetrics={mockCognitiveMetrics}/>);
        // Calculate expected health score
        const domainScore = (mockDomainMetrics.stability * 0.3 +
            mockDomainMetrics.cohesion * 0.3 +
            (1 - mockDomainMetrics.coupling) * 0.2 +
            (1 - mockDomainMetrics.complexity) * 0.2);
        const cognitiveScore = (mockCognitiveMetrics.clarity * 0.2 +
            mockCognitiveMetrics.consistency * 0.2 +
            mockCognitiveMetrics.adaptability * 0.2 +
            mockCognitiveMetrics.rationality * 0.2 +
            mockCognitiveMetrics.awareness * 0.2);
        const expectedScore = Math.round((domainScore * 0.6 + cognitiveScore * 0.4) * 100);
        expect(react_2.screen.getByText(`Overall Health: ${expectedScore}%`)).toBeInTheDocument();
    });
    it('applies correct color classes based on values', () => {
        const { container } = (0, react_2.render)(<MetricsDisplay_1.MetricsDisplay domainMetrics={mockDomainMetrics} cognitiveMetrics={mockCognitiveMetrics}/>);
        // High values (>= 0.8) should be emerald
        expect(container.querySelector('.text-emerald-600')).toBeInTheDocument();
        expect(container.querySelector('.bg-emerald-50')).toBeInTheDocument();
        // Medium values (>= 0.6) should be amber
        expect(container.querySelector('.text-amber-600')).toBeInTheDocument();
        expect(container.querySelector('.bg-amber-50')).toBeInTheDocument();
    });
    it('applies custom className', () => {
        const { container } = (0, react_2.render)(<MetricsDisplay_1.MetricsDisplay domainMetrics={mockDomainMetrics} cognitiveMetrics={mockCognitiveMetrics} className="custom-class"/>);
        expect(container.firstChild).toHaveClass('custom-class');
    });
});
