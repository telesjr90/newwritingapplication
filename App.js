"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.App = void 0;
const react_1 = __importDefault(require("react"));
const react_router_dom_1 = require("react-router-dom");
const AnalysisContext_1 = require("./contexts/AnalysisContext");
const analysis_routes_1 = require("./routes/analysis.routes");
const Layout_1 = require("./components/layout/Layout");
const BeliefSystemAnalysisView_1 = require("./components/analysis/BeliefSystemAnalysisView");
const router = (0, react_router_dom_1.createBrowserRouter)([
    {
        path: '/',
        element: <Layout_1.Layout />,
        children: [
            ...analysis_routes_1.analysisRoutes
        ]
    },
    {
        path: '/analysis/belief-system',
        element: <BeliefSystemAnalysisView_1.BeliefSystemAnalysisView />
    }
]);
const App = () => {
    return (<AnalysisContext_1.AnalysisProvider>
      <react_router_dom_1.RouterProvider router={router}/>
    </AnalysisContext_1.AnalysisProvider>);
};
exports.App = App;
