'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.CharacterArcChart = void 0;
const React = require('react');
const { Component } = React;
const { Line } = require('react-chartjs-2');

class CharacterArcChart extends Component {
  constructor(props) {
    super(props);
    this.state = {
      chartData: this.prepareChartData(props.characterArc),
    };
  }

  prepareChartData(arc) {
    const labels = arc.events.map(event => event.name);
    const data = arc.events.map(event => event.impact);

    return {
      labels,
      datasets: [
        {
          label: 'Character Development',
          data,
          fill: false,
          borderColor: 'rgb(75, 192, 192)',
          tension: 0.1,
        },
      ],
    };
  }

  componentDidUpdate(prevProps) {
    if (prevProps.characterArc !== this.props.characterArc) {
      this.setState({
        chartData: this.prepareChartData(this.props.characterArc),
      });
    }
  }

  render() {
    const options = {
      responsive: true,
      plugins: {
        legend: {
          position: 'top',
        },
        title: {
          display: true,
          text: 'Character Development Arc',
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 10,
          title: {
            display: true,
            text: 'Impact',
          },
        },
        x: {
          title: {
            display: true,
            text: 'Story Events',
          },
        },
      },
    };

    return (
      <div className="character-arc-chart">
        <Line data={this.state.chartData} options={options} />
      </div>
    );
  }
}

module.exports = CharacterArcChart;
