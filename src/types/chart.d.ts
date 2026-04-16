declare module 'chart.js' {
  export class Chart {
    static register(...elements: any[]): void;
  }

  export class ArcElement {}
  export class Tooltip {}
  export class Legend {}

  export interface ChartEvent {
    chart: Chart;
    event: MouseEvent;
    active: ActiveElement[];
  }

  export interface ActiveElement {
    _index: number;
  }
}
