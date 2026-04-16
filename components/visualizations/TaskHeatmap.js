"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaskHeatmap = void 0;
const react_1 = __importDefault(require("react"));
const TaskHeatmap = ({ tasks }) => {
    const getHeatColor = (progress) => {
        if (progress < 25)
            return '#ffebee';
        if (progress < 50)
            return '#ffcdd2';
        if (progress < 75)
            return '#ef9a9a';
        return '#e57373';
    };
    return (<div className="task-heatmap">
      <h3>Task Progress Heatmap</h3>
      <div className="heatmap-grid">
        {tasks.map(task => (<div key={task.id} className="heatmap-cell" style={{
                backgroundColor: getHeatColor(task.progress)
            }}>
            <div className="cell-content">
              <div className="task-name">{task.name}</div>
              <div className="task-progress">{`${Math.round(task.progress)}%`}</div>
            </div>
          </div>))}
      </div>
    </div>);
};
exports.TaskHeatmap = TaskHeatmap;
