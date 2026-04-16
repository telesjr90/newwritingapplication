"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const DomainMetrics_1 = require("../../../components/visualization/DomainMetrics");
describe('DomainMetrics', () => {
    const mockMetrics = {
        cohesion: 0.8,
        coupling: 0.3,
        complexity: 0.4,
        stability: 0.85,
        coverage: 0.9
    };
    it('renders all metrics', () => {
        (0, react_2.render)(<DomainMetrics_1.DomainMetrics metrics={mockMetrics}/>);
        expect(react_2.screen.getByText('Cohesion')).toBeInTheDocument();
        expect(react_2.screen.getByText('Coupling')).toBeInTheDocument();
        expect(react_2.screen.getByText('Complexity')).toBeInTheDocument();
        expect(react_2.screen.getByText('Stability')).toBeInTheDocument();
        expect(react_2.screen.getByText('Coverage')).toBeInTheDocument();
    });
    it('formats metric values correctly', () => {
        (0, react_2.render)(<DomainMetrics_1.DomainMetrics metrics={mockMetrics}/>);
        expect(react_2.screen.getByText('80%')).toBeInTheDocument(); // Cohesion
        expect(react_2.screen.getByText('70%')).toBeInTheDocument(); // Inverse of Coupling
        expect(react_2.screen.getByText('60%')).toBeInTheDocument(); // Inverse of Complexity
        expect(react_2.screen.getByText('85%')).toBeInTheDocument(); // Stability
        expect(react_2.screen.getByText('90%')).toBeInTheDocument(); // Coverage
    });
    it('applies correct color classes based on metric values', () => {
        const { container } = (0, react_2.render)(<DomainMetrics_1.DomainMetrics metrics={mockMetrics}/>);
        // Check for green color on high values
        expect(container.querySelector('.text-green-600')).toBeInTheDocument();
        expect(container.querySelector('.bg-green-100')).toBeInTheDocument();
        // Render with lower values
        const lowMetrics = {
            ...mockMetrics,
            cohesion: 0.3,
            stability: 0.4
        };
        const { container: lowContainer } = (0, react_2.render)(<DomainMetrics_1.DomainMetrics metrics={lowMetrics}/>);
        // Check for red color on low values
        expect(lowContainer.querySelector('.text-red-600')).toBeInTheDocument();
        expect(lowContainer.querySelector('.bg-red-100')).toBeInTheDocument();
    });
    it('calculates overall health correctly', () => {
        (0, react_2.render)(<DomainMetrics_1.DomainMetrics metrics={mockMetrics}/>);
        // Calculate expected overall health
        const expectedHealth = Math.round((mockMetrics.stability * 0.3 +
            mockMetrics.cohesion * 0.3 +
            (1 - mockMetrics.coupling) * 0.2 +
            (1 - mockMetrics.complexity) * 0.2) * 100);
        expect(react_2.screen.getByText(`${expectedHealth}%`)).toBeInTheDocument();
    });
    it('applies custom className', () => {
        const { container } = (0, react_2.render)(<DomainMetrics_1.DomainMetrics metrics={mockMetrics} className="custom-class"/>);
        expect(container.firstChild).toHaveClass('custom-class');
    });
});
