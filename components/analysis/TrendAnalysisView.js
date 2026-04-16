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
exports.TrendAnalysisView = void 0;
const react_1 = __importStar(require("react"));
const AnalysisContext_1 = require("../../contexts/AnalysisContext");
const LoadingSpinner_1 = require("../common/LoadingSpinner");
const ErrorDisplay_1 = require("../error/ErrorDisplay");
const TrendChart_1 = require("../visualization/TrendChart");
const TrendMetrics_1 = require("../visualization/TrendMetrics");
const TrendComparison_1 = require("../visualization/TrendComparison");
const VirtualizedList_1 = require("../common/VirtualizedList");
const usePerformanceMonitor_1 = require("../../hooks/usePerformanceMonitor");
const monitoring_1 = require("../../services/monitoring");
const TrendAnalysisView = () => {
    const { trendAnalysis, loading, error, updateTrendAnalysis } = (0, AnalysisContext_1.useBeliefSystem)();
    const [selectedMetric, setSelectedMetric] = (0, react_1.useState)(null);
    const [filter, setFilter] = (0, react_1.useState)({});
    const [sort, setSort] = (0, react_1.useState)({
        field: 'confidence',
        direction: 'desc'
    });
    // Monitor performance
    (0, usePerformanceMonitor_1.usePerformanceMonitor)('TrendAnalysisView');
    // Log component mount
    react_1.default.useEffect(() => {
        monitoring_1.monitoring.logEvent('trend_analysis_view_mounted');
        return () => {
            monitoring_1.monitoring.logEvent('trend_analysis_view_unmounted');
        };
    }, []);
    // Filter and sort trends
    const filteredTrends = (0, react_1.useMemo)(() => {
        if (!trendAnalysis)
            return [];
        let results = [...trendAnalysis.trends];
        // Apply metric filter
        if (selectedMetric) {
            results = results.filter(t => t.metricId === selectedMetric);
        }
        // Apply custom filters
        if (filter.direction) {
            results = results.filter(t => t.direction === filter.direction);
        }
        if (filter.minConfidence) {
            results = results.filter(t => t.confidence >= filter.minConfidence);
        }
        if (filter.seasonality) {
            results = results.filter(t => t.seasonality?.pattern === filter.seasonality);
        }
        // Apply sorting
        results.sort((a, b) => {
            const aValue = a[sort.field];
            const bValue = b[sort.field];
            return sort.direction === 'asc' ? aValue - bValue : bValue - aValue;
        });
        return results;
    }, [trendAnalysis, selectedMetric, filter, sort]);
    // Handle filter changes
    const handleFilterChange = (0, react_1.useCallback)((newFilter) => {
        setFilter(prev => ({ ...prev, ...newFilter }));
        monitoring_1.monitoring.logEvent('trend_filter_changed', { filter: newFilter });
    }, []);
    // Handle sort changes
    const handleSortChange = (0, react_1.useCallback)((field) => {
        setSort(prev => ({
            field,
            direction: prev.field === field && prev.direction === 'asc' ? 'desc' : 'asc'
        }));
        monitoring_1.monitoring.logEvent('trend_sort_changed', { field });
    }, []);
    // Handle metric selection
    const handleMetricSelect = (0, react_1.useCallback)((metricId) => {
        setSelectedMetric(metricId);
        monitoring_1.monitoring.logEvent('trend_metric_selected', { metricId });
    }, []);
    if (loading)
        return <LoadingSpinner_1.LoadingSpinner />;
    if (error)
        return <ErrorDisplay_1.ErrorDisplay error={error}/>;
    if (!trendAnalysis)
        return <div>No trend analysis available</div>;
    return (<div className="space-y-6">
      <h2 className="text-2xl font-bold">Trend Analysis</h2>

      {/* Controls */}
      <div className="flex justify-between items-center">
        <div className="space-x-4">
          <select value={filter.direction || ''} onChange={e => handleFilterChange({ direction: e.target.value || undefined })} className="px-3 py-2 border rounded">
            <option value="">All Directions</option>
            <option value="increasing">Increasing</option>
            <option value="decreasing">Decreasing</option>
            <option value="stable">Stable</option>
          </select>

          <select value={sort.field} onChange={e => handleSortChange(e.target.value)} className="px-3 py-2 border rounded">
            <option value="confidence">Confidence</option>
            <option value="volatility">Volatility</option>
            <option value="significance">Significance</option>
          </select>
        </div>

        <div className="text-sm text-gray-500">
          Showing {filteredTrends.length} of {trendAnalysis.trends.length} trends
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trend Chart */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Trend Chart</h3>
          <TrendChart_1.TrendChart trends={filteredTrends} selectedMetric={selectedMetric} onMetricSelect={handleMetricSelect}/>
        </div>

        {/* Trend Metrics */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Trend Metrics</h3>
          <TrendMetrics_1.TrendMetrics metrics={trendAnalysis.metrics} selectedMetric={selectedMetric}/>
        </div>

        {/* Trend Comparison */}
        <div className="bg-white p-4 rounded-lg shadow col-span-2">
          <h3 className="text-lg font-semibold mb-4">Trend Correlations</h3>
          <TrendComparison_1.TrendComparison trends={filteredTrends} correlations={trendAnalysis.correlations} selectedMetric={selectedMetric}/>
        </div>

        {/* Trend List */}
        <div className="bg-white p-4 rounded-lg shadow col-span-2">
          <h3 className="text-lg font-semibold mb-4">Trends</h3>
          <VirtualizedList_1.VirtualizedList items={filteredTrends} height={400} itemHeight={100} renderItem={(trend) => (<div key={trend.id} className="p-4 border-b">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium">{trend.name}</h4>
                    <p className="text-sm text-gray-600">{trend.description}</p>
                    <div className="mt-2 flex items-center space-x-2">
                      <span className={`text-xs px-2 py-1 rounded ${trend.direction === 'increasing' ? 'bg-green-100 text-green-800' :
                trend.direction === 'decreasing' ? 'bg-red-100 text-red-800' :
                    'bg-blue-100 text-blue-800'}`}>
                        {trend.direction}
                      </span>
                      <span className="text-xs text-gray-500">
                        Confidence: {(trend.confidence * 100).toFixed(0)}%
                      </span>
                    </div>
                  </div>
                  <div className="text-sm text-gray-500">
                    {trend.dataPoints.length} data points
                  </div>
                </div>
              </div>)}/>
        </div>
      </div>
    </div>);
};
exports.TrendAnalysisView = TrendAnalysisView;
