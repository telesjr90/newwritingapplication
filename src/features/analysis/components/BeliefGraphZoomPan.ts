import { BeliefGraphRenderer } from '@/features/analysis/components/BeliefGraphRenderer';
import * as d3 from 'd3';

interface ZoomConfig {
  minZoom: number;
  maxZoom: number;
  zoomSpeed: number;
  enableMouseWheelZoom: boolean;
  enablePinchZoom: boolean;
  enablePan: boolean;
  smoothTransition: boolean;
  transitionDuration: number;
}

export class BeliefGraphZoomPan {
  private renderer: BeliefGraphRenderer;
  private svg: d3.Selection<SVGSVGElement, unknown, null, undefined>;
  private zoomBehavior: d3.ZoomBehavior<Element, unknown>;
  private config: ZoomConfig;
  private currentTransform: d3.ZoomTransform = d3.zoomIdentity;

  constructor(
    renderer: BeliefGraphRenderer,
    config: Partial<ZoomConfig> = {}
  ) {
    this.renderer = renderer;
    this.config = {
      minZoom: 0.1,
      maxZoom: 4,
      zoomSpeed: 0.1,
      enableMouseWheelZoom: true,
      enablePinchZoom: true,
      enablePan: true,
      smoothTransition: true,
      transitionDuration: 250,
      ...config
    };

    this.initializeZoomBehavior();
  }

  private initializeZoomBehavior(): void {
    this.zoomBehavior = d3.zoom()
      .scaleExtent([this.config.minZoom, this.config.maxZoom])
      .on('zoom', (event: d3.D3ZoomEvent<Element, unknown>) => {
        this.handleZoom(event);
      });

    if (!this.config.enableMouseWheelZoom) {
      this.zoomBehavior.filter(event => !event.type.includes('wheel'));
    }

    this.svg = this.renderer.getSvg();
    this.svg.call(this.zoomBehavior);

    // Add double-click to reset
    this.svg.on('dblclick.zoom', () => this.resetZoom());
  }

  private handleZoom(event: d3.D3ZoomEvent<Element, unknown>): void {
    this.currentTransform = event.transform;
    
    // Apply transform to the main graph container
    this.svg.select('g.graph-container')
      .attr('transform', event.transform.toString());

    // Update renderer with new viewport parameters
    this.renderer.updateViewport({
      scale: event.transform.k,
      translate: [event.transform.x, event.transform.y]
    });
  }

  zoomTo(scale: number, center?: [number, number]): void {
    if (!this.svg) {return;}

    const targetTransform = center
      ? d3.zoomIdentity
          .translate(center[0], center[1])
          .scale(scale)
          .translate(-center[0], -center[1])
      : d3.zoomIdentity.scale(scale);

    if (this.config.smoothTransition) {
      this.svg.transition()
        .duration(this.config.transitionDuration)
        .call(this.zoomBehavior.transform, targetTransform);
    } else {
      this.svg.call(this.zoomBehavior.transform, targetTransform);
    }
  }

  panTo(x: number, y: number): void {
    if (!this.svg || !this.config.enablePan) {return;}

    const transform = d3.zoomIdentity
      .translate(x, y)
      .scale(this.currentTransform.k);

    if (this.config.smoothTransition) {
      this.svg.transition()
        .duration(this.config.transitionDuration)
        .call(this.zoomBehavior.transform, transform);
    } else {
      this.svg.call(this.zoomBehavior.transform, transform);
    }
  }

  resetZoom(): void {
    if (!this.svg) {return;}

    if (this.config.smoothTransition) {
      this.svg.transition()
        .duration(this.config.transitionDuration)
        .call(this.zoomBehavior.transform, d3.zoomIdentity);
    } else {
      this.svg.call(this.zoomBehavior.transform, d3.zoomIdentity);
    }
  }

  zoomToFit(padding = 40): void {
    if (!this.svg) {return;}

    const bounds = this.svg.select('g.graph-container').node()?.getBBox();
    if (!bounds) {return;}

    const fullWidth = this.svg.node()?.clientWidth || 0;
    const fullHeight = this.svg.node()?.clientHeight || 0;

    const width = bounds.width;
    const height = bounds.height;

    const scale = Math.min(
      fullWidth / (width + padding * 2),
      fullHeight / (height + padding * 2)
    );

    const transform = d3.zoomIdentity
      .translate(
        (fullWidth - width * scale) / 2 - bounds.x * scale,
        (fullHeight - height * scale) / 2 - bounds.y * scale
      )
      .scale(scale);

    if (this.config.smoothTransition) {
      this.svg.transition()
        .duration(this.config.transitionDuration)
        .call(this.zoomBehavior.transform, transform);
    } else {
      this.svg.call(this.zoomBehavior.transform, transform);
    }
  }

  getCurrentTransform(): d3.ZoomTransform {
    return this.currentTransform;
  }

  enable(): void {
    this.svg?.call(this.zoomBehavior);
  }

  disable(): void {
    this.svg?.on('.zoom', null);
  }

  dispose(): void {
    this.disable();
    this.svg = null!;
    this.zoomBehavior = null!;
  }
} 