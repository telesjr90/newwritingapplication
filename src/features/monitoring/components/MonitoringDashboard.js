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
exports.MonitoringDashboard = void 0;
const react_1 = __importStar(require("react"));
const monitoring_1 = require("././services/monitoring");
const usePerformanceMonitor_1 = require("././hooks/usePerformanceMonitor");
const AlertBadge_1 = require("./AlertBadge");
const EventList_1 = require("./EventList");
const MetricsPanel_1 = require("./MetricsPanel");
const MonitoringDashboard = () => {
    const [events, setEvents] = (0, react_1.useState)([]);
    const [selectedTab, setSelectedTab] = (0, react_1.useState)('overview');
    (0, usePerformanceMonitor_1.usePerformanceMonitor)('MonitoringDashboard');
    // Subscribe to monitoring events
    (0, react_1.useEffect)(() => {
        const unsubscribe = monitoring_1.monitoring.subscribe(event => {
            setEvents(prev => [event, ...prev].slice(0, 1000));
        });
        // Load initial events
        setEvents(monitoring_1.monitoring.getEvents());
        return unsubscribe;
    }, []);
    // Process events for overview metrics
    const overview = (0, react_1.useMemo)(() => {
        const last5Minutes = Date.now() - 5 * 60 * 1000;
        const recentEvents = events.filter(e => e.timestamp >= last5Minutes);
        return {
            totalEvents: events.length,
            recentEvents: recentEvents.length,
            errorRate: recentEvents.filter(e => e.type === 'error').length / recentEvents.length || 0,
            activeAlerts: recentEvents.filter(e => e.type === 'alert').length
        };
    }, [events]);
    // Process metrics data for charts
    const metricsData = (0, react_1.useMemo)(() => {
        const metricEvents = events.filter(e => e.type === 'metric');
        const timestamps = metricEvents.map(e => new Date(e.timestamp).toLocaleTimeString());
        return {
            labels: timestamps,
            datasets: [
                {
                    label: 'Memory Usage',
                    data: metricEvents.filter(e => e.data.name === 'memory_usage').map(e => e.data.value),
                    borderColor: 'rgb(59, 130, 246)',
                    tension: 0.4
                },
                {
                    label: 'CPU Usage',
                    data: metricEvents.filter(e => e.data.name === 'cpu_usage').map(e => e.data.value),
                    borderColor: 'rgb(16, 185, 129)',
                    tension: 0.4
                }
            ]
        };
    }, [events]);
    return (<div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Monitoring Dashboard</h2>
        <div className="flex space-x-4">
          {['overview', 'events', 'metrics', 'alerts'].map(tab => (<button key={tab} onClick={() => setSelectedTab(tab)} className={`px-4 py-2 rounded-lg ${selectedTab === tab
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>))}
        </div>
      </div>

      {selectedTab === 'overview' && (<div className="grid grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm text-gray-600">Total Events</div>
            <div className="text-2xl font-bold">{overview.totalEvents}</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm text-gray-600">Events (5m)</div>
            <div className="text-2xl font-bold">{overview.recentEvents}</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm text-gray-600">Error Rate</div>
            <div className={`text-2xl font-bold ${overview.errorRate > 0.05 ? 'text-red-600' : 'text-green-600'}`}>
              {(overview.errorRate * 100).toFixed(1)}%
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm text-gray-600">Active Alerts</div>
            <div className="text-2xl font-bold">{overview.activeAlerts}</div>
          </div>
        </div>)}

      {selectedTab === 'events' && (<EventList_1.EventList events={events} onClear={() => setEvents([])}/>)}

      {selectedTab === 'metrics' && (<MetricsPanel_1.MetricsPanel data={metricsData} events={events.filter(e => e.type === 'metric')}/>)}

      {selectedTab === 'alerts' && (<div className="space-y-4">
          {events
                .filter(e => e.type === 'alert')
                .map((alert, index) => (<AlertBadge_1.AlertBadge key={index} alert={alert} onDismiss={() => {
                    setEvents(prev => prev.filter(e => e !== alert));
                }}/>))}
        </div>)}
    </div>);
};
exports.MonitoringDashboard = MonitoringDashboard;
