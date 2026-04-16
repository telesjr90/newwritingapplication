"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ThemeAnalysis = void 0;
const react_chartjs_2_1 = require("react-chartjs-2");
const chart_js_1 = require("chart.js");
chart_js_1.Chart.register(chart_js_1.RadialLinearScale, chart_js_1.PointElement, chart_js_1.LineElement, chart_js_1.Filler, chart_js_1.Tooltip, chart_js_1.Legend);
class ThemeAnalysis extends react_1.Component {
    constructor(props) {
        super(props);
        this.state = this.getInitialState(props);
    }
    getInitialState(props) {
        return {
            data: {
                labels: props.analysis.themes.map(theme => theme.name),
                datasets: [{
                        label: 'Theme Strength',
                        data: props.analysis.themes.map(theme => theme.strength),
                        backgroundColor: 'rgba(75, 192, 192, 0.2)',
                        borderColor: 'rgb(75, 192, 192)',
                        pointBackgroundColor: 'rgb(75, 192, 192)',
                    }]
            },
            options: {
                scales: {
                    r: {
                        beginAtZero: true,
                        max: 5,
                    }
                }
            }
        };
    }
    componentDidUpdate(prevProps) {
        if (prevProps.analysis !== this.props.analysis) {
            this.setState(this.getInitialState(this.props));
        }
    }
    render() {
        const { analysis } = this.props;
        const { data, options } = this.state;
        return (<div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-semibold mb-4">Thematic Elements</h3>
        <div className="h-64">
          <react_chartjs_2_1.Radar data={data} options={options}/>
        </div>
        <div className="mt-4">
          <h4 className="font-semibold mb-2">Theme Details:</h4>
          <ul className="space-y-2">
            {analysis.themes.map(theme => (<li key={theme.name} className="flex items-center">
                <span className="w-24 font-medium">{theme.name}</span>
                <div className="flex-1 h-2 bg-gray-200 rounded-full ml-2">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: `${(theme.strength / 5) * 100}%` }}/>
                </div>
              </li>))}
          </ul>
        </div>
      </div>);
    }
}
exports.ThemeAnalysis = ThemeAnalysis;
