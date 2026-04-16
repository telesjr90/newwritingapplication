import React, { useState } from 'react';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { Input } from '@/design-system/atoms/Input/Input';
import { Select, SelectOption } from '../common/Select';
import styles from './WorldBuilder.module.scss';

interface WorldElement {
  id: string;
  name: string;
  description: string;
  type: 'location' | 'culture' | 'magic' | 'technology' | 'history';
  connections: string[];
  parent?: string;
}

interface WorldBuilderProps {
  initialDomains?: WorldElement[];
  onSave?: (domains: WorldElement[]) => void;
  className?: string;
}

const ELEMENT_TYPES = ['location', 'culture', 'magic', 'technology', 'history'] as const;

const elementTypeOptions: SelectOption[] = ELEMENT_TYPES.map(type => ({
  value: type,
  label: type.charAt(0).toUpperCase() + type.slice(1),
}));

export const WorldBuilder: React.FC<WorldBuilderProps> = ({
  initialDomains = [],
  onSave,
  className,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('locations');
  const [elements, setElements] = useState<WorldElement[]>(initialDomains);
  const [selectedElement, setSelectedElement] = useState<WorldElement | null>(null);

  const handleAddElement = (): void => {
    const newElement: WorldElement = {
      id: Date.now().toString(),
      name: 'New Element',
      description: '',
      type: 'location',
      connections: [],
    };
    setElements([...elements, newElement]);
    setSelectedElement(newElement);
    onSave?.([...elements, newElement]);
  };

  const handleUpdateElement = (updatedElement: WorldElement): void => {
    const updatedElements = elements.map(el => (el.id === updatedElement.id ? updatedElement : el));
    setElements(updatedElements);
    setSelectedElement(updatedElement);
    onSave?.(updatedElements);
  };

  const handleDeleteElement = (elementId: string): void => {
    const filteredElements = elements.filter(el => el.id !== elementId);
    setElements(filteredElements);
    if (selectedElement?.id === elementId) {
      setSelectedElement(null);
    }
    onSave?.(filteredElements);
  };

  const handleLinkElements = (sourceId: string, targetId: string): void => {
    const updatedElements = elements.map(el => {
      if (el.id === sourceId && !el.connections.includes(targetId)) {
        return {
          ...el,
          connections: [...el.connections, targetId],
        };
      }
      return el;
    });
    setElements(updatedElements);
    onSave?.(updatedElements);
  };

  return (
    <div
      className={`${styles.worldBuilder} ${className || ''}`}
      role="region"
      aria-label="World Builder Editor"
    >
      <div className={styles.toolbar}>
        <h2>World Builder</h2>
        <Button variant="primary" onClick={handleAddElement} aria-label="Add new world element">
          Add Element
        </Button>
      </div>

      <div className={styles.content}>
        <div className={styles.sidebar}>
          <Select
            value={selectedCategory}
            onChange={setSelectedCategory}
            options={elementTypeOptions}
            aria-label="Select element category"
          />

          <div className={styles.elementList} role="list">
            {elements
              .filter(el => el.type === selectedCategory)
              .map(element => (
                <Card
                  key={element.id}
                  className={styles.elementCard}
                  variant="elevation"
                  {...(selectedElement?.id === element.id && {
                    elevation: 4,
                  })}
                  onClick={() => setSelectedElement(element)}
                >
                  <div className={styles.elementHeader}>
                    <Input
                      value={element.name}
                      onChange={e =>
                        handleUpdateElement({
                          ...element,
                          name: e.target.value,
                        })
                      }
                      aria-label={`Element name: ${element.name}`}
                    />
                    <Button
                      variant="outline"
                      onClick={e => {
                        e.stopPropagation();
                        handleDeleteElement(element.id);
                      }}
                      aria-label={`Delete element: ${element.name}`}
                    >
                      Delete
                    </Button>
                  </div>
                </Card>
              ))}
          </div>
        </div>

        {selectedElement && (
          <Card className={styles.details} variant="outlined">
            <h3>Element Details</h3>
            <div className={styles.detailsForm}>
              <div className={styles.field}>
                <label htmlFor="elementType">Type</label>
                <Select
                  id="elementType"
                  value={selectedElement.type}
                  onChange={value =>
                    handleUpdateElement({
                      ...selectedElement,
                      type: value as WorldElement['type'],
                    })
                  }
                  options={elementTypeOptions}
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="elementDescription">Description</label>
                <Input
                  id="elementDescription"
                  value={selectedElement.description}
                  onChange={e =>
                    handleUpdateElement({
                      ...selectedElement,
                      description: e.target.value,
                    })
                  }
                  fullWidth
                />
              </div>

              <div className={styles.field}>
                <label>Connections</label>
                <div className={styles.connections}>
                  {elements
                    .filter(el => el.id !== selectedElement.id)
                    .map(element => (
                      <Button
                        key={element.id}
                        variant={
                          selectedElement.connections.includes(element.id) ? 'primary' : 'secondary'
                        }
                        onClick={() => handleLinkElements(selectedElement.id, element.id)}
                        aria-label={`${
                          selectedElement.connections.includes(element.id) ? 'Remove' : 'Add'
                        } connection to ${element.name}`}
                      >
                        {element.name}
                      </Button>
                    ))}
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

