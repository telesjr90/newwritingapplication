import React, { useEffect, useState } from 'react';
import { database } from '@/components/muse/firebaseConfig';

interface Idea {
  id: string;
  text: string;
  tags: string[];
  versions: { text: string; tags: string[] }[];
  comments: { user: string; text: string }[]; // Track comments
}

const IdeaGenerationTools: React.FC = () => {
  const [idea, setIdea] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');
  const [ideasList, setIdeasList] = useState<Idea[]>([]);
  const [filterTag, setFilterTag] = useState('');
  const [newComment, setNewComment] = useState('');
  const [currentUser, setCurrentUser] = useState('User1'); // Simulate a user

  useEffect(() => {
    const ideasRef = database.ref('ideas');
    ideasRef.on('value', (snapshot) => {
      const ideasData = snapshot.val();
      const ideasArray = ideasData ? Object.values(ideasData) : [];
      setIdeasList(ideasArray);
    });

    return () => ideasRef.off(); // Cleanup listener on unmount
  }, []);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setIdea(event.target.value);
  };

  const handleTagChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setNewTag(event.target.value);
  };

  const handleFilterChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFilterTag(event.target.value);
  };

  const handleCommentChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setNewComment(event.target.value);
  };

  const handleAddTag = () => {
    if (newTag.trim() && !tags.includes(newTag)) {
      setTags([...tags, newTag]);
      setNewTag('');
    }
  };

  const handleAddIdea = () => {
    if (idea.trim()) {
      const newIdea: Idea = { 
        id: Date.now().toString(), 
        text: idea, 
        tags, 
        versions: [{ text: idea, tags }], 
        comments: [] 
      };
      database.ref('ideas').push(newIdea); // Push new idea to Firebase
      setIdea('');
      setTags([]);
    }
  };

  const handleAddComment = (id: string) => {
    const ideaToComment = ideasList.find(item => item.id === id);
    if (ideaToComment && newComment.trim()) {
      const updatedComments = [...ideaToComment.comments, { user: currentUser, text: newComment }];
      database.ref(`ideas/${id}`).set({ ...ideaToComment, comments: updatedComments }); // Update Firebase with new comment
      setNewComment('');
    }
  };

  const filteredIdeas = ideasList.filter(item => 
    item.tags.some(tag => tag.toLowerCase().includes(filterTag.toLowerCase()))
  );

  return (
    <div className="idea-generation-tools">
      <h2>Idea Generation Tools</h2>
      <input
        type="text"
        value={idea}
        onChange={handleInputChange}
        placeholder="Enter your idea..."
      />
      <input
        type="text"
        value={newTag}
        onChange={handleTagChange}
        placeholder="Add a tag..."
      />
      <button onClick={handleAddTag}>Add Tag</button>
      <button onClick={handleAddIdea}>Add Idea</button>
      <input
        type="text"
        value={filterTag}
        onChange={handleFilterChange}
        placeholder="Filter by tag..."
      />
      <ul>
        {filteredIdeas.map((item, index) => (
          <li key={index}>
            {item.text} <span>{item.tags.join(', ')}</span>
            <div>
              <h4>Comments</h4>
              {item.comments.map((comment, commentIndex) => (
                <p key={commentIndex}><strong>{comment.user}:</strong> {comment.text}</p>
              ))}
              <input
                type="text"
                value={newComment}
                onChange={handleCommentChange}
                placeholder="Add a comment..."
              />
              <button onClick={() => handleAddComment(item.id)}>Add Comment</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default IdeaGenerationTools; 
