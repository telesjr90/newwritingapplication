"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppRoutes = void 0;
const react_1 = __importStar(require("react"));
const react_router_dom_1 = require("react-router-dom");
const LoadingSpinner_1 = require("../components/common/LoadingSpinner");
// Lazy load components
const BeliefSystemAnalysis = react_1.default.lazy(() => Promise.resolve().then(() => __importStar(require('../components/analysis/BeliefSystemAnalysis'))));
const CognitiveAnalysis = react_1.default.lazy(() => Promise.resolve().then(() => __importStar(require('../components/analysis/CognitiveAnalysis'))));
const DomainAnalysis = react_1.default.lazy(() => Promise.resolve().then(() => __importStar(require('../components/analysis/DomainAnalysis'))));
const ImpactAnalysis = react_1.default.lazy(() => Promise.resolve().then(() => __importStar(require('../components/analysis/ImpactAnalysis'))));
const TrendAnalysis = react_1.default.lazy(() => Promise.resolve().then(() => __importStar(require('../components/analysis/TrendAnalysis'))));
const MonitoringDashboard = react_1.default.lazy(() => Promise.resolve().then(() => __importStar(require('../components/monitoring/MonitoringDashboard'))));
// Wrap lazy-loaded components with Suspense
const LazyComponent = ({ children }) => (<react_1.Suspense fallback={<LoadingSpinner_1.LoadingSpinner />}>
    {children}
  </react_1.Suspense>);
const AppRoutes = () => {
    return (<react_router_dom_1.Routes>
      <react_router_dom_1.Route path="/analysis">
        <react_router_dom_1.Route path="belief-system" element={<LazyComponent><BeliefSystemAnalysis /></LazyComponent>}/>
        <react_router_dom_1.Route path="cognitive" element={<LazyComponent><CognitiveAnalysis /></LazyComponent>}/>
        <react_router_dom_1.Route path="domain" element={<LazyComponent><DomainAnalysis /></LazyComponent>}/>
        <react_router_dom_1.Route path="impact" element={<LazyComponent><ImpactAnalysis /></LazyComponent>}/>
        <react_router_dom_1.Route path="trend" element={<LazyComponent><TrendAnalysis /></LazyComponent>}/>
      </react_router_dom_1.Route>
      <react_router_dom_1.Route path="/monitoring" element={<LazyComponent><MonitoringDashboard /></LazyComponent>}/>
    </react_router_dom_1.Routes>);
};
exports.AppRoutes = AppRoutes;
