import React, { useState } from 'react';

interface Resource {
  id: string;
  title: string;
  description: string;
  link: string;
}

const InspirationalResources: React.FC = () => {
  const [resources, setResources] = useState<Resource[]>([
    {
      id: '1',
      title: 'The Power of Now',
      description: 'A guide to spiritual enlightenment.',
      link: 'https://www.example.com/power-of-now',
    },
    {
      id: '2',
      title: 'Creative Confidence',
      description: 'Unleashing the creative potential within us all.',
      link: 'https://www.example.com/creative-confidence',
    },
  ]);

  const [newResource, setNewResource] = useState<Resource>({
    id: '',
    title: '',
    description: '',
    link: '',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setNewResource({ ...newResource, [name]: value });
  };

  const handleAddResource = () => {
    if (newResource.title && newResource.link) {
      setResources([...resources, { ...newResource, id: Date.now().toString() }]);
      setNewResource({ id: '', title: '', description: '', link: '' });
    }
  };

  return (
    <div className="inspirational-resources">
      <h2>Inspirational Resources</h2>
      <input
        type="text"
        name="title"
        value={newResource.title}
        onChange={handleInputChange}
        placeholder="Resource Title"
      />
      <textarea
        name="description"
        value={newResource.description}
        onChange={handleInputChange}
        placeholder="Resource Description"
      />
      <input
        type="text"
        name="link"
        value={newResource.link}
        onChange={handleInputChange}
        placeholder="Resource Link"
      />
      <button onClick={handleAddResource}>Add Resource</button>
      <ul>
        {resources.map(resource => (
          <li key={resource.id}>
            <h3>{resource.title}</h3>
            <p>{resource.description}</p>
            <a href={resource.link} target="_blank" rel="noopener noreferrer">View Resource</a>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default InspirationalResources; 