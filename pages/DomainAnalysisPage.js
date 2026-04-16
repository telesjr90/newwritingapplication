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
exports.DomainAnalysisPage = void 0;
const react_1 = __importStar(require("react"));
const react_router_dom_1 = require("react-router-dom");
const DomainAnalysisContainer_1 = require("../components/analysis/DomainAnalysisContainer");
const useDomainAnalysis_1 = require("../hooks/useDomainAnalysis");
const useHistoricalMetrics_1 = require("../hooks/useHistoricalMetrics");
const useRelatedDomains_1 = require("../hooks/useRelatedDomains");
const LoadingSpinner_1 = require("../components/common/LoadingSpinner");
const ErrorMessage_1 = require("../components/common/ErrorMessage");
const DomainAnalysisPage = () => {
    const { domainId } = (0, react_router_dom_1.useParams)();
    const [isRefreshing, setIsRefreshing] = (0, react_1.useState)(false);
    const { domain, isLoading: isDomainLoading, error: domainError, refetch: refetchDomain } = (0, useDomainAnalysis_1.useDomainAnalysis)(domainId);
    const { relatedDomains, isLoading: isRelatedLoading, error: relatedError, refetch: refetchRelated } = (0, useRelatedDomains_1.useRelatedDomains)(domainId);
    const { historicalMetrics, isLoading: isHistoricalLoading, error: historicalError, refetch: refetchHistorical } = (0, useHistoricalMetrics_1.useHistoricalMetrics)(domainId);
    const handleRefresh = (0, react_1.useCallback)(async () => {
        setIsRefreshing(true);
        try {
            await Promise.all([
                refetchDomain(),
                refetchRelated(),
                refetchHistorical()
            ]);
        }
        finally {
            setIsRefreshing(false);
        }
    }, [refetchDomain, refetchRelated, refetchHistorical]);
    const handleExport = (0, react_1.useCallback)(() => {
        // Export functionality to be implemented
        console.log('Export triggered');
    }, []);
    if (isDomainLoading || isRelatedLoading || isHistoricalLoading) {
        return <LoadingSpinner_1.LoadingSpinner />;
    }
    if (domainError || relatedError || historicalError) {
        return (<ErrorMessage_1.ErrorMessage message="Failed to load domain analysis data" error={domainError || relatedError || historicalError}/>);
    }
    if (!domain) {
        return <ErrorMessage_1.ErrorMessage message="Domain not found"/>;
    }
    return (<div className="container mx-auto px-4 py-8">
      <DomainAnalysisContainer_1.DomainAnalysisContainer domain={domain} relatedDomains={relatedDomains || []} historicalMetrics={historicalMetrics || []} onRefresh={handleRefresh} onExport={handleExport} isLoading={isRefreshing}/>
    </div>);
};
exports.DomainAnalysisPage = DomainAnalysisPage;
