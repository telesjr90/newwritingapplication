"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const CognitiveAnalysisView_1 = require("../../../components/analysis/CognitiveAnalysisView");
const AnalysisContext_1 = require("../../../contexts/AnalysisContext");
// Mock the context hook
jest.mock('../../../contexts/AnalysisContext');
const mockUseBeliefSystem = AnalysisContext_1.useBeliefSystem;
// Mock visualization components
jest.mock('../../../components/visualization/PatternChart', () => ({
    PatternChart: () => <div data-testid="pattern-chart">Pattern Chart</div>
}));
jest.mock('../../../components/visualization/BiasGauge', () => ({
    BiasGauge: () => <div data-testid="bias-gauge">Bias Gauge</div>
}));
jest.mock('../../../components/visualization/HeuristicsChart', () => ({
    HeuristicsChart: () => <div data-testid="heuristics-chart">Heuristics Chart</div>
}));
describe('CognitiveAnalysisView', () => {
    const mockCognitiveAnalysis = {
        patterns: [
            { id: '1', name: 'Pattern 1', strength: 0.8 }
        ],
        biases: [
            { id: '1', name: 'Bias 1', impact: 0.6 }
        ],
        heuristics: [
            { id: '1', name: 'Heuristic 1', confidence: 0.7 }
        ],
        metadata: {
            confidence: 0.85,
            analysisTime: 1.2
        }
    };
    beforeEach(() => {
        mockUseBeliefSystem.mockReturnValue({
            cognitiveAnalysis: mockCognitiveAnalysis,
            loading: false,
            error: null,
            updateCognitiveAnalysis: jest.fn()
        });
    });
    it('renders all visualization components', () => {
        (0, react_2.render)(<CognitiveAnalysisView_1.CognitiveAnalysisView />);
        expect(react_2.screen.getByTestId('pattern-chart')).toBeInTheDocument();
        expect(react_2.screen.getByTestId('bias-gauge')).toBeInTheDocument();
        expect(react_2.screen.getByTestId('heuristics-chart')).toBeInTheDocument();
    });
    it('displays loading state', () => {
        mockUseBeliefSystem.mockReturnValue({
            cognitiveAnalysis: null,
            loading: true,
            error: null
        });
        (0, react_2.render)(<CognitiveAnalysisView_1.CognitiveAnalysisView />);
        expect(react_2.screen.getByText(/loading/i)).toBeInTheDocument();
    });
    it('displays error state', () => {
        mockUseBeliefSystem.mockReturnValue({
            cognitiveAnalysis: null,
            loading: false,
            error: new Error('Test error')
        });
        (0, react_2.render)(<CognitiveAnalysisView_1.CognitiveAnalysisView />);
        expect(react_2.screen.getByText(/error/i)).toBeInTheDocument();
    });
    it('handles pattern selection', async () => {
        const mockUpdate = jest.fn();
        mockUseBeliefSystem.mockReturnValue({
            cognitiveAnalysis: mockCognitiveAnalysis,
            loading: false,
            error: null,
            updateCognitiveAnalysis: mockUpdate
        });
        (0, react_2.render)(<CognitiveAnalysisView_1.CognitiveAnalysisView />);
        // Simulate pattern selection
        react_2.fireEvent.click(react_2.screen.getByText('Pattern 1'));
        await (0, react_2.waitFor)(() => {
            expect(mockUpdate).toHaveBeenCalledWith({
                selectedPattern: '1'
            });
        });
    });
});
