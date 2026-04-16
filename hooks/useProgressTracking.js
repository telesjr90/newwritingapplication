"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useProgressTracking = void 0;
const react_1 = require("react");
const ProgressTracker_1 = require("../utils/ProgressTracker");
const useProgressTracking = () => {
    const [tracker] = (0, react_1.useState)(() => new ProgressTracker_1.ProgressTracker());
    const [report, setReport] = (0, react_1.useState)('');
    (0, react_1.useEffect)(() => {
        const updateReport = () => {
            setReport(tracker.generateProgressReport());
        };
        // Update report initially and set up interval
        updateReport();
        const interval = setInterval(updateReport, 60000); // Update every minute
        return () => clearInterval(interval);
    }, [tracker]);
    const updateTaskProgress = (taskId, progress) => {
        tracker.updateTaskProgress(taskId, progress);
        setReport(tracker.generateProgressReport());
    };
    return {
        report,
        updateTaskProgress
    };
};
exports.useProgressTracking = useProgressTracking;
