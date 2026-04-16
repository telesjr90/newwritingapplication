"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_redux_1 = require("react-redux");
const uiSlice_1 = require("../../store/slices/uiSlice");
const common_1 = require("../common");
const VisualizationControls = ({ className }) => {
    const dispatch = (0, react_redux_1.useDispatch)();
    const mode = (0, react_redux_1.useSelector)((state) => state.ui.visualizationMode);
    const filters = (0, react_redux_1.useSelector)((state) => state.ui.filters);
    const handleModeChange = (event) => {
        dispatch((0, uiSlice_1.setVisualizationMode)(event.target.value));
    };
    const handleFilterChange = (key, value) => {
        dispatch((0, uiSlice_1.updateFilters)({ [key]: value }));
    };
    return (<div className={`flex items-center space-x-4 ${className}`}>
            <common_1.Select value={mode} onChange={handleModeChange} options={[
            { value: 'graph', label: 'Graph View' },
            { value: 'list', label: 'List View' }
        ]}/>

            <div className="flex items-center space-x-2">
                <label className="text-sm">Min. Confidence:</label>
                <input type="range" min="0" max="1" step="0.1" value={filters.minConfidence} onChange={e => handleFilterChange('minConfidence', parseFloat(e.target.value))} className="w-32"/>
                <span className="text-sm">
                    {(filters.minConfidence * 100).toFixed(0)}%
                </span>
            </div>

            <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-2">
                    <input type="checkbox" checked={filters.showRelationships} onChange={e => handleFilterChange('showRelationships', e.target.checked)}/>
                    <span className="text-sm">Show Relationships</span>
                </label>

                <label className="flex items-center space-x-2">
                    <input type="checkbox" checked={filters.showTraits} onChange={e => handleFilterChange('showTraits', e.target.checked)}/>
                    <span className="text-sm">Show Traits</span>
                </label>
            </div>
        </div>);
};
exports.default = VisualizationControls;
