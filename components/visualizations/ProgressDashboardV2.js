"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProgressDashboardV2 = void 0;
const react_1 = __importDefault(require("react"));
const useProgressTracking_1 = require("../../hooks/useProgressTracking");
const ProgressChart_1 = require("./ProgressChart");
const PhaseGauge_1 = require("./PhaseGauge");
const TaskHeatmap_1 = require("./TaskHeatmap");
const ProgressDashboardV2 = () => {
    const { report, phases, tasks, history } = (0, useProgressTracking_1.useProgressTracking)();
    return (<div className="progress-dashboard-v2">
      <div className="dashboard-header">
        <h1>Project Progress Dashboard</h1>
      </div>
      
      <div className="dashboard-grid">
        <div className="grid-item phase-gauges">
          {Array.from(phases.values()).map(phase => (<PhaseGauge_1.PhaseGauge key={phase.id} phase={phase}/>))}
        </div>
        
        <div className="grid-item progress-trends">
          <ProgressChart_1.ProgressChart history={history} timeRange="week"/>
        </div>
        
        <div className="grid-item task-overview">
          <TaskHeatmap_1.TaskHeatmap tasks={Array.from(tasks.values())}/>
        </div>
      </div>

      <style jsx>{`
        .progress-dashboard-v2 {
          padding: 20px;
          background: #f5f5f5;
        }

        .dashboard-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 20px;
          margin-top: 20px;
        }

        .grid-item {
          background: white;
          padding: 20px;
          border-radius: 8px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
      `}</style>
    </div>);
};
exports.ProgressDashboardV2 = ProgressDashboardV2;
