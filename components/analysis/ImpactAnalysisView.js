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
exports.ImpactAnalysisView = void 0;
const react_1 = __importStar(require("react"));
const AnalysisContext_1 = require("../../contexts/AnalysisContext");
const LoadingSpinner_1 = require("../common/LoadingSpinner");
const ErrorDisplay_1 = require("../error/ErrorDisplay");
const ImpactMap_1 = require("../visualization/ImpactMap");
const ImpactMetrics_1 = require("../visualization/ImpactMetrics");
const ImpactTimeline_1 = require("../visualization/ImpactTimeline");
const VirtualizedList_1 = require("../common/VirtualizedList");
const usePerformanceMonitor_1 = require("../../hooks/usePerformanceMonitor");
const monitoring_1 = require("../../services/monitoring");
const ImpactAnalysisView = () => {
    const { impactAnalysis, loading, error, updateImpactAnalysis } = (0, AnalysisContext_1.useBeliefSystem)();
    const [selectedCategory, setSelectedCategory] = (0, react_1.useState)(null);
    const [filter, setFilter] = (0, react_1.useState)({});
    const [sort, setSort] = (0, react_1.useState)({
        field: 'magnitude',
        direction: 'desc'
    });
    // Monitor performance
    (0, usePerformanceMonitor_1.usePerformanceMonitor)('ImpactAnalysisView');
    // Log component mount
    react_1.default.useEffect(() => {
        monitoring_1.monitoring.logEvent('impact_analysis_view_mounted');
        return () => {
            monitoring_1.monitoring.logEvent('impact_analysis_view_unmounted');
        };
    }, []);
    // Filter and sort impacts
    const filteredImpacts = (0, react_1.useMemo)(() => {
        if (!impactAnalysis)
            return [];
        let results = [...impactAnalysis.impacts];
        // Apply category filter
        if (selectedCategory) {
            results = results.filter(i => i.category === selectedCategory);
        }
        // Apply custom filters
        if (filter.status) {
            results = results.filter(i => i.status === filter.status);
        }
        if (filter.minMagnitude) {
            results = results.filter(i => i.magnitude >= filter.minMagnitude);
        }
        if (filter.minConfidence) {
            results = results.filter(i => i.confidence >= filter.minConfidence);
        }
        // Apply sorting
        results.sort((a, b) => {
            const aValue = sort.field === 'effectCount' ? a.effects.length : a[sort.field];
            const bValue = sort.field === 'effectCount' ? b.effects.length : b[sort.field];
            return sort.direction === 'asc' ? aValue - bValue : bValue - aValue;
        });
        return results;
    }, [impactAnalysis, selectedCategory, filter, sort]);
    // Handle filter changes
    const handleFilterChange = (0, react_1.useCallback)((newFilter) => {
        setFilter(prev => ({ ...prev, ...newFilter }));
        monitoring_1.monitoring.logEvent('impact_filter_changed', { filter: newFilter });
    }, []);
    // Handle sort changes
    const handleSortChange = (0, react_1.useCallback)((field) => {
        setSort(prev => ({
            field,
            direction: prev.field === field && prev.direction === 'asc' ? 'desc' : 'asc'
        }));
        monitoring_1.monitoring.logEvent('impact_sort_changed', { field });
    }, []);
    // Handle category selection
    const handleCategorySelect = (0, react_1.useCallback)((category) => {
        setSelectedCategory(category);
        monitoring_1.monitoring.logEvent('impact_category_selected', { category });
    }, []);
    if (loading)
        return <LoadingSpinner_1.LoadingSpinner />;
    if (error)
        return <ErrorDisplay_1.ErrorDisplay error={error}/>;
    if (!impactAnalysis)
        return <div>No impact analysis available</div>;
    return (<div className="space-y-6">
      <h2 className="text-2xl font-bold">Impact Analysis</h2>

      {/* Controls */}
      <div className="flex justify-between items-center">
        <div className="space-x-4">
          <select value={filter.status || ''} onChange={e => handleFilterChange({ status: e.target.value || undefined })} className="px-3 py-2 border rounded">
            <option value="">All Statuses</option>
            <option value="potential">Potential</option>
            <option value="active">Active</option>
            <option value="resolved">Resolved</option>
            <option value="mitigated">Mitigated</option>
          </select>

          <select value={sort.field} onChange={e => handleSortChange(e.target.value)} className="px-3 py-2 border rounded">
            <option value="magnitude">Magnitude</option>
            <option value="confidence">Confidence</option>
            <option value="effectCount">Effect Count</option>
          </select>
        </div>

        <div className="text-sm text-gray-500">
          Showing {filteredImpacts.length} of {impactAnalysis.impacts.length} impacts
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Impact Map */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Impact Map</h3>
          <ImpactMap_1.ImpactMap impacts={filteredImpacts} connections={impactAnalysis.connections} onCategorySelect={handleCategorySelect} selectedCategory={selectedCategory}/>
        </div>

        {/* Impact Metrics */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Impact Metrics</h3>
          <ImpactMetrics_1.ImpactMetrics metrics={impactAnalysis.metrics} selectedCategory={selectedCategory}/>
        </div>

        {/* Impact Timeline */}
        <div className="bg-white p-4 rounded-lg shadow col-span-2">
          <h3 className="text-lg font-semibold mb-4">Impact Timeline</h3>
          <ImpactTimeline_1.ImpactTimeline timeline={impactAnalysis.timeline} selectedCategory={selectedCategory}/>
        </div>

        {/* Impact List */}
        <div className="bg-white p-4 rounded-lg shadow col-span-2">
          <h3 className="text-lg font-semibold mb-4">Impacts</h3>
          <VirtualizedList_1.VirtualizedList items={filteredImpacts} height={400} itemHeight={100} renderItem={(impact) => (<div key={impact.id} className="p-4 border-b">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium">{impact.name}</h4>
                    <p className="text-sm text-gray-600">{impact.description}</p>
                    <div className="mt-2 flex items-center space-x-2">
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                        {impact.category}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded ${impact.status === 'active' ? 'bg-red-100 text-red-800' :
                impact.status === 'potential' ? 'bg-yellow-100 text-yellow-800' :
                    impact.status === 'mitigated' ? 'bg-green-100 text-green-800' :
                        'bg-gray-100 text-gray-800'}`}>
                        {impact.status}
                      </span>
                      <span className="text-xs text-gray-500">
                        Magnitude: {impact.magnitude.toFixed(2)}
                      </span>
                    </div>
                  </div>
                  <div className="text-sm text-gray-500">
                    {impact.effects.length} effects
                  </div>
                </div>
              </div>)}/>
        </div>
      </div>
    </div>);
};
exports.ImpactAnalysisView = ImpactAnalysisView;
