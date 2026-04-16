"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScatterChart = exports.BubbleChart = exports.RadarChart = exports.LineChart = void 0;
const react_1 = __importDefault(require("react"));
const react_chartjs_2_1 = require("react-chartjs-2");
const LineChart = (props) => <react_chartjs_2_1.Line {...props}/>;
exports.LineChart = LineChart;
const RadarChart = (props) => <react_chartjs_2_1.Radar {...props}/>;
exports.RadarChart = RadarChart;
const BubbleChart = (props) => <react_chartjs_2_1.Bubble {...props}/>;
exports.BubbleChart = BubbleChart;
const ScatterChart = (props) => <react_chartjs_2_1.Scatter {...props}/>;
exports.ScatterChart = ScatterChart;
