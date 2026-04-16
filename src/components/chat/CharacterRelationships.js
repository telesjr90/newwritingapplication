'use strict';
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, '__esModule', { value: true });
exports.CharacterRelationships = void 0;
const react_1 = __importDefault(require('react'));
const react_force_graph_1 = require('react-force-graph');
const framer_motion_1 = require('framer-motion');
const CharacterRelationships = ({ characters, onCharacterSelect }) => {
  // Create graph data without useMemo for now to fix the React import error
  const graphData = {
    nodes: characters.map(char => ({
      id: char.id,
      name: char.name,
      val: 1, // Size of node
    })),
    links: characters.flatMap(char =>
      (char.relationships || []).map(rel => ({
        source: char.id,
        target: rel.characterId,
        value: rel.strength, // Use actual relationship strength
      }))
    ),
  };
  return (
    <framer_motion_1.motion.div
      className="w-full h-[400px] bg-gray-50 rounded-lg overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <react_force_graph_1.ForceGraph2D
        graphData={graphData}
        nodeLabel="name"
        nodeColor={() => '#4B5563'} // Tailwind gray-600
        linkColor={() => '#9CA3AF'} // Tailwind gray-400
        nodeRelSize={6}
        linkWidth={1}
        onNodeClick={node => {
          const character = characters.find(c => c.id === node.id);
          if (character && onCharacterSelect) {
            onCharacterSelect(character);
          }
        }}
        width={600}
        height={400}
      />
    </framer_motion_1.motion.div>
  );
};
exports.CharacterRelationships = CharacterRelationships;
