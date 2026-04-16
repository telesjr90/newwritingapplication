"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const react_router_dom_1 = require("react-router-dom");
const AnalysisContext_1 = require("../../contexts/AnalysisContext");
const BeliefSystemAnalysisView_1 = require("../../components/analysis/BeliefSystemAnalysisView");
const CognitiveAnalysisView_1 = require("../../components/analysis/CognitiveAnalysisView");
describe('Analysis Routes', () => {
    const renderWithRouter = (route) => {
        (0, react_2.render)(<react_router_dom_1.MemoryRouter initialEntries={[route]}>
        <AnalysisContext_1.AnalysisProvider>
          <react_router_dom_1.Routes>
            <react_router_dom_1.Route path="/analysis/belief-system" element={<BeliefSystemAnalysisView_1.BeliefSystemAnalysisView />}/>
            <react_router_dom_1.Route path="/analysis/cognitive" element={<CognitiveAnalysisView_1.CognitiveAnalysisView />}/>
          </react_router_dom_1.Routes>
        </AnalysisContext_1.AnalysisProvider>
      </react_router_dom_1.MemoryRouter>);
    };
    it('renders belief system analysis view', () => {
        renderWithRouter('/analysis/belief-system');
        expect(react_2.screen.getByText('Belief System Analysis')).toBeInTheDocument();
    });
    it('renders cognitive analysis view', () => {
        renderWithRouter('/analysis/cognitive');
        expect(react_2.screen.getByText('Cognitive Analysis')).toBeInTheDocument();
    });
    it('handles invalid routes', () => {
        renderWithRouter('/invalid-route');
        expect(react_2.screen.queryByText('Belief System Analysis')).not.toBeInTheDocument();
        expect(react_2.screen.queryByText('Cognitive Analysis')).not.toBeInTheDocument();
    });
});
