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
exports.DomainAnalysisContainer = void 0;
const react_1 = __importStar(require("react"));
const DomainAnalysisHeader_1 = require("./DomainAnalysisHeader");
const DomainAnalysisToolbar_1 = require("./DomainAnalysisToolbar");
const DomainRelationshipGraph_1 = require("./DomainRelationshipGraph");
const DomainMetricsCard_1 = require("./DomainMetricsCard");
const DomainMetricsChart_1 = require("./DomainMetricsChart");
const DomainAnalysisContainer = ({ domain, relatedDomains, historicalMetrics, onRefresh, onExport, isLoading = false }) => {
    const [selectedTypes, setSelectedTypes] = (0, react_1.useState)([]);
    const [searchQuery, setSearchQuery] = (0, react_1.useState)('');
    const [metricFilters, setMetricFilters] = (0, react_1.useState)({});
    const handleTypeFilter = (0, react_1.useCallback)((types) => {
        setSelectedTypes(types);
    }, []);
    const handleMetricFilter = (0, react_1.useCallback)((metric, min, max) => {
        setMetricFilters(prev => ({
            ...prev,
            [metric]: { min, max }
        }));
    }, []);
    const handleSearch = (0, react_1.useCallback)((query) => {
        setSearchQuery(query);
    }, []);
    const filteredDomains = relatedDomains.filter(d => {
        // Type filter
        if (selectedTypes.length && !selectedTypes.includes(d.type)) {
            return false;
        }
        // Search filter
        if (searchQuery && !d.name.toLowerCase().includes(searchQuery.toLowerCase())) {
            return false;
        }
        // Metric filters
        for (const [metric, range] of Object.entries(metricFilters)) {
            const value = d.metrics[metric];
            if (value < range.min ||
                value > range.max) {
                return false;
            }
        }
        return true;
    });
    return (<div className="space-y-6">
      <DomainAnalysisHeader_1.DomainAnalysisHeader domain={domain} onRefresh={onRefresh} isLoading={isLoading}/>

      <DomainAnalysisToolbar_1.DomainAnalysisToolbar onTypeFilter={handleTypeFilter} onMetricFilter={handleMetricFilter} onSearch={handleSearch} onExport={onExport} selectedTypes={selectedTypes} isLoading={isLoading}/>

      <div className="grid grid-cols-2 gap-6">
        <DomainMetricsCard_1.DomainMetricsCard metrics={domain.metrics} title="Current Metrics" showTrends={true}/>
        <DomainMetricsChart_1.DomainMetricsChart metrics={historicalMetrics} timeRange="month"/>
      </div>

      <DomainRelationshipGraph_1.DomainRelationshipGraph domain={domain} relatedDomains={filteredDomains} width={1200} height={600}/>
    </div>);
};
exports.DomainAnalysisContainer = DomainAnalysisContainer;
