import memoize from 'lodash/memoize';
import { AnalysisResult, Belief, Character, Theme } from '../types/analysis';
import { Edge, GraphData, Node } from '../types/visualization';

/**
 * Transforms character data from API format to network graph format
 */
export function transformCharactersToNetworkData(characters: Character[]): GraphData {
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  // Create nodes for each character
  characters.forEach(character => {
    nodes.push({
      id: character.id,
      label: character.name,
      type: 'character',
      metadata: {
        role: character.dramaticaRole?.archetype || 'Unknown',
        function: character.dramaticaRole?.function || 'Unknown',
        throughline: character.dramaticaRole?.throughline,
      },
    });

    // Process relationships as edges
    if (character.relationships) {
      character.relationships.forEach(relationship => {
        edges.push({
          id: `${character.id}-${relationship.targetId}`,
          source: character.id,
          target: relationship.targetId,
          type: relationship.type,
          metadata: {
            strength: relationship.strength,
            description: relationship.description,
          },
        });
      });
    }
  });

  return { nodes, links: edges };
}

/**
 * Transforms theme data from API format to theme visualization format
 */
export function transformThemesToVisualizationData(themes: Theme[]): any {
  return themes.map(theme => ({
    id: theme.id,
    name: theme.name,
    description: theme.description,
    category: theme.category,
    occurrences: theme.occurrences.map(occurrence => ({
      timestamp: occurrence.timestamp,
      intensity: occurrence.intensity,
      context: occurrence.context,
      relatedElements: occurrence.relatedElements,
    })),
    relationships: theme.relationships.map(rel => ({
      themeId: rel.themeId,
      strength: rel.strength,
      type: rel.type,
    })),
    sentiment: theme.sentiment,
  }));
}

/**
 * Transforms belief data from API format to belief graph format
 */
export function transformBeliefsToGraphData(beliefs: Belief[]): any {
  const nodes: any[] = [];
  const edges: any[] = [];

  beliefs.forEach(belief => {
    nodes.push({
      id: belief.id,
      label: belief.statement,
      type: belief.type,
      confidence: belief.confidence,
      evidence: belief.evidence,
      impacts: belief.impacts,
    });

    // Add connections between beliefs
    if (belief.connections) {
      belief.connections.forEach(connection => {
        edges.push({
          source: belief.id,
          target: connection.targetId,
          type: connection.type,
          strength: connection.strength,
          evidence: connection.evidence,
        });
      });
    }
  });

  return { nodes, edges };
}

/**
 * Transform full analysis result for visualization components
 */
export function transformAnalysisForVisualization(analysis: AnalysisResult): {
  networkData: GraphData;
  themeData: any;
  beliefData: any;
} {
  return {
    networkData: transformCharactersToNetworkData(analysis.characters || []),
    themeData: transformThemesToVisualizationData(analysis.themes || []),
    beliefData: transformBeliefsToGraphData(analysis.beliefs || []),
  };
}

// Memoize expensive transformations
export const transformCharacterNetwork = memoize((data: CharacterNetworkData) => {
  // ... existing transformation code
});

export const optimizeDataForVisualization = (data: AnalysisResultData) => {
  // For large datasets, limit the number of nodes/connections
  const MAX_NODES = 100;
  const MAX_CONNECTIONS = 200;

  // Sort nodes by importance and take only the top ones
  const sortedNodes = [...data.nodes].sort((a, b) => b.importance - a.importance);
  const topNodes = sortedNodes.slice(0, MAX_NODES);

  // Filter connections to only include those between top nodes
  const topNodeIds = new Set(topNodes.map(node => node.id));
  const relevantConnections = data.connections
    .filter(conn => topNodeIds.has(conn.source) && topNodeIds.has(conn.target))
    .slice(0, MAX_CONNECTIONS);

  return {
    nodes: topNodes,
    connections: relevantConnections,
  };
};
