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
exports.ObservabilityDashboard = void 0;
const react_1 = __importStar(require("react"));
const TraceViewer_1 = require("./TraceViewer");
const MetricsChart_1 = require("./MetricsChart");
const LogViewer_1 = require("./LogViewer");
const ObservabilityDashboard = () => {
    const [activeTab, setActiveTab] = (0, react_1.useState)('traces');
    const [refreshInterval, setRefreshInterval] = (0, react_1.useState)(30000); // 30 seconds
    (0, react_1.useEffect)(() => {
        const interval = setInterval(() => {
            // Auto-refresh data
        }, refreshInterval);
        return () => clearInterval(interval);
    }, [refreshInterval]);
    return (<div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="space-x-4">
          <button onClick={() => setActiveTab('traces')} className={`px-4 py-2 rounded ${activeTab === 'traces' ? 'bg-blue-500 text-white' : 'bg-gray-100'}`}>
            Traces
          </button>
          <button onClick={() => setActiveTab('metrics')} className={`px-4 py-2 rounded ${activeTab === 'metrics' ? 'bg-blue-500 text-white' : 'bg-gray-100'}`}>
            Metrics
          </button>
          <button onClick={() => setActiveTab('logs')} className={`px-4 py-2 rounded ${activeTab === 'logs' ? 'bg-blue-500 text-white' : 'bg-gray-100'}`}>
            Logs
          </button>
        </div>
        <select value={refreshInterval} onChange={(e) => setRefreshInterval(Number(e.target.value))} className="px-2 py-1 border rounded">
          <option value={5000}>5s</option>
          <option value={15000}>15s</option>
          <option value={30000}>30s</option>
          <option value={60000}>1m</option>
        </select>
      </div>

      {activeTab === 'traces' && <TraceViewer_1.TraceViewer />}
      {activeTab === 'metrics' && <MetricsChart_1.MetricsChart />}
      {activeTab === 'logs' && <LogViewer_1.LogViewer />}
    </div>);
};
exports.ObservabilityDashboard = ObservabilityDashboard;
