import React, { useState } from 'react';
import styles from './HelpPage.module.scss';

interface Topic {
  id: string;
  title: string;
  category: string;
  content: string;
  relatedTopics: string[];
}

interface Category {
  id: string;
  title: string;
  topics: string[];
}

const HelpPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<string>('getting-started');

  // Sample categories and topics data
  const categories: Category[] = [
    {
      id: 'getting-started',
      title: 'Getting Started',
      topics: ['getting-started', 'interface-overview', 'keyboard-shortcuts'],
    },
    {
      id: 'writing',
      title: 'Writing',
      topics: ['editor-basics', 'formatting', 'autosave'],
    },
    {
      id: 'planning',
      title: 'Planning',
      topics: ['plot-outline', 'character-development', 'world-building'],
    },
    {
      id: 'analysis',
      title: 'Analysis',
      topics: ['story-analysis', 'writing-style', 'suggestions'],
    },
  ];

  const topics: Record<string, Topic> = {
    'getting-started': {
      id: 'getting-started',
      title: 'Getting Started with the Writing Assistant',
      category: 'getting-started',
      content: `
Welcome to the Writing Assistant! This guide will help you get started with the application and make the most of its features.

## Quick Start

1. Create a new project or open an existing one
2. Navigate through the sidebar to access different tools
3. Start writing in the editor

## Key Features

- Distraction-free writing environment
- Powerful planning tools
- Real-time analysis and suggestions
- Automatic saving

## Basic Navigation

The interface is divided into three main sections:
- Left sidebar for navigation
- Main content area for writing and editing
- Right panel for analysis and additional information

### Tips for New Users

<div class="tip">
  <strong>Pro Tip</strong>
  Use keyboard shortcuts to navigate quickly between different sections of the application.
</div>

<div class="note">
  <strong>Note</strong>
  Your work is automatically saved as you write, so you never have to worry about losing progress.
</div>
      `,
      relatedTopics: ['interface-overview', 'keyboard-shortcuts', 'editor-basics'],
    },
    'interface-overview': {
      id: 'interface-overview',
      title: 'Interface Overview',
      category: 'getting-started',
      content: `
Learn about the main components of the Writing Assistant interface.

## Main Components

### Sidebar Navigation
The sidebar provides quick access to all major features:
- Project dashboard
- Editor
- Character profiles
- Plot outline
- Settings

### Editor
The main writing area features:
- Rich text formatting
- Multiple view modes
- Focus mode
- Real-time word count

### Analysis Panel
Access writing insights:
- Story structure analysis
- Character development tracking
- Writing style suggestions

<div class="warning">
  <strong>Important</strong>
  Some features may require a stable internet connection to function properly.
</div>
      `,
      relatedTopics: ['getting-started', 'keyboard-shortcuts'],
    },
    'keyboard-shortcuts': {
      id: 'keyboard-shortcuts',
      title: 'Keyboard Shortcuts',
      category: 'getting-started',
      content: `
Master the keyboard shortcuts to boost your productivity.

## Global Shortcuts

- \`Ctrl + N\`: New project
- \`Ctrl + O\`: Open project
- \`Ctrl + S\`: Save
- \`Ctrl + ,\`: Settings
- \`Ctrl + /\`: Toggle help

## Editor Shortcuts

- \`Ctrl + B\`: Bold
- \`Ctrl + I\`: Italic
- \`Ctrl + U\`: Underline
- \`Ctrl + Z\`: Undo
- \`Ctrl + Y\`: Redo

<div class="tip">
  <strong>Pro Tip</strong>
  You can customize keyboard shortcuts in the Settings menu.
</div>
      `,
      relatedTopics: ['getting-started', 'interface-overview'],
    },
  };

  const filteredTopics = Object.values(topics).filter(
    topic =>
      topic.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      topic.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const currentTopic = topics[selectedTopic];

  return (
    <div className={styles.helpPage}>
      <div className={styles.header}>
        <h1>Help & Documentation</h1>
      </div>

      <div className={styles.content}>
        <div className={styles.sidebar}>
          <div className={styles.searchBar}>
            <span className={styles.searchIcon}>🔍</span>
            <input
              type="text"
              placeholder="Search help topics..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>

          <div className={styles.categories}>
            {categories.map(category => (
              <div key={category.id} className={styles.category}>
                <h3>{category.title}</h3>
                <div className={styles.topicList}>
                  {category.topics.map(topicId => {
                    const topic = topics[topicId];
                    return topic ? (
                      <div
                        key={topic.id}
                        className={`${styles.topicItem} ${
                          selectedTopic === topic.id ? styles.active : ''
                        }`}
                        onClick={() => setSelectedTopic(topic.id)}
                      >
                        {topic.title}
                      </div>
                    ) : null;
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.mainContent}>
          {currentTopic && (
            <article className={styles.article}>
              <h2>{currentTopic.title}</h2>
              <div dangerouslySetInnerHTML={{ __html: currentTopic.content }} />

              {currentTopic.relatedTopics.length > 0 && (
                <div className={styles.relatedTopics}>
                  <h4>Related Topics</h4>
                  <ul>
                    {currentTopic.relatedTopics.map(topicId => {
                      const topic = topics[topicId];
                      return topic ? (
                        <li key={topic.id}>
                          <a onClick={() => setSelectedTopic(topic.id)}>{topic.title}</a>
                        </li>
                      ) : null;
                    })}
                  </ul>
                </div>
              )}
            </article>
          )}
        </div>
      </div>
    </div>
  );
};

export default HelpPage;
