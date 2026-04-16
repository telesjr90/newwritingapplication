"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DomainAnalysisToolbar = void 0;
const react_1 = __importDefault(require("react"));
const domain_1 = require("../../types/domain");
const DomainAnalysisToolbar = ({ onTypeFilter, onMetricFilter, onSearch, onExport, selectedTypes, isLoading = false }) => {
    const handleTypeChange = (type) => {
        const newTypes = selectedTypes.includes(type)
            ? selectedTypes.filter(t => t !== type)
            : [...selectedTypes, type];
        onTypeFilter(newTypes);
    };
    const handleMetricChange = (event) => {
        const { name, value } = event.target;
        const [metric, bound] = name.split('-');
        const numValue = parseFloat(value);
        if (!isNaN(numValue)) {
            onMetricFilter(metric, bound === 'min' ? numValue : 0, bound === 'max' ? numValue : 1);
        }
    };
    const handleSearch = (event) => {
        onSearch(event.target.value);
    };
    return (<div className="bg-white shadow rounded-lg p-4 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex gap-4">
          {Object.values(domain_1.DomainType).map(type => (<label key={type} className="flex items-center gap-2">
              <input type="checkbox" checked={selectedTypes.includes(type)} onChange={() => handleTypeChange(type)} className="form-checkbox h-4 w-4 text-blue-500" disabled={isLoading}/>
              <span className="text-gray-700 capitalize">{type}</span>
            </label>))}
        </div>
        <button onClick={onExport} disabled={isLoading} className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50">
          Export Analysis
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <input type="text" placeholder="Search domains..." onChange={handleSearch} className="col-span-1 px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500" disabled={isLoading}/>
        <div className="col-span-3 grid grid-cols-3 gap-4">
          {['stability', 'complexity', 'coverage'].map(metric => (<div key={metric} className="flex items-center gap-2">
              <span className="text-gray-600 capitalize w-24">{metric}</span>
              <input type="number" name={`${metric}-min`} placeholder="Min" min="0" max="1" step="0.1" onChange={handleMetricChange} className="w-20 px-2 py-1 border rounded" disabled={isLoading}/>
              <input type="number" name={`${metric}-max`} placeholder="Max" min="0" max="1" step="0.1" onChange={handleMetricChange} className="w-20 px-2 py-1 border rounded" disabled={isLoading}/>
            </div>))}
        </div>
      </div>
    </div>);
};
exports.DomainAnalysisToolbar = DomainAnalysisToolbar;
