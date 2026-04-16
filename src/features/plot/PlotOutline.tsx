import { Input } from '@/design-system/atoms/Input/Input';
import { usePlotAnalysis } from '@/features/plots/hooks/usePlotAnalysis';
import { Act, PlotOutlineProps, PlotStructure } from '@/features/plots/types';
import { Button } from '@design-system/atoms/Button';
import { Card } from '@design-system/atoms/Card';
import React, { useState } from 'react';
import styles from './PlotOutline.module.scss';

export const PlotOutline: React.FC<PlotOutlineProps> = ({
  initialStructure,
  onSave,
  className,
}) => {
  const [structure, setStructure] = useState<PlotStructure>(
    initialStructure || {
      id: '',
      title: '',
      acts: [],
      throughlines: [],
      plotPoints: [],
      dramaticElements: [],
      analysis: {
        pacing: 0,
        tension: 0,
        coherence: 0,
        thematicStrength: 0,
      },
    }
  );

  const [selectedAct, setSelectedAct] = useState<number | null>(null);
  const [selectedScene, setSelectedScene] = useState<{ act: number; scene: number } | null>(null);

  const { analyzePlot, loading } = usePlotAnalysis(structure.id);

  const handleAddAct = () => {
    const newAct: Act = {
      name: `Act ${structure.acts.length + 1}`,
      scenes: [],
      themes: [],
      plotPoints: [],
      throughlines: [],
    };

    setStructure(prev => ({
      ...prev,
      acts: [...prev.acts, newAct],
    }));
  };

  const handleAddScene = (actIndex: number) => {
    const updatedActs = [...structure.acts];
    updatedActs[actIndex].scenes.push({
      summary: '',
      characters: [],
      location: '',
      timeframe: '',
      significance: 0,
      themes: [],
    });

    setStructure(prev => ({
      ...prev,
      acts: updatedActs,
    }));
  };

  return (
    <div
      className={`${styles.plotOutline} ${className || ''}`}
      role="region"
      aria-label="Plot Outline Editor"
    >
      <div className={styles.toolbar}>
        <h2>Plot Outline</h2>
        <Button
          variant="primary"
          onClick={handleAddAct}
          aria-label="Add new act"
          disabled={loading}
        >
          Add Act
        </Button>
      </div>

      <div className={styles.content}>
        <div className={styles.acts} role="list">
          {structure.acts.map((act, actIndex) => (
            <Card key={actIndex} className={styles.act} variant="outlined">
              <div className={styles.actHeader}>
                <Input
                  value={act.name}
                  onChange={e => {
                    const updatedActs = [...structure.acts];
                    updatedActs[actIndex].name = e.target.value;
                    setStructure(prev => ({
                      ...prev,
                      acts: updatedActs,
                    }));
                  }}
                  aria-label={`Act ${actIndex + 1} name`}
                />
                <Button
                  variant="secondary"
                  onClick={() => handleAddScene(actIndex)}
                  aria-label={`Add scene to ${act.name}`}
                  disabled={loading}
                >
                  Add Scene
                </Button>
              </div>

              <div className={styles.scenes} role="list">
                {act.scenes.map((scene, sceneIndex) => (
                  <Card
                    key={sceneIndex}
                    className={styles.scene}
                    variant="elevation"
                    {...(selectedScene?.act === actIndex &&
                      selectedScene?.scene === sceneIndex && {
                        elevation: 4,
                      })}
                    onClick={() => setSelectedScene({ act: actIndex, scene: sceneIndex })}
                  >
                    <Input
                      value={scene.summary}
                      onChange={e => {
                        const updatedActs = [...structure.acts];
                        updatedActs[actIndex].scenes[sceneIndex].summary = e.target.value;
                        setStructure(prev => ({
                          ...prev,
                          acts: updatedActs,
                        }));
                      }}
                      aria-label={`Scene ${sceneIndex + 1} summary`}
                    />
                  </Card>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};
