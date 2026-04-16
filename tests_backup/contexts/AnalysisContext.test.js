"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const AnalysisContext_1 = require("../../contexts/AnalysisContext");
const mockBeliefSystem = {
    hierarchy: {
        core: {
            fundamentalBeliefs: [],
            weight: 0,
            stability: 0
        },
        supporting: {
            beliefs: [],
            connections: [],
            flexibility: 0
        }
    },
    networks: [],
    conflicts: [],
    values: {
        core: [],
        hierarchy: [],
        alignment: {
            beliefAlignment: 0,
            behaviorAlignment: 0,
            decisionAlignment: 0
        }
    }
};
const mockCognitiveAnalysis = {
    patterns: [],
    biases: [],
    heuristics: [],
    metadata: {
        confidence: 0.8,
        analysisTime: 1.5
    }
};
const TestComponent = () => {
    const { beliefSystem, cognitiveAnalysis, loading, error, setBeliefSystem, setCognitiveAnalysis, updateCognitiveAnalysis } = (0, AnalysisContext_1.useBeliefSystem)();
    return (<div>
      <div data-testid="loading">{loading.toString()}</div>
      <div data-testid="has-error">{(error !== null).toString()}</div>
      <div data-testid="has-belief-system">{(beliefSystem !== null).toString()}</div>
      <div data-testid="has-cognitive">{(cognitiveAnalysis !== null).toString()}</div>
      <button onClick={() => setBeliefSystem(mockBeliefSystem)} data-testid="set-belief-system">
        Set Belief System
      </button>
      <button onClick={() => setCognitiveAnalysis(mockCognitiveAnalysis)} data-testid="set-cognitive">
        Set Cognitive
      </button>
    </div>);
};
describe('AnalysisContext', () => {
    it('provides initial state', () => {
        const { getByTestId } = (0, react_2.render)(<AnalysisContext_1.AnalysisProvider>
        <TestComponent />
      </AnalysisContext_1.AnalysisProvider>);
        expect(getByTestId('loading')).toHaveTextContent('false');
        expect(getByTestId('has-error')).toHaveTextContent('false');
    });
    it('handles analysis workflow', () => {
        const { getByTestId } = (0, react_2.render)(<AnalysisContext_1.AnalysisProvider>
        <TestComponent />
      </AnalysisContext_1.AnalysisProvider>);
        (0, react_2.act)(() => {
            getByTestId('start-button').click();
        });
        expect(getByTestId('loading')).toHaveTextContent('true');
        (0, react_2.act)(() => {
            getByTestId('set-data-button').click();
        });
        expect(getByTestId('loading')).toHaveTextContent('false');
    });
    it('handles cognitive analysis state', () => {
        const { getByTestId } = (0, react_2.render)(<AnalysisContext_1.AnalysisProvider>
        <TestComponent />
      </AnalysisContext_1.AnalysisProvider>);
        expect(getByTestId('has-cognitive')).toHaveTextContent('false');
        (0, react_2.act)(() => {
            getByTestId('set-cognitive').click();
        });
        expect(getByTestId('has-cognitive')).toHaveTextContent('true');
    });
    it('manages both belief system and cognitive analysis', () => {
        const { getByTestId } = (0, react_2.render)(<AnalysisContext_1.AnalysisProvider>
        <TestComponent />
      </AnalysisContext_1.AnalysisProvider>);
        (0, react_2.act)(() => {
            getByTestId('set-belief-system').click();
            getByTestId('set-cognitive').click();
        });
        expect(getByTestId('has-belief-system')).toHaveTextContent('true');
        expect(getByTestId('has-cognitive')).toHaveTextContent('true');
    });
});
