"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const BeliefSystemAnalysisView_1 = require("../BeliefSystemAnalysisView");
const AnalysisContext_1 = require("../../../contexts/AnalysisContext");
jest.mock('../../../utils/beliefSystemAnalyzer');
describe('BeliefSystemAnalysisView', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });
    it('renders loading state initially', () => {
        (0, react_2.render)(<AnalysisContext_1.AnalysisProvider>
        <BeliefSystemAnalysisView_1.BeliefSystemAnalysisView />
      </AnalysisContext_1.AnalysisProvider>);
        expect(react_2.screen.getByTestId('loading-indicator')).toBeInTheDocument();
    });
    it('displays analysis results when available', async () => {
        (0, react_2.render)(<AnalysisContext_1.AnalysisProvider>
        <BeliefSystemAnalysisView_1.BeliefSystemAnalysisView />
      </AnalysisContext_1.AnalysisProvider>);
        await (0, react_2.waitFor)(() => {
            expect(react_2.screen.getByText('Belief System Analysis')).toBeInTheDocument();
            expect(react_2.screen.getByText('Detected Patterns')).toBeInTheDocument();
            expect(react_2.screen.getByText('System Metrics')).toBeInTheDocument();
        });
    });
    it('handles errors gracefully', async () => {
        jest.spyOn(console, 'error').mockImplementation(() => { });
        (0, react_2.render)(<AnalysisContext_1.AnalysisProvider>
        <BeliefSystemAnalysisView_1.BeliefSystemAnalysisView />
      </AnalysisContext_1.AnalysisProvider>);
        await (0, react_2.waitFor)(() => {
            expect(react_2.screen.getByText('Error')).toBeInTheDocument();
        });
    });
});
