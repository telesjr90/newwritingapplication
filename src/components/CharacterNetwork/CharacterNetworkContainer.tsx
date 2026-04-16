import {
  Box,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Slider,
  Stack,
  Switch,
  Typography,
} from '@mui/material';
import React, { useCallback, useEffect, useState } from 'react';
import type { GraphData, GraphNode } from 'src/types/analysis';
import { CharacterNetworkVisualization } from './CharacterNetworkVisualization';

interface CharacterNetworkContainerProps {
  data: GraphData;
  onNodeSelect?: (node: GraphNode) => void;
}

type FilterType = 'all' | 'protagonist' | 'antagonist' | 'supporting';
type RelationshipStrength = 'all' | 'strong' | 'weak';

export const CharacterNetworkContainer: React.FC<CharacterNetworkContainerProps> = ({
  data,
  onNodeSelect,
}) => {
  const [filteredData, setFilteredData] = useState<GraphData>(data);
  const [characterFilter, setCharacterFilter] = useState<FilterType>('all');
  const [relationshipStrength, setRelationshipStrength] = useState<RelationshipStrength>('all');
  const [showLabels, setShowLabels] = useState(true);
  const [minConnections, setMinConnections] = useState(0);

  // Filter the graph data based on current settings
  const filterData = useCallback(() => {
    let nodes = [...data.nodes];
    let links = [...data.links];

    // Filter by character type
    if (characterFilter !== 'all') {
      nodes = nodes.filter(node => node.type === characterFilter);
      links = links.filter(
        link => nodes.find(n => n.id === link.source) && nodes.find(n => n.id === link.target)
      );
    }

    // Filter by relationship strength
    if (relationshipStrength !== 'all') {
      const threshold = relationshipStrength === 'strong' ? 0.5 : 0;
      links = links.filter(link => {
        if (relationshipStrength === 'strong') {
          return link.value >= threshold;
        }
        return link.value < threshold;
      });

      // Keep only nodes that have remaining connections
      const connectedNodeIds = new Set([...links.map(l => l.source), ...links.map(l => l.target)]);
      nodes = nodes.filter(node => connectedNodeIds.has(node.id));
    }

    // Filter by minimum connections
    if (minConnections > 0) {
      const nodeConnections = new Map<string, number>();
      links.forEach(link => {
        nodeConnections.set(
          link.source as string,
          (nodeConnections.get(link.source as string) || 0) + 1
        );
        nodeConnections.set(
          link.target as string,
          (nodeConnections.get(link.target as string) || 0) + 1
        );
      });

      nodes = nodes.filter(node => (nodeConnections.get(node.id) || 0) >= minConnections);
      links = links.filter(
        link => nodes.find(n => n.id === link.source) && nodes.find(n => n.id === link.target)
      );
    }

    setFilteredData({ nodes, links });
  }, [data, characterFilter, relationshipStrength, minConnections]);

  // Update filtered data when filters change
  useEffect(() => {
    filterData();
  }, [filterData]);

  const handleNodeClick = useCallback(
    (node: GraphNode) => {
      onNodeSelect?.(node);
    },
    [onNodeSelect]
  );

  return (
    <Box sx={{ display: 'flex', gap: 2, height: '100%' }}>
      <Paper elevation={3} sx={{ p: 2, minWidth: 250 }}>
        <Stack spacing={3}>
          <Typography variant="h6">Network Controls</Typography>

          <FormControl fullWidth>
            <InputLabel>Character Filter</InputLabel>
            <Select
              value={characterFilter}
              label="Character Filter"
              onChange={e => setCharacterFilter(e.target.value as FilterType)}
            >
              <MenuItem value="all">All Characters</MenuItem>
              <MenuItem value="protagonist">Protagonists</MenuItem>
              <MenuItem value="antagonist">Antagonists</MenuItem>
              <MenuItem value="supporting">Supporting Characters</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel>Relationship Strength</InputLabel>
            <Select
              value={relationshipStrength}
              label="Relationship Strength"
              onChange={e => setRelationshipStrength(e.target.value as RelationshipStrength)}
            >
              <MenuItem value="all">All Relationships</MenuItem>
              <MenuItem value="strong">Strong Relationships</MenuItem>
              <MenuItem value="weak">Weak Relationships</MenuItem>
            </Select>
          </FormControl>

          <Box>
            <Typography gutterBottom>Minimum Connections</Typography>
            <Slider
              value={minConnections}
              onChange={(_, value) => setMinConnections(value as number)}
              min={0}
              max={10}
              marks
              valueLabelDisplay="auto"
            />
          </Box>

          <FormControlLabel
            control={
              <Switch checked={showLabels} onChange={e => setShowLabels(e.target.checked)} />
            }
            label="Show Labels"
          />

          <Typography variant="body2" color="text.secondary">
            Nodes: {filteredData.nodes.length}
            <br />
            Connections: {filteredData.links.length}
          </Typography>
        </Stack>
      </Paper>

      <Box sx={{ flexGrow: 1, height: '100%' }}>
        <CharacterNetworkVisualization
          data={filteredData}
          onNodeClick={handleNodeClick}
          width={800}
          height={600}
        />
      </Box>
    </Box>
  );
};
