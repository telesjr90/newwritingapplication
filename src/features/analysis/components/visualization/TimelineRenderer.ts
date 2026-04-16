import { ViewportConfig } from '@/features/analysis/components/visualization/types';

export interface TimelineSegment {
  id: string;
  startTime: number;
  endTime: number;
  content: string;
  type: 'chapter' | 'scene' | 'event';
  metadata?: Record<string, any>;
}

export interface TimelineEvent {
  id: string;
  timestamp: number;
  title: string;
  description?: string;
  type: 'milestone' | 'character' | 'plot' | 'note';
  importance: number;
  metadata?: Record<string, any>;
}

export interface TimelineMarker {
  timestamp: number;
  label: string;
  type: 'major' | 'minor';
}

export interface RenderConfig {
  segments: TimelineSegment[];
  events: TimelineEvent[];
  markers: TimelineMarker[];
  viewport: ViewportConfig;
}

export class TimelineRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private config: RenderConfig;
  private scale: number;
  private isDragging: boolean;
  private lastX: number;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not get canvas context');
    }
    this.ctx = context;
    this.scale = 1;
    this.isDragging = false;
    this.lastX = 0;
    this.setupEventListeners();
  }

  public render(config: RenderConfig): void {
    this.config = config;
    this.clear();
    this.drawBackground();
    this.drawMarkers();
    this.drawSegments();
    this.drawEvents();
  }

  public setScale(scale: number): void {
    this.scale = Math.max(0.1, Math.min(scale, 10));
    if (this.config) {
      this.render(this.config);
    }
  }

  public getTimeAtPosition(x: number): number {
    const { startTime, endTime } = this.config.viewport.visibleRange;
    const timeRange = endTime - startTime;
    const pixelToTime = timeRange / this.canvas.width;
    return startTime + x * pixelToTime * this.scale;
  }

  private clear(): void {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  private drawBackground(): void {
    this.ctx.fillStyle = '#f8f9fa';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw grid lines
    this.ctx.strokeStyle = '#e9ecef';
    this.ctx.lineWidth = 1;
    const gridSize = 50 * this.scale;

    for (let x = 0; x < this.canvas.width; x += gridSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.canvas.height);
      this.ctx.stroke();
    }
  }

  private drawMarkers(): void {
    const { markers } = this.config;
    const { startTime, endTime } = this.config.viewport.visibleRange;
    const timeRange = endTime - startTime;

    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'top';

    markers.forEach(marker => {
      if (marker.timestamp >= startTime && marker.timestamp <= endTime) {
        const x =
          ((marker.timestamp - startTime) / timeRange) * this.canvas.width;

        // Draw marker line
        this.ctx.strokeStyle = marker.type === 'major' ? '#495057' : '#adb5bd';
        this.ctx.lineWidth = marker.type === 'major' ? 2 : 1;
        this.ctx.beginPath();
        this.ctx.moveTo(x, 0);
        this.ctx.lineTo(x, this.canvas.height);
        this.ctx.stroke();

        // Draw marker label
        this.ctx.fillStyle = '#212529';
        this.ctx.font =
          marker.type === 'major' ? 'bold 12px Arial' : '10px Arial';
        this.ctx.fillText(marker.label, x, 5);
      }
    });
  }

  private drawSegments(): void {
    const { segments } = this.config;
    const { startTime, endTime } = this.config.viewport.visibleRange;
    const timeRange = endTime - startTime;

    segments.forEach(segment => {
      if (segment.endTime >= startTime && segment.startTime <= endTime) {
        const x1 =
          ((segment.startTime - startTime) / timeRange) * this.canvas.width;
        const x2 =
          ((segment.endTime - startTime) / timeRange) * this.canvas.width;
        const width = Math.max(x2 - x1, 2);

        // Draw segment background
        this.ctx.fillStyle = this.getSegmentColor(segment.type);
        this.ctx.fillRect(x1, 30, width, 40);

        // Draw segment label
        this.ctx.fillStyle = '#212529';
        this.ctx.font = '12px Arial';
        this.ctx.textAlign = 'left';
        this.ctx.textBaseline = 'middle';
        const label = this.truncateText(segment.content, width);
        this.ctx.fillText(label, x1 + 5, 50);
      }
    });
  }

  private drawEvents(): void {
    const { events } = this.config;
    const { startTime, endTime } = this.config.viewport.visibleRange;
    const timeRange = endTime - startTime;

    events.forEach(event => {
      if (event.timestamp >= startTime && event.timestamp <= endTime) {
        const x =
          ((event.timestamp - startTime) / timeRange) * this.canvas.width;
        const radius = 5 + event.importance * 3;

        // Draw event marker
        this.ctx.fillStyle = this.getEventColor(event.type);
        this.ctx.beginPath();
        this.ctx.arc(x, 90, radius, 0, Math.PI * 2);
        this.ctx.fill();

        // Draw event title
        this.ctx.fillStyle = '#212529';
        this.ctx.font = '11px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'top';
        this.ctx.fillText(event.title, x, 100);
      }
    });
  }

  private getSegmentColor(type: TimelineSegment['type']): string {
    switch (type) {
      case 'chapter':
        return '#e9ecef';
      case 'scene':
        return '#dee2e6';
      case 'event':
        return '#ced4da';
      default:
        return '#e9ecef';
    }
  }

  private getEventColor(type: TimelineEvent['type']): string {
    switch (type) {
      case 'milestone':
        return '#339af0';
      case 'character':
        return '#51cf66';
      case 'plot':
        return '#ff6b6b';
      case 'note':
        return '#ffd43b';
      default:
        return '#adb5bd';
    }
  }

  private truncateText(text: string, maxWidth: number): string {
    const ellipsis = '...';
    let truncated = text;

    while (this.ctx.measureText(truncated).width > maxWidth - 10) {
      if (truncated.length <= ellipsis.length) {
        return ellipsis;
      }
      truncated = truncated.slice(0, -1);
    }

    return truncated;
  }

  private setupEventListeners(): void {
    this.canvas.addEventListener('mousedown', this.handleMouseDown);
    this.canvas.addEventListener('mousemove', this.handleMouseMove);
    this.canvas.addEventListener('mouseup', this.handleMouseUp);
    this.canvas.addEventListener('wheel', this.handleWheel);
  }

  private handleMouseDown = (e: MouseEvent): void => {
    this.isDragging = true;
    this.lastX = e.clientX;
  };

  private handleMouseMove = (e: MouseEvent): void => {
    if (!this.isDragging) {return;}

    const deltaX = e.clientX - this.lastX;
    const { startTime, endTime } = this.config.viewport.visibleRange;
    const timeRange = endTime - startTime;
    const pixelToTime = timeRange / this.canvas.width;
    const timeDelta = deltaX * pixelToTime;

    this.config.viewport.visibleRange = {
      startTime: startTime - timeDelta,
      endTime: endTime - timeDelta,
    };

    this.lastX = e.clientX;
    this.render(this.config);
  };

  private handleMouseUp = (): void => {
    this.isDragging = false;
  };

  private handleWheel = (e: WheelEvent): void => {
    e.preventDefault();
    const zoomFactor = e.deltaY > 0 ? 1.1 : 0.9;
    this.setScale(this.scale * zoomFactor);
  };
}
