"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProgressDashboard = void 0;
const react_1 = __importDefault(require("react"));
const useProgressTracking_1 = require("../hooks/useProgressTracking");
const ProgressDashboard = () => {
    const { report, updateTaskProgress } = (0, useProgressTracking_1.useProgressTracking)();
    return (<div className="progress-dashboard">
      <h1>Project Progress</h1>
      <div className="progress-report">
        <pre>{report}</pre>
      </div>
      {/* Add interactive controls here */}
    </div>);
};
exports.ProgressDashboard = ProgressDashboard;
