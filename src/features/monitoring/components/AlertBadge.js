"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AlertBadge = void 0;
const react_1 = __importDefault(require("react"));
const lucide_react_1 = require("lucide-react");
const AlertBadge = ({ alert, onDismiss }) => {
    const severityColors = {
        critical: 'bg-red-100 text-red-800 border-red-200',
        high: 'bg-orange-100 text-orange-800 border-orange-200',
        medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        low: 'bg-blue-100 text-blue-800 border-blue-200'
    };
    const color = severityColors[alert.data.severity] || severityColors.low;
    return (<div className={`p-4 rounded-lg border ${color} relative`}>
      <button onClick={onDismiss} className="absolute top-2 right-2 text-gray-500 hover:text-gray-700">
        <lucide_react_1.XCircle className="h-5 w-5"/>
      </button>
      <div className="font-medium">{alert.data.type}</div>
      <div className="text-sm mt-1">{alert.data.message}</div>
      <div className="text-xs mt-2">
        {new Date(alert.timestamp).toLocaleString()}
      </div>
    </div>);
};
exports.AlertBadge = AlertBadge;
