import { ThemeAnalysis as ThemeAnalysisType } from '@/analysis/types/themes';
import { ChartData, ChartOptions } from '@/types/chart';
import {
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  PointElement,
  RadialLinearScale,
  Tooltip,
} from 'chart.js/auto';
import { Component } from 'react';
import { Radar } from 'react-chartjs-2';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

interface ThemeAnalysisProps {
  analysis: ThemeAnalysisType;
}

interface ThemeAnalysisState {
  data: ChartData;
  options: ChartOptions;
}

export class ThemeAnalysis extends Component<ThemeAnalysisProps, ThemeAnalysisState> {
  constructor(props: ThemeAnalysisProps) {
    super(props);
    this.state = this.getInitialState(props);
  }

  private getInitialState(props: ThemeAnalysisProps): ThemeAnalysisState {
    return {
      data: {
        labels: props.analysis.theme.map(theme => theme.name),
        datasets: [
          {
            label: 'Theme Strength',
            data: props.analysis.theme.map(theme => theme.strength),
            backgroundColor: 'rgba(75, 192, 192, 0.2)',
            borderColor: 'rgb(75, 192, 192)',
            pointBackgroundColor: 'rgb(75, 192, 192)',
          },
        ],
      },
      options: {
        scales: {
          r: {
            beginAtZero: true,
            max: 5,
          },
        },
      },
    };
  }

  override componentDidUpdate(prevProps: ThemeAnalysisProps): void {
    if (prevProps.analysis !== this.props.analysis) {
      this.setState(this.getInitialState(this.props));
    }
  }

  override render(): JSX.Element {
    const { analysis } = this.props;
    const { data, options } = this.state;

    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-semibold mb-4">Thematic Elements</h3>
        <div className="h-64">
          <Radar data={data} options={options} />
        </div>
        <div className="mt-4">
          <h4 className="font-semibold mb-2">Theme Details:</h4>
          <ul className="space-y-2">
            {analysis.theme.map(theme => (
              <li key={theme.name} className="flex items-center">
                <span className="w-24 font-medium">{theme.name}</span>
                <div className="flex-1 h-2 bg-gray-200 rounded-full ml-2">
                  <div
                    className="h-full bg-blue-500 rounded-full"
                    style={{ width: `${(theme.strength / 5) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }
}
