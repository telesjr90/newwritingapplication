import { PlotPointModal } from '@/features/plot/components/Timeline/PlotPointModal';
import { PlotTimeline } from '@/features/plot/components/Timeline/PlotTimeline';
import { PlotPoint } from '@/features/plot/types/plot.types';
import * as React from 'react';
import styles from './TimelinePage.module.scss';

export const TimelinePage: React.FC = () => {
  const [plotPoints, setPlotPoints] = React.useState<PlotPoint[]>([
    {
      id: '1',
      title: 'Body Discovery',
      description: 'Detective John Smith discovers the first victim at Riverside Park.',
      chapter: 1,
      type: 'PLOT_POINT',
      characters: ['John Smith', 'Sarah Johnson'],
      location: 'Riverside Park',
      impact: 'major',
      timeframe: '2023-10-15 05:30',
      sequence: 1,
      status: 'final',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '2',
      title: 'Initial Investigation',
      description: 'Forensics team arrives and begins processing the crime scene.',
      chapter: 1,
      type: 'RISING_ACTION',
      characters: ['Sarah Johnson', 'Forensics Team'],
      location: 'Riverside Park',
      impact: 'minor',
      timeframe: '2023-10-15 07:00',
      sequence: 2,
      status: 'final',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '3',
      title: 'Suspect Connection',
      description: 'Sarah discovers a connection between the victim and Viktor Petrov.',
      chapter: 2,
      type: 'PLOT_POINT',
      characters: ['Sarah Johnson', 'Viktor Petrov'],
      location: 'Police Station',
      impact: 'major',
      timeframe: '2023-10-16 14:30',
      sequence: 3,
      status: 'final',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ]);

  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [selectedPlotPoint, setSelectedPlotPoint] = React.useState<PlotPoint | undefined>(
    undefined
  );

  const handlePointClick = (point: PlotPoint) => {
    setSelectedPlotPoint(point);
    setIsModalOpen(true);
  };

  const handleAddPoint = () => {
    setSelectedPlotPoint(undefined);
    setIsModalOpen(true);
  };

  const handleSavePlotPoint = (plotPoint: PlotPoint) => {
    if (selectedPlotPoint) {
      // Edit existing point
      setPlotPoints(prev => prev.map(p => (p.id === plotPoint.id ? plotPoint : p)));
    } else {
      // Add new point
      setPlotPoints(prev => [...prev, plotPoint]);
    }
  };

  const handleExport = () => {
    const data = JSON.stringify(plotPoints, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'timeline.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = e => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = e => {
          try {
            const content = e.target?.result as string;
            const importedPoints = JSON.parse(content) as PlotPoint[];
            setPlotPoints(importedPoints);
          } catch (error) {
            console.error('Error importing timeline:', error);
            // TODO: Add proper error handling/notification
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  return (
    <div className={styles.timelinePage}>
      <div className={styles.editorToolbar}>
        <button className={styles.toolbarButton} onClick={handleAddPoint}>
          Add Event
        </button>
        <button className={styles.toolbarButton} onClick={handleImport}>
          Import
        </button>
        <button className={styles.toolbarButton} onClick={handleExport}>
          Export
        </button>
        <button className={styles.toolbarButton}>Settings</button>
      </div>
      <div className={styles.timelineContent}>
        <PlotTimeline plotPoints={plotPoints} onPointClick={handlePointClick} />
      </div>
      <PlotPointModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSavePlotPoint}
        plotPoint={selectedPlotPoint}
      />
    </div>
  );
};
