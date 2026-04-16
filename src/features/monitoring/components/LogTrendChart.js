"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.LogTrendChart = void 0;
const react_1 = __importStar(require("react"));
const react_chartjs_2_1 = require("react-chartjs-2");
const logging_1 = require("././services/logging");
const LogTrendChart = ({ logs, timeRange }) => {
    const chartData = (0, react_1.useMemo)(() => {
        const now = Date.now();
        const timeRangeMs = getTimeRangeInMs(timeRange);
        const startTime = now - timeRangeMs;
        const interval = timeRangeMs / 20; // 20 data points
        // Create time buckets
        const buckets = {};
        for (let time = startTime; time <= now; time += interval) {
            buckets[time] = {
                [logging_1.LogLevel.ERROR]: 0,
                [logging_1.LogLevel.WARN]: 0,
                [logging_1.LogLevel.INFO]: 0,
                [logging_1.LogLevel.DEBUG]: 0
            };
        }
        // Fill buckets
        logs.forEach(log => {
            if (log.timestamp < startTime)
                return;
            const bucketTime = Math.floor((log.timestamp - startTime) / interval) * interval + startTime;
            if (buckets[bucketTime]) {
                buckets[bucketTime][log.level]++;
            }
        });
        return {
            labels: Object.keys(buckets).map(time => new Date(parseInt(time)).toLocaleTimeString()),
            datasets: Object.values(logging_1.LogLevel).map(level => ({
                label: level.toUpperCase(),
                data: Object.values(buckets).map(bucket => bucket[level]),
                borderColor: getLevelColor(level),
                backgroundColor: getLevelColor(level, 0.1),
                tension: 0.4,
                fill: true
            }))
        };
    }, [logs, timeRange]);
    const options = {
        responsive: true,
        scales: {
            y: {
                beginAtZero: true,
                stacked: true
            }
        },
        plugins: {
            tooltip: {
                mode: 'index',
                intersect: false
            }
        }
    };
    return (<div className="bg-white rounded-lg shadow p-4">
      <h3 className="text-sm font-medium mb-4">Log Trends</h3>
      <react_chartjs_2_1.Line data={chartData} options={options}/>
    </div>);
};
exports.LogTrendChart = LogTrendChart;
function getLevelColor(level, alpha = 1) {
    switch (level) {
        case logging_1.LogLevel.ERROR: return `rgba(239, 68, 68, ${alpha})`;
        case logging_1.LogLevel.WARN: return `rgba(245, 158, 11, ${alpha})`;
        case logging_1.LogLevel.INFO: return `rgba(59, 130, 246, ${alpha})`;
        case logging_1.LogLevel.DEBUG: return `rgba(107, 114, 128, ${alpha})`;
    }
}
function getTimeRangeInMs(range) {
    switch (range) {
        case '1h': return 60 * 60 * 1000;
        case '6h': return 6 * 60 * 60 * 1000;
        case '24h': return 24 * 60 * 60 * 1000;
        case '7d': return 7 * 24 * 60 * 60 * 1000;
        default: return 60 * 60 * 1000;
    }
}
