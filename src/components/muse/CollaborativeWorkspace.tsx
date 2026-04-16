import React, { useEffect, useState } from 'react';
import { database } from '@/components/muse/firebaseConfig';

const CollaborativeWorkspace: React.FC = () => {
  const [ideas, setIdeas] = useState([]);
  const [newIdea, setNewIdea] = useState('');
  const [notification, setNotification] = useState('');

  useEffect(() => {
    const ideasRef = database.ref('ideas');
    ideasRef.on('value', (snapshot) => {
      const ideasData = snapshot.val();
      const ideasArray = ideasData ? Object.values(ideasData) : [];
      setIdeas(ideasArray);
    });

    ideasRef.on('child_added', (snapshot) => {
      setNotification('A new idea has been added!');
      setTimeout(() => setNotification(''), 3000); // Clear notification after 3 seconds
    });

    return () => ideasRef.off(); // Cleanup listener on unmount
  }, []);

  const handleAddIdea = () => {
    if (newIdea.trim()) {
      const idea = { text: newIdea, createdAt: Date.now() };
      database.ref('ideas').push(idea); // Push new idea to Firebase
      setNewIdea('');
    }
  };

  return (
    <div>
      <h2>Collaborative Workspace</h2>
      <input
        type="text"
        value={newIdea}
        onChange={(e) => setNewIdea(e.target.value)}
        placeholder="Add a new idea..."
      />
      <button onClick={handleAddIdea}>Add Idea</button>
      <ul>
        {ideas.map((idea, index) => (
          <li key={index}>{idea.text}</li>
        ))}
      </ul>
      {notification && <div>{notification}</div>}
    </div>
  );
};

export default CollaborativeWorkspace; 
