import React from 'react';
import { CharacterNode } from '@/components/narrative/types/character';
import '@/components/narrative/ConflictResolutionAnalysis.css'; // Import the CSS file

interface Conflict {
  characterId: string;
  type: string; // e.g., 'interpersonal', 'plot', 'thematic'
  intensity: number; // Scale of conflict intensity
  resolution: boolean; // Whether the conflict has been resolved
}

interface ConflictResolutionAnalysisProps {
  characters: CharacterNode[];
  conflicts: Conflict[];
}

const ConflictResolutionAnalysis: React.FC<ConflictResolutionAnalysisProps> = ({ characters, conflicts }) => {
  // Analyze conflicts
  const conflictSummary = conflicts.map(conflict => {
    const character = characters.find(char => char.id === conflict.characterId);
    return {
      characterName: character ? character.name : 'Unknown',
      type: conflict.type,
      intensity: conflict.intensity,
      resolved: conflict.resolution ? 'Resolved' : 'Unresolved',
    };
  });

  return (
    <div className="container">
      <h2>Conflict Resolution Analysis</h2>
      <table>
        <thead>
          <tr>
            <th>Character</th>
            <th>Conflict Type</th>
            <th>Intensity</th>
            <th>Resolution Status</th>
          </tr>
        </thead>
        <tbody>
          {conflictSummary.map((conflict, index) => (
            <tr key={index}>
              <td>{conflict.characterName}</td>
              <td>{conflict.type}</td>
              <td>{conflict.intensity}</td>
              <td className={conflict.resolved === 'Resolved' ? 'resolved' : 'unresolved'}>
                {conflict.resolved}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ConflictResolutionAnalysis; 
