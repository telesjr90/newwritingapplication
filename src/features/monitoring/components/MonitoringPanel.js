"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MonitoringPanel = void 0;
const react_1 = __importDefault(require("react"));
const useMonitoring_1 = require("././hooks/useMonitoring");
const MonitoringPanel = () => {
    const events = (0, useMonitoring_1.useMonitoring)();
    return (<div className="fixed bottom-0 right-0 w-96 h-64 bg-white shadow-lg rounded-tl-lg overflow-hidden">
      <div className="bg-blue-500 text-white p-2 flex justify-between">
        <h3 className="font-medium">Monitoring</h3>
        <span>{events.length} events</span>
      </div>
      <div className="p-2 h-56 overflow-auto">
        {events.map((event, i) => (<div key={i} className="text-sm mb-2">
            <span className="text-gray-500">
              {new Date(event.timestamp).toLocaleTimeString()}
            </span>
            <span className="font-medium ml-2">{event.type}</span>
            <pre className="text-xs mt-1 bg-gray-50 p-1 rounded">
              {JSON.stringify(event.data, null, 2)}
            </pre>
          </div>))}
      </div>
    </div>);
};
exports.MonitoringPanel = MonitoringPanel;
