import React, { useState, useEffect } from 'react';
import { database } from '@/components/muse/firebaseConfig';
import { StoryOutline } from '@/components/muse/types/storyOutline';
import GuidedFrameworks from '@/components/muse/GuidedFrameworks';
import FeedbackDisplay from '@/components/muse/FeedbackDisplay';
import { analyzeOutline } from '@/components/muse/utils/feedback';
import { exportToPDF, exportToWord, exportToPlainText } from '@/components/muse/utils/export';

const StoryOutlineBuilder: React.FC = () => {
  const [title, setTitle] = useState('');
  const [acts, setActs] = useState<{ id: string; title: string; scenes: { id: string; title: string; description: string }[] }[]>([]);
  const [feedback, setFeedback] = useState<string[]>([]);

  useEffect(() => {
    const outline: StoryOutline = { id: Date.now().toString(), title, acts };
    const feedbackMessages = analyzeOutline(outline);
    setFeedback(feedbackMessages);
  }, [title, acts]);

  const handleAddAct = () => {
    const newAct = { id: Date.now().toString(), title: '', scenes: [] };
    setActs([...acts, newAct]);
  };

  const handleSelectTemplate = (template: any) => {
    setTitle(template.title);
    const newActs = template.acts.map(act => ({
      id: act.title,
      title: act.title,
      scenes: act.scenes.map(scene => ({ id: scene.title, title: scene.title, description: scene.description })),
    }));
    setActs(newActs);
  };

  const handleSaveOutline = () => {
    const outline: StoryOutline = { id: Date.now().toString(), title, acts };
    database.ref('storyOutlines').push(outline);
    setTitle('');
    setActs([]);
  };

  const handleExport = (format: string) => {
    const outline: StoryOutline = { id: Date.now().toString(), title, acts };
    if (format === 'pdf') {
      exportToPDF(outline);
    } else if (format === 'word') {
      exportToWord(outline);
    } else if (format === 'text') {
      exportToPlainText(outline);
    }
  };

  return (
    <div>
      <h2>Story Outline Builder</h2>
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Story Title"
      />
      <button onClick={handleAddAct}>Add Act</button>
      <button onClick={handleSaveOutline}>Save Outline</button>
      <GuidedFrameworks onSelectTemplate={handleSelectTemplate} />
      <FeedbackDisplay feedback={feedback} />
      <div>
        <h3>Export Options</h3>
        <button onClick={() => handleExport('pdf')}>Export as PDF</button>
        <button onClick={() => handleExport('word')}>Export as Word</button>
        <button onClick={() => handleExport('text')}>Export as Plain Text</button>
      </div>
      <ul>
        {acts.map((act) => (
          <li key={act.id}>
            <input
              type="text"
              value={act.title}
              onChange={(e) => setActs(acts.map(a => a.id === act.id ? { ...a, title: e.target.value } : a))}
              placeholder="Act Title"
            />
            <button onClick={() => handleAddScene(act.id)}>Add Scene</button>
            <ul>
              {act.scenes.map((scene) => (
                <li key={scene.id}>
                  <input
                    type="text"
                    value={scene.title}
                    onChange={(e) => setActs(acts.map(a => a.id === act.id ? { ...a, scenes: a.scenes.map(s => s.id === scene.id ? { ...s, title: e.target.value } : s) } : a))}
                    placeholder="Scene Title"
                  />
                  <textarea
                    value={scene.description}
                    onChange={(e) => setActs(acts.map(a => a.id === act.id ? { ...a, scenes: a.scenes.map(s => s.id === scene.id ? { ...s, description: e.target.value } : s) } : a))}
                    placeholder="Scene Description"
                  />
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default StoryOutlineBuilder; 
