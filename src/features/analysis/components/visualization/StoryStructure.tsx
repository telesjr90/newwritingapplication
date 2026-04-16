import React, { useEffect, useRef } from 'react';
import { styled } from '@mui/material/styles';
import { Card } from '@/features/analysis/components/visualization/common/Card';
import { NarrativeAnalysisData } from '@/types/analysis';
import * as d3 from 'd3';

export interface StoryStructureProps {
  data: NarrativeAnalysisData;
  height?: string;
  onElementClick?: (element: {
    type: 'act' | 'scene' | 'beat';
    name: string;
    description: string;
  }) => void;
}

const StructureContainer = styled('div')({
  width: '100%',
  height: '100%',
  minHeight: '400px',
  position: 'relative',
  overflow: 'hidden',
});

interface TreeNode {
  name: string;
  description: string;
  type: 'act' | 'scene' | 'beat';
  children?: TreeNode[];
}

interface D3Node extends d3.HierarchyNode<TreeNode> {
  x: number;
  y: number;
}

interface D3Link extends d3.HierarchyLink<TreeNode> {
  source: D3Node;
  target: D3Node;
}

export const StoryStructure: React.FC<StoryStructureProps> = ({
  data,
  height = '600px',
  onElementClick,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!containerRef.current) {return;}

    // Convert the data into a hierarchical structure
    const root: TreeNode = {
      name: 'Story',
      description: 'Complete narrative structure',
      type: 'act',
      children: data.structure.acts.map((act) => ({
        name: act.name,
        description: act.description,
        type: 'act',
        children: act.scenes.map((scene) => ({
          name: scene.name,
          description: scene.description,
          type: 'scene',
          children: scene.beats.map((beat) => ({
            name: beat,
            description: beat,
            type: 'beat',
          })),
        })),
      })),
    };

    // Clear previous SVG
    if (svgRef.current) {
      svgRef.current.remove();
    }

    // Set up dimensions
    const margin = { top: 40, right: 120, bottom: 40, left: 120 };
    const width = containerRef.current.clientWidth - margin.left - margin.right;
    const containerHeight = parseInt(height, 10);
    const treeHeight = containerHeight - margin.top - margin.bottom;

    // Create SVG
    const svg = d3
      .select(containerRef.current)
      .append('svg')
      .attr('width', width + margin.left + margin.right)
      .attr('height', containerHeight)
      .attr('viewBox', [
        -margin.left,
        -margin.top,
        width + margin.left + margin.right,
        containerHeight,
      ]);

    svgRef.current = svg.node() as SVGSVGElement;

    // Create tree layout
    const tree = d3.tree<TreeNode>().size([width, treeHeight]);

    // Create hierarchy
    const hierarchy = d3.hierarchy(root);
    const treeData = tree(hierarchy);

    // Add links
    svg
      .append('g')
      .attr('fill', 'none')
      .attr('stroke', '#999')
      .attr('stroke-opacity', 0.4)
      .attr('stroke-width', 1.5)
      .selectAll('path')
      .data(treeData.links())
      .join('path')
      .attr(
        'd',
        d3
          .linkHorizontal<D3Link, D3Node>()
          .x((d) => d.y)
          .y((d) => d.x)
      );

    // Add nodes
    const node = svg
      .append('g')
      .selectAll('g')
      .data(treeData.descendants())
      .join('g')
      .attr('transform', (d: D3Node) => `translate(${d.y},${d.x})`);

    // Node circles
    node
      .append('circle')
      .attr('fill', (d: D3Node) => getColorForType(d.data.type))
      .attr('r', 6)
      .style('cursor', 'pointer')
      .on('click', (_event: MouseEvent, d: D3Node) => {
        if (onElementClick) {
          onElementClick({
            type: d.data.type,
            name: d.data.name,
            description: d.data.description,
          });
        }
      });

    // Node labels
    node
      .append('text')
      .attr('dy', '0.31em')
      .attr('x', (d: D3Node) => (d.children ? -8 : 8))
      .attr('text-anchor', (d: D3Node) => (d.children ? 'end' : 'start'))
      .text((d: D3Node) => d.data.name)
      .style('font-size', '12px')
      .style('font-family', 'sans-serif')
      .clone(true)
      .lower()
      .attr('stroke', 'white')
      .attr('stroke-width', 3);

    // Add tooltips
    node.append('title').text((d: D3Node) => d.data.description);

    return () => {
      if (svgRef.current) {
        svgRef.current.remove();
      }
    };
  }, [data, height, onElementClick]);

  return (
    <Card
      title="Story Structure"
      subtitle="Hierarchical visualization of narrative elements"
      sx={{ height }}
    >
      <StructureContainer ref={containerRef} />
    </Card>
  );
};

const getColorForType = (type: string): string => {
  const colors: Record<string, string> = {
    act: '#2196f3',
    scene: '#4caf50',
    beat: '#ff9800',
  };
  return colors[type] || '#757575';
}; 
