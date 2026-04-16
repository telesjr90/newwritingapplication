import React from 'react';
import { Character } from '@/components/core/types/characters';
import { MetricCard } from '@/components/core/common/MetricCard';
import { Tab } from '@/components/core/common/Tab';
import { TabPanel } from '@/components/core/common/TabPanel';
import styles from 'CharacterSheet.module.scss';

export interface CharacterSheetProps {
  character: Character;
  onSave: (character: Character) => void;
  onClose?: () => void;
  className?: string;
}

interface TabData {
  id: string;
  label: string;
  content: React.ReactNode;
}

export const CharacterSheet: React.FC<CharacterSheetProps> = ({
  character,
  onSave,
  onClose,
  className
}) => {
  const [activeTab, setActiveTab] = React.useState('basic');
  const [editedCharacter, setEditedCharacter] = React.useState(character);
  const [isDirty, setIsDirty] = React.useState(false);

  const handleChange = (field: keyof Character, value: any) => {
    setEditedCharacter(prev => ({
      ...prev,
      [field]: value
    }));
    setIsDirty(true);
  };

  const handleSave = () => {
    onSave(editedCharacter);
    setIsDirty(false);
  };

  const tabs: TabData[] = [
    {
      id: 'basic',
      label: 'Basic Info',
      content: (
        <div className={styles.basicInfo}>
          <div className={styles.formGroup}>
            <label htmlFor="name">Name</label>
            <input
              id="name"
              type="text"
              value={editedCharacter.name}
              onChange={e => handleChange('name', e.target.value)}
              className={styles.input}
            />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              value={editedCharacter.description}
              onChange={e => handleChange('description', e.target.value)}
              className={styles.textarea}
            />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="type">Type</label>
            <select
              id="type"
              value={editedCharacter.type}
              onChange={e => handleChange('type', e.target.value)}
              className={styles.select}
            >
              <option value="Protagonist">Protagonist</option>
              <option value="Antagonist">Antagonist</option>
              <option value="Guardian">Guardian</option>
              <option value="Contagonist">Contagonist</option>
              <option value="Reason">Reason</option>
              <option value="Emotion">Emotion</option>
              <option value="Sidekick">Sidekick</option>
              <option value="Skeptic">Skeptic</option>
              <option value="Supporting">Supporting</option>
            </select>
          </div>
        </div>
      )
    },
    {
      id: 'traits',
      label: 'Traits',
      content: (
        <div className={styles.traits}>
          {editedCharacter.traits.map((trait, index) => (
            <MetricCard
              key={index}
              label={trait.name}
              value={trait.value}
              trend={trait.development.endValue - trait.development.startValue}
            />
          ))}
        </div>
      )
    },
    {
      id: 'arc',
      label: 'Character Arc',
      content: (
        <div className={styles.arc}>
          {editedCharacter.arc.stages.map((stage, index) => (
            <div key={index} className={styles.arcStage}>
              <h3>{stage.name}</h3>
              <p>{stage.description}</p>
              <div className={styles.goals}>
                <h4>Goals</h4>
                <ul>
                  {stage.goals.map((goal, i) => (
                    <li key={i}>{goal}</li>
                  ))}
                </ul>
              </div>
              <div className={styles.conflicts}>
                <h4>Conflicts</h4>
                <ul>
                  {stage.conflicts.map((conflict, i) => (
                    <li key={i}>{conflict}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )
    }
  ];

  return (
    <div className={styles.characterSheet}>
      <div className={styles.header}>
        <h2>Character Sheet</h2>
        <div className={styles.actions}>
          <button
            onClick={handleSave}
            disabled={!isDirty}
            className={styles.saveButton}
          >
            Save
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className={styles.closeButton}
            >
              Close
            </button>
          )}
        </div>
      </div>

      <div className={styles.tabs}>
        {tabs.map(tab => (
          <Tab
            key={tab.id}
            selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </Tab>
        ))}
      </div>

      {tabs.map(tab => (
        <TabPanel
          key={tab.id}
          hidden={activeTab !== tab.id}
          id={`panel-${tab.id}`}
          aria-labelledby={`tab-${tab.id}`}
        >
          {tab.content}
        </TabPanel>
      ))}
    </div>
  );
};
