"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HeatmapVisualization = void 0;
const react_1 = __importDefault(require("react"));
const framer_motion_1 = require("framer-motion");
const patternColors_1 = require("../../utils/patternColors");
const HeatmapVisualization = ({ data, xLabels, yLabels, onCellClick }) => {
    const maxValue = Math.max(...data.map(d => d.value));
    return (<div className="bg-white p-4 rounded-lg shadow-sm">
      <div className="grid" style={{
            gridTemplateColumns: `auto repeat(${xLabels.length}, minmax(0, 1fr))`
        }}>
        {/* Y-axis labels */}
        <div /> {/* Empty corner cell */}
        {xLabels.map(label => (<div key={label} className="text-xs text-gray-500 text-center p-1">
            {label}
          </div>))}

        {/* Heatmap cells */}
        {yLabels.map(y => (<react_1.default.Fragment key={y}>
            <div className="text-xs text-gray-500 p-1">{y}</div>
            {xLabels.map(x => {
                const cell = data.find(d => d.x === x && d.y === y);
                const intensity = cell ? cell.value / maxValue : 0;
                const color = cell?.type ? (0, patternColors_1.getPatternColor)(cell.type) : 'rgb(59, 130, 246)';
                return (<framer_motion_1.motion.div key={`${x}-${y}`} className="aspect-square rounded cursor-pointer" style={{
                        backgroundColor: color,
                        opacity: intensity * 0.8 + 0.2
                    }} whileHover={{ scale: 1.1 }} onClick={() => onCellClick?.(x, y)}/>);
            })}
          </react_1.default.Fragment>))}
      </div>
    </div>);
};
exports.HeatmapVisualization = HeatmapVisualization;
