"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const CognitiveAnalysisView_1 = require("../CognitiveAnalysisView");
const CognitiveAnalyzer_1 = require("../../../services/CognitiveAnalyzer");
const AnalysisContext_1 = require("../../../contexts/AnalysisContext");
const usePerformanceMonitor_1 = require("../../../hooks/usePerformanceMonitor");
jest.mock('../../../services/CognitiveAnalyzer');
jest.mock('../../../hooks/usePerformanceMonitor');
describe('Cognitive Analysis Integration', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });
    it('should perform full cognitive analysis workflow', async () => {
        const mockAnalyzer = new CognitiveAnalyzer_1.CognitiveAnalyzer();
        const mockAnalysis = {
            thoughtProcesses: [
                {
                    id: 'process1',
                    sourceBeliefId: 'belief1',
                    type: 'deductive',
                    strength: 0.8,
                    connections: [],
                    reasoning: {
                        type: 'deductive',
                        confidence: 0.8,
                        evidence: [],
                        assumptions: []
                    }
                }
            ],
            biases: [
                {
                    id: 'bias1',
                    name: 'Confirmation Bias',
                    description: 'Test bias',
                    confidence: 0.9
                }
            ],
            metrics: {
                flexibility: 0.7,
                consistency: 0.8,
                complexity: 0.6,
                resilience: 0.75
            },
            timestamp: new Date().toISOString()
        };
        mockAnalyzer.analyzeCognitiveProcess.mockResolvedValue(mockAnalysis);
        (0, react_2.render)(<AnalysisContext_1.AnalysisProvider>
        <CognitiveAnalysisView_1.CognitiveAnalysisView />
      </AnalysisContext_1.AnalysisProvider>);
        // Verify loading state
        expect(react_2.screen.getByTestId('loading-indicator')).toBeInTheDocument();
        // Wait for analysis to complete
        await (0, react_2.waitFor)(() => {
            expect(react_2.screen.queryByTestId('loading-indicator')).not.toBeInTheDocument();
        });
        // Verify components are rendered with correct data
        expect(react_2.screen.getByText('Cognitive Analysis Results')).toBeInTheDocument();
        expect(react_2.screen.getByText('Confirmation Bias')).toBeInTheDocument();
        expect(react_2.screen.getByText('80%')).toBeInTheDocument(); // Consistency metric
    });
    it('should handle performance monitoring', async () => {
        const mockStartMeasurement = jest.fn().mockReturnValue('test-id');
        const mockEndMeasurement = jest.fn();
        usePerformanceMonitor_1.usePerformanceMonitor.mockReturnValue({
            startMeasurement: mockStartMeasurement,
            endMeasurement: mockEndMeasurement
        });
        (0, react_2.render)(<AnalysisContext_1.AnalysisProvider>
        <CognitiveAnalysisView_1.CognitiveAnalysisView />
      </AnalysisContext_1.AnalysisProvider>);
        await (0, react_2.waitFor)(() => {
            expect(mockStartMeasurement).toHaveBeenCalledWith('cognitive-analysis');
            expect(mockEndMeasurement).toHaveBeenCalledWith('test-id');
        });
    });
    it('should handle errors gracefully', async () => {
        const mockAnalyzer = new CognitiveAnalyzer_1.CognitiveAnalyzer();
        mockAnalyzer.analyzeCognitiveProcess.mockRejectedValue(new Error('Analysis failed'));
        (0, react_2.render)(<AnalysisContext_1.AnalysisProvider>
        <CognitiveAnalysisView_1.CognitiveAnalysisView />
      </AnalysisContext_1.AnalysisProvider>);
        await (0, react_2.waitFor)(() => {
            expect(react_2.screen.getByText('Error: Analysis failed')).toBeInTheDocument();
        });
    });
});
