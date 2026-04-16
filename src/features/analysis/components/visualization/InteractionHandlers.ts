import { Selection } from 'd3';
import { DetectedCharacter, AnalyzedRelationship } from '@/features/analysis/components/visualization/types/dramatica';

export class InteractionHandlers {
  private selectedNode: string | null = null;
  private hoveredNode: string | null = null;
  private zoomLevel: number = 1;
  private nodes: Selection<SVGGElement, DetectedCharacter, SVGGElement, unknown>;
  private links: Selection<SVGLineElement, AnalyzedRelationship, SVGGElement, unknown>;

  constructor(
    nodes: Selection<SVGGElement, DetectedCharacter, SVGGElement, unknown>,
    links: Selection<SVGLineElement, AnalyzedRelationship, SVGGElement, unknown>
  ) {
    this.nodes = nodes;
    this.links = links;
  }

  public handleNodeClick(nodeId: string, callback?: (character: DetectedCharacter) => void) {
    this.selectedNode = nodeId;
    this.updateVisualStates();
    if (callback) {
      const character = this.nodes.data().find(d => d.id === nodeId);
      if (character) {callback(character);}
    }
  }

  public handleNodeHover(nodeId: string | null, callback?: (character: DetectedCharacter | null) => void) {
    this.hoveredNode = nodeId;
    this.updateVisualStates();
    if (callback) {
      const character = nodeId ? this.nodes.data().find(d => d.id === nodeId) : null;
      callback(character || null);
    }
  }

  public handleZoom(scale: number) {
    this.zoomLevel = scale;
    this.updateVisualStates();
  }

  private updateVisualStates() {
    // Update node appearances
    this.nodes.selectAll<SVGCircleElement, DetectedCharacter>('circle')
      .attr('fill', d => this.getNodeColor(d.id))
      .attr('r', 20 * Math.sqrt(this.zoomLevel));

    // Update link appearances
    this.links
      .attr('stroke-width', d => Math.sqrt(d.strength) * 2 * Math.sqrt(this.zoomLevel))
      .attr('stroke-opacity', d => this.getLinkOpacity(d));

    // Update text size
    this.nodes.selectAll<SVGTextElement, DetectedCharacter>('text')
      .attr('font-size', `${12 * Math.sqrt(this.zoomLevel)}px`);
  }

  private getNodeColor(id: string): string {
    if (id === this.selectedNode) {return '#e41a1c';}
    if (id === this.hoveredNode) {return '#377eb8';}
    return '#4daf4a';
  }

  private getLinkOpacity(relationship: AnalyzedRelationship): number {
    if (!this.hoveredNode) {return 0.6;}
    return (relationship.sourceId === this.hoveredNode || relationship.targetId === this.hoveredNode) ? 1 : 0.1;
  }

  public highlightConnections(nodeId: string) {
    const connectedNodes = new Set<string>();
    this.links.data().forEach(rel => {
      if (rel.sourceId === nodeId) {connectedNodes.add(rel.targetId);}
      if (rel.targetId === nodeId) {connectedNodes.add(rel.sourceId);}
    });

    this.nodes.selectAll<SVGCircleElement, DetectedCharacter>('circle')
      .attr('opacity', d => d.id === nodeId || connectedNodes.has(d.id) ? 1 : 0.3);

    this.links
      .attr('stroke-opacity', d => 
        d.sourceId === nodeId || d.targetId === nodeId ? 1 : 0.1
      );
  }

  public resetHighlights() {
    this.nodes.selectAll<SVGCircleElement, DetectedCharacter>('circle').attr('opacity', 1);
    this.links.attr('stroke-opacity', 0.6);
  }

  public getSelectedNode(): string | null {
    return this.selectedNode;
  }

  public getHoveredNode(): string | null {
    return this.hoveredNode;
  }

  public getZoomLevel(): number {
    return this.zoomLevel;
  }
} 
