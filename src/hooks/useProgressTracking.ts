import { useState, useEffect } from 'react';
import { ProgressTracker } from '@/hooks/utils/ProgressTracker';
import { Task, TaskStatus } from '@/hooks/types/progress';

export const useProgressTracking = () => {
  const [tracker] = useState(() => new ProgressTracker());
  const [report, setReport] = useState<string>('');

  useEffect(() => {
    const updateReport = () => {
      setReport(tracker.generateProgressReport());
    };

    // Update report initially and set up interval
    updateReport();
    const interval = setInterval(updateReport, 60000); // Update every minute

    return () => clearInterval(interval);
  }, [tracker]);

  const updateTaskProgress = (taskId: string, progress: number) => {
    tracker.updateTaskProgress(taskId, progress);
    setReport(tracker.generateProgressReport());
  };

  return {
    report,
    updateTaskProgress
  };
}; 
