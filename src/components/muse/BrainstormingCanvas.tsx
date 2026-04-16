import React, { useState } from 'react';
import '@/components/muse/BrainstormingCanvas.css'; // Import CSS for styling

interface Idea {
  id: string;
  text: string;
  x: number; // X position on the canvas
  y: number; // Y position on the canvas
}

const BrainstormingCanvas: React.FC = () => {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [newIdeaText, setNewIdeaText] = useState('');

  const handleAddIdea = () => {
    if (newIdeaText.trim()) {
      const newIdea: Idea = {
        id: Date.now().toString(),
        text: newIdeaText,
        x: Math.random() * 800, // Random X position
        y: Math.random() * 600, // Random Y position
      };
      setIdeas([...ideas, newIdea]);
      setNewIdeaText('');
    }
  };

  const handleDragEnd = (e: React.DragEvent<HTMLDivElement>, id: string) => {
    const updatedIdeas = ideas.map(idea => {
      if (idea.id === id) {
        return { ...idea, x: e.clientX, y: e.clientY };
      }
      return idea;
    });
    setIdeas(updatedIdeas);
  };

  return (
    <div className="brainstorming-canvas">
      <h2>Brainstorming Canvas</h2>
      <input
        type="text"
        value={newIdeaText}
        onChange={(e) => setNewIdeaText(e.target.value)}
        placeholder="Enter your idea..."
      />
      <button onClick={handleAddIdea}>Add Idea</button>
      <div className="canvas">
        {ideas.map(idea => (
          <div
            key={idea.id}
            className="idea"
            draggable
            onDragEnd={(e) => handleDragEnd(e, idea.id)}
            style={{ left: idea.x, top: idea.y }}
          >
            {idea.text}
          </div>
        ))}
      </div>
    </div>
  );
};

export default BrainstormingCanvas; 