import React, { useMemo } from 'react';

interface Milestone {
  id: string;
  title: string;
  description: string;
  dueDate: Date;
  progress: number;
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
}

interface MilestoneTrackerProps {
  milestones: Milestone[];
  onMilestoneClick?: (milestone: Milestone) => void;
  onMilestoneComplete?: (milestone: Milestone) => void;
}

export const MilestoneTracker: React.FC<MilestoneTrackerProps> = ({
  milestones,
  onMilestoneClick,
  onMilestoneComplete,
}) => {
  const overallProgress = useMemo(() => {
    const completedMilestones = milestones.filter(
      m => m.status === 'completed'
    ).length;
    return (completedMilestones / milestones.length) * 100;
  }, [milestones]);

  const getStatusColor = (milestone: Milestone) => {
    switch (milestone.status) {
      case 'completed':
        return '#4CAF50';
      case 'in_progress':
        return '#2196F3';
      case 'overdue':
        return '#F44336';
      default:
        return '#9E9E9E';
    }
  };

  const getTimeStatus = (milestone: Milestone) => {
    const now = new Date();
    const daysUntilDue = Math.ceil(
      (milestone.dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (milestone.status === 'completed') {
      return 'Completed';
    }

    if (daysUntilDue < 0) {
      return `Overdue by ${Math.abs(daysUntilDue)} days`;
    }

    if (daysUntilDue === 0) {
      return 'Due today';
    }

    return `Due in ${daysUntilDue} days`;
  };

  const handleMilestoneClick = (milestone: Milestone) => {
    onMilestoneClick?.(milestone);
  };

  const handleMilestoneComplete = (milestone: Milestone) => {
    onMilestoneComplete?.(milestone);
  };

  return (
    <div className="milestone-tracker">
      <div className="tracker-header">
        <h3>Milestone Tracker</h3>
        <div className="overall-progress">
          <div className="progress-circle">
            <svg viewBox="0 0 36 36">
              <path
                d="M18 2.0845
                  a 15.9155 15.9155 0 0 1 0 31.831
                  a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke="#eee"
                strokeWidth="3"
              />
              <path
                d="M18 2.0845
                  a 15.9155 15.9155 0 0 1 0 31.831
                  a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke={getStatusColor({
                  ...milestones[0],
                  progress: overallProgress,
                })}
                strokeWidth="3"
                strokeDasharray={`${overallProgress}, 100`}
              />
            </svg>
            <div className="progress-text">
              <span className="value">{Math.round(overallProgress)}%</span>
              <span className="label">Complete</span>
            </div>
          </div>
        </div>
      </div>

      <div className="milestones-list">
        {milestones.map(milestone => (
          <div
            key={milestone.id}
            className={`milestone-item status-${milestone.status}`}
            onClick={() => handleMilestoneClick(milestone)}
          >
            <div className="milestone-header">
              <h4>{milestone.title}</h4>
              <span className="time-status">{getTimeStatus(milestone)}</span>
            </div>

            <p className="milestone-description">{milestone.description}</p>

            <div className="milestone-progress">
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{
                    width: `${milestone.progress}%`,
                    backgroundColor: getStatusColor(milestone),
                  }}
                />
              </div>
              <span className="progress-value">{milestone.progress}%</span>
            </div>

            {milestone.status !== 'completed' && (
              <button
                className="complete-button"
                onClick={e => {
                  e.stopPropagation();
                  handleMilestoneComplete(milestone);
                }}
              >
                Mark as Complete
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
