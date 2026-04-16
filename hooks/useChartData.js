"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useChartData = useChartData;
const react_1 = require("react");
function useChartData(type, data, options) {
    return (0, react_1.useMemo)(() => {
        const { labels, valueKey = 'value', colorKey = 'color', labelKey = 'label' } = options;
        return {
            labels: labels || data.map(d => d[labelKey]),
            datasets: [{
                    data: data.map(d => d[valueKey]),
                    backgroundColor: data.map(d => d[colorKey]),
                    borderColor: data.map(d => d[colorKey]),
                    label: 'Value'
                }]
        };
    }, [data, options]);
}
