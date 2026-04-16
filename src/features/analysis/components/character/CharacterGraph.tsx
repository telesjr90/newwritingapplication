import { Box, useTheme } from '@mui/material';
import { useCallback, useEffect, useRef } from 'react';
import { ForceGraph2D } from 'react-force-graph';
import { Character, Relationship } from '@/features/analysis/components/character/types';

interface CharacterGraphProps {
  characters: Character[];
  relationships: Relationship[];
  selectedCharacterId?: string;
}

interface GraphNode {
  id: string;
  name: string;
  role: string;
  val: number; // node size
  color: string;
}

interface GraphLink {
  source: string;
  target: string;
  value: number; // link strength
  type: string;
}

const CharacterGraph = ({
  characters,
  relationships,
  selectedCharacterId,
}: CharacterGraphProps) => {
  const theme = useTheme();
  const graphRef = useRef<any>();

  // Convert data to graph format
  const graphData = useCallback(() => {
    const nodes: GraphNode[] = characters.map(char => ({
      id: char.id,
      name: char.name,
      role: char.role,
      val: 1,
      color:
        char.id === selectedCharacterId
          ? theme.palette.primary.main
          : theme.palette.text.primary,
    }));

    const links: GraphLink[] = relationships.map(rel => ({
      source: rel.source,
      target: rel.target,
      value: rel.strength,
      type: rel.type,
    }));

    return { nodes, links };
  }, [characters, relationships, selectedCharacterId, theme]);

  // Handle node click
  const handleNodeClick = useCallback((node: GraphNode) => {
    const distance = 40;
    const distRatio = 1 + distance / Math.hypot(node.x!, node.y!, node.z || 0);

    if (graphRef.current) {
      graphRef.current.centerAt(node.x! * distRatio, node.y! * distRatio, 1000);
      graphRef.current.zoom(2, 1000);
    }
  }, []);

  // Update graph on data changes
  useEffect(() => {
    if (graphRef.current) {
      const { nodes, links } = graphData();
      graphRef.current.graphData({ nodes, links });
    }
  }, [graphData]);

  return (
    <Box
      sx={{
        height: 400,
        border: 1,
        borderColor: 'divider',
        borderRadius: 1,
        overflow: 'hidden',
      }}
    >
      <ForceGraph2D
        ref={graphRef}
        graphData={graphData()}
        nodeLabel="name"
        nodeColor="color"
        nodeVal="val"
        linkWidth={link => (link as GraphLink).value}
        linkLabel={link => (link as GraphLink).type}
        onNodeClick={handleNodeClick}
        linkDirectionalParticles={2}
        linkDirectionalParticleWidth={2}
        d3VelocityDecay={0.3}
        cooldownTicks={100}
        nodeCanvasObject={(node, ctx, globalScale) => {
          const label = (node as GraphNode).name;
          const fontSize = 12 / globalScale;
          ctx.font = `${fontSize}px Sans-Serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = (node as GraphNode).color;
          ctx.fillText(label, node.x!, node.y!);
        }}
      />
    </Box>
  );
};

export default CharacterGraph;
