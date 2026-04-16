import { BeliefNode, BeliefRelation } from '@/features/analysis/components/types/belief';
import * as d3 from 'd3';

interface RenderConfig {
  width: number;
  height: number;
  nodeRadius: number;
  linkDistance: number;
  colors: {
    node: string;
    link: string;
    text: string;
    highlight: string;
  };
}

export class BeliefGraphRenderer {
  private svg: d3.Selection<SVGSVGElement, unknown, null, undefined>;
  private simulation: d3.Simulation<d3.SimulationNodeDatum, undefined>;
  private config: RenderConfig;

  constructor(
    container: HTMLElement,
    config: Partial<RenderConfig> = {}
  ) {
    this.config = {
      width: 800,
      height: 600,
      nodeRadius: 10,
      linkDistance: 100,
      colors: {
        node: '#4a90e2',
        link: '#999',
        text: '#333',
        highlight: '#ff6b6b'
      },
      ...config
    };

    this.svg = d3.select(container)
      .append('svg')
      .attr('width', this.config.width)
      .attr('height', this.config.height)
      .attr('data-testid', 'belief-graph-svg');

    this.simulation = d3.forceSimulation()
      .force('link', d3.forceLink().distance(this.config.linkDistance))
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(this.config.width / 2, this.config.height / 2));
  }

  render(
    beliefs: BeliefNode[],
    relations: BeliefRelation[]
  ): void {
    // Clear previous render
    this.svg.selectAll('*').remove();

    // Create arrow marker for directed edges
    this.svg.append('defs').append('marker')
      .attr('id', 'arrowhead')
      .attr('viewBox', '-0 -5 10 10')
      .attr('refX', 20)
      .attr('refY', 0)
      .attr('orient', 'auto')
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .append('path')
      .attr('d', 'M0,-5L10,0L0,5')
      .attr('fill', this.config.colors.link);

    // Create links
    const links = this.svg.append('g')
      .selectAll('line')
      .data(relations)
      .enter()
      .append('line')
      .attr('stroke', this.config.colors.link)
      .attr('stroke-width', d => d.strength * 2)
      .attr('marker-end', 'url(#arrowhead)');

    // Create nodes
    const nodes = this.svg.append('g')
      .selectAll('circle')
      .data(beliefs)
      .enter()
      .append('circle')
      .attr('r', this.config.nodeRadius)
      .attr('fill', this.config.colors.node)
      .attr('data-testid', d => `node-${d.id}`);

    // Add node labels
    const labels = this.svg.append('g')
      .selectAll('text')
      .data(beliefs)
      .enter()
      .append('text')
      .text(d => d.id)
      .attr('font-size', '12px')
      .attr('fill', this.config.colors.text)
      .attr('dx', 15)
      .attr('dy', 4);

    // Configure simulation
    this.simulation
      .nodes(beliefs as d3.SimulationNodeDatum[])
      .force('link', d3.forceLink(relations)
        .id((d: any) => d.id)
        .distance(this.config.linkDistance)
      );

    // Update positions on tick
    this.simulation.on('tick', () => {
      links
        .attr('x1', d => (d as any).source.x)
        .attr('y1', d => (d as any).source.y)
        .attr('x2', d => (d as any).target.x)
        .attr('y2', d => (d as any).target.y);

      nodes
        .attr('cx', d => (d as any).x)
        .attr('cy', d => (d as any).y);

      labels
        .attr('x', d => (d as any).x)
        .attr('y', d => (d as any).y);
    });

    // Add zoom behavior
    const zoom = d3.zoom()
      .scaleExtent([0.1, 4])
      .on('zoom', (event) => {
        this.svg.selectAll('g').attr('transform', event.transform);
      });

    this.svg.call(zoom as any);
  }

  highlightNode(nodeId: string): void {
    this.svg.selectAll('circle')
      .attr('fill', d => (d as any).id === nodeId 
        ? this.config.colors.highlight 
        : this.config.colors.node
      );
  }

  resize(width: number, height: number): void {
    this.config.width = width;
    this.config.height = height;
    this.svg
      .attr('width', width)
      .attr('height', height);
    this.simulation
      .force('center', d3.forceCenter(width / 2, height / 2))
      .restart();
  }

  dispose(): void {
    this.simulation.stop();
    this.svg.remove();
  }
} 
