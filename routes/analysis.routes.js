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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.analysisRoutes = void 0;
const react_1 = __importDefault(require("react"));
const { lazy, Suspense } = react_1.default;
const LoadingSpinner_1 = require("../components/common/LoadingSpinner");
// Lazy load components
const BeliefSystemAnalysisView = lazy(() => Promise.resolve().then(() => __importStar(require('../components/analysis/BeliefSystemAnalysisView'))).then(m => ({
    default: m.BeliefSystemAnalysisView
})));
const CognitiveAnalysisView = lazy(() => Promise.resolve().then(() => __importStar(require('../components/analysis/CognitiveAnalysisView'))).then(m => ({
    default: m.CognitiveAnalysisView
})));
const DomainAnalysisView = lazy(() => Promise.resolve().then(() => __importStar(require('../components/analysis/DomainAnalysisView'))).then(m => ({
    default: m.DomainAnalysisView
})));
const ImpactAnalysisView = lazy(() => Promise.resolve().then(() => __importStar(require('../components/analysis/ImpactAnalysisView'))).then(m => ({
    default: m.ImpactAnalysisView
})));
const TrendAnalysisView = lazy(() => Promise.resolve().then(() => __importStar(require('../components/analysis/TrendAnalysisView'))).then(m => ({
    default: m.TrendAnalysisView
})));
const AnalysisController = lazy(() => Promise.resolve().then(() => __importStar(require('../components/analysis/AnalysisController'))).then(m => ({
    default: m.AnalysisController
})));
// Wrap component with Suspense
const withSuspense = (Component) => (<Suspense fallback={<LoadingSpinner_1.LoadingSpinner />}>
    <Component />
  </Suspense>);
exports.analysisRoutes = [
    {
        path: '/analysis',
        element: withSuspense(AnalysisController),
        children: [
            {
                path: 'belief-system',
                element: withSuspense(BeliefSystemAnalysisView)
            },
            {
                path: 'cognitive',
                element: withSuspense(CognitiveAnalysisView)
            },
            {
                path: 'domain',
                element: withSuspense(DomainAnalysisView)
            },
            {
                path: 'impact',
                element: withSuspense(ImpactAnalysisView)
            },
            {
                path: 'trend',
                element: withSuspense(TrendAnalysisView)
            }
        ]
    }
];
