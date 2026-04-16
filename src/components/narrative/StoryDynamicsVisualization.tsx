import React from 'react';
import { Line } from 'react-chartjs-2';
import { Bar } from 'react-chartjs-2';
import { CharacterNode } from '@/components/narrative/types/character';

interface StoryDynamicsProps {
  characters: CharacterNode[];
  plotPoints: any[]; // Define the structure for plot points
}

const StoryDynamicsVisualization: React.FC<StoryDynamicsProps> = ({ characters, plotPoints }) => {
  // Prepare data for emotional arcs
  const emotionalData = {
    labels: plotPoints.map(point => point.time), // Assuming plot points have a time attribute
    datasets: characters.map(character => ({
      label: character.name,
      data: character.emotionalArc, // Assuming each character has an emotional arc
      borderColor: character.color,
      fill: false,
    })),
  };

  // Prepare data for character interactions
  const interactionData = {
    labels: characters.map(character => character.name),
    datasets: [{
      label: 'Interactions',
      data: characters.map(character => character.interactions.length), // Assuming interactions are stored
      backgroundColor: 'rgba(75, 192, 192, 0.2)',
      borderColor: 'rgba(75, 192, 192, 1)',
      borderWidth: 1,
    }],
  };

  return (
    <div>
      <h2>Story Dynamics Visualization</h2>
      <div>
        <h3>Emotional Arcs</h3>
        <Line data={emotionalData} />
      </div>
      <div>
        <h3>Character Interactions</h3>
        <Bar data={interactionData} />
      </div>
    </div>
  );
};

export default StoryDynamicsVisualization; 
