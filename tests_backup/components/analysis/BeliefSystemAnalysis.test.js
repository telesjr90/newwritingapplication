"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const BeliefSystemAnalysis_1 = require("../../../components/analysis/BeliefSystemAnalysis");
const AnalysisContext_1 = require("../../../contexts/AnalysisContext");
const monitoring_1 = require("../../../services/monitoring");
// Mock dependencies
jest.mock('../../../contexts/AnalysisContext');
jest.mock('../../../services/monitoring');
const mockBeliefSystem = {
    nodes: [
        { id: '1', label: 'Core Belief', type: 'core', confidence: 0.8, impact: 0.9, evidence: [] }
    ],
    edges: [],
    patterns: [],
    metrics: {
        coherence: 0.8,
        stability: 0.7,
        impact: 0.9,
        evidence: 0.6,
        confidence: 0.8
    }
};
describe('BeliefSystemAnalysis', () => {
    beforeEach(() => {
        AnalysisContext_1.useBeliefSystem.mockReturnValue({
            beliefSystem: mockBeliefSystem,
            loading: false,
            error: null
        });
    });
    it('renders loading state correctly', () => {
        AnalysisContext_1.useBeliefSystem.mockReturnValue({
            loading: true,
            error: null
        });
        (0, react_2.render)(<BeliefSystemAnalysis_1.BeliefSystemAnalysis />);
        expect(react_2.screen.getByRole('progressbar')).toBeInTheDocument();
    });
    it('renders error state correctly', () => {
        AnalysisContext_1.useBeliefSystem.mockReturnValue({
            loading: false,
            error: new Error('Test error')
        });
        (0, react_2.render)(<BeliefSystemAnalysis_1.BeliefSystemAnalysis />);
        expect(react_2.screen.getByText(/Test error/)).toBeInTheDocument();
    });
    it('handles node selection correctly', () => {
        (0, react_2.render)(<BeliefSystemAnalysis_1.BeliefSystemAnalysis />);
        // Simulate node selection
        const node = react_2.screen.getByText('Core Belief');
        react_2.fireEvent.click(node);
        expect(monitoring_1.monitoring.logEvent).toHaveBeenCalledWith('belief_node_selected', expect.any(Object));
    });
    it('applies custom className correctly', () => {
        (0, react_2.render)(<BeliefSystemAnalysis_1.BeliefSystemAnalysis className="custom-class"/>);
        expect(react_2.screen.getByTestId('belief-system-analysis')).toHaveClass('custom-class');
    });
});
