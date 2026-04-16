"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const CognitiveMetrics_1 = require("../../../components/analysis/CognitiveMetrics");
describe('CognitiveMetrics', () => {
    const mockMetrics = {
        clarity: 0.85,
        consistency: 0.75,
        adaptability: 0.9,
        rationality: 0.8,
        awareness: 0.7
    };
    it('renders all metrics', () => {
        (0, react_2.render)(<CognitiveMetrics_1.CognitiveMetrics metrics={mockMetrics}/>);
        expect(react_2.screen.getByText('Clarity')).toBeInTheDocument();
        expect(react_2.screen.getByText('Consistency')).toBeInTheDocument();
        expect(react_2.screen.getByText('Adaptability')).toBeInTheDocument();
        expect(react_2.screen.getByText('Rationality')).toBeInTheDocument();
        expect(react_2.screen.getByText('Awareness')).toBeInTheDocument();
    });
    it('formats metric values correctly', () => {
        (0, react_2.render)(<CognitiveMetrics_1.CognitiveMetrics metrics={mockMetrics}/>);
        expect(react_2.screen.getByText('85%')).toBeInTheDocument(); // Clarity
        expect(react_2.screen.getByText('75%')).toBeInTheDocument(); // Consistency
        expect(react_2.screen.getByText('90%')).toBeInTheDocument(); // Adaptability
        expect(react_2.screen.getByText('80%')).toBeInTheDocument(); // Rationality
        expect(react_2.screen.getByText('70%')).toBeInTheDocument(); // Awareness
    });
    it('applies correct color classes based on metric values', () => {
        const { container } = (0, react_2.render)(<CognitiveMetrics_1.CognitiveMetrics metrics={mockMetrics}/>);
        // High values (>= 0.8) should be emerald
        expect(container.querySelector('.text-emerald-600')).toBeInTheDocument();
        expect(container.querySelector('.bg-emerald-100')).toBeInTheDocument();
        // Medium values (>= 0.6) should be amber
        expect(container.querySelector('.text-amber-600')).toBeInTheDocument();
        expect(container.querySelector('.bg-amber-100')).toBeInTheDocument();
    });
    it('calculates overall health correctly', () => {
        (0, react_2.render)(<CognitiveMetrics_1.CognitiveMetrics metrics={mockMetrics}/>);
        // Calculate expected overall health
        const expectedHealth = Math.round((mockMetrics.clarity * 0.2 +
            mockMetrics.consistency * 0.2 +
            mockMetrics.adaptability * 0.2 +
            mockMetrics.rationality * 0.2 +
            mockMetrics.awareness * 0.2) * 100);
        expect(react_2.screen.getByText(`${expectedHealth}%`)).toBeInTheDocument();
    });
    it('applies custom className', () => {
        const { container } = (0, react_2.render)(<CognitiveMetrics_1.CognitiveMetrics metrics={mockMetrics} className="custom-class"/>);
        expect(container.firstChild).toHaveClass('custom-class');
    });
});
