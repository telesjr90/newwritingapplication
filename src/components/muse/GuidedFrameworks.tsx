import React from 'react';
import { storyTemplates } from '@/components/muse/types/storyTemplates';

const GuidedFrameworks: React.FC<{ onSelectTemplate: (template: any) => void }> = ({ onSelectTemplate }) => {
  return (
    <div>
      <h2>Guided Frameworks</h2>
      <ul>
        {storyTemplates.map((template) => (
          <li key={template.id}>
            <button onClick={() => onSelectTemplate(template)}>{template.title}</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default GuidedFrameworks; 
