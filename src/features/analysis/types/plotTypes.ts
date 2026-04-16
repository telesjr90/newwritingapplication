export interface PlotEvent {
  id: string;
  title: string;
  description: string;
  details: string;
  timestamp: Date;
  type: 'exposition' | 'rising-action' | 'climax' | 'falling-action' | 'resolution';
}
