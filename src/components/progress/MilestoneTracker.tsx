import React, { useCallback, useMemo } from 'react';

export interface Milestone {
  id: string;
  name: string;
  description: string;
  targetDate: Date;
  completedDate?: Date;
  progress: number;
  dependencies: string[];
  subMilestones: Milestone[];
}

interface MilestoneTrackerProps {
  milestones: Milestone[];
  onMilestoneClick?: (milestoneId: string) => void;
  onMilestoneComplete?: (milestoneId: string) => void;
}

export const MilestoneTracker: React.FC<MilestoneTrackerProps> = ({
  milestones,
  onMilestoneClick,
  onMilestoneComplete,
}) => {
  const overallProgress = useMemo(() => {
    const calculateProgress = (milestone: Milestone): number => {
      if (milestone.subMilestones.length === 0) {
        return milestone.progress;
      }

      const subProgress = milestone.subMilestones.reduce(
        (sum, sub) => sum + calculateProgress(sub),
        0
      );
      return subProgress / milestone.subMilestones.length;
    };

    const totalProgress = milestones.reduce(
      (sum, milestone) => sum + calculateProgress(milestone),
      0
    );
    return totalProgress / milestones.length;
  }, [milestones]);

  const getStatusColor = useCallback((milestone: Milestone): string => {
    if (milestone.completedDate) {return '#2ecc71';}
    if (milestone.progress >= 75) {return '#3498db';}
    if (milestone.progress >= 50) {return '#f1c40f';}
    if (milestone.progress >= 25) {return '#e67e22';}
    return '#e74c3c';
  }, []);

  const getTimeStatus = useCallback((milestone: Milestone): string => {
    if (milestone.completedDate) {return 'Completed';}
    const now = new Date();
    const target = new Date(milestone.targetDate);
    const daysRemaining = Math.ceil(
      (target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysRemaining < 0) {return 'Overdue';}
    if (daysRemaining === 0) {return 'Due today';}
    if (daysRemaining === 1) {return 'Due tomorrow';}
    if (daysRemaining <= 7) {return `Due in ${daysRemaining} days`;}
    return `Due ${target.toLocaleDateString()}`;
  }, []);

  const renderMilestone = useCallback(
    (milestone: Milestone, depth: number = 0) => {
      return (
        <div
          key={milestone.id}
          className={`milestone-item depth-${depth}`}
          onClick={() => onMilestoneClick?.(milestone.id)}
        >
          <div className="milestone-header">
            <div className="milestone-info">
              <span
                className="status-dot"
                style={{ backgroundColor: getStatusColor(milestone) }}
              />
              <span className="milestone-name">{milestone.name}</span>
            </div>
            <div className="milestone-meta">
              <span className="time-status">{getTimeStatus(milestone)}</span>
              {!milestone.completedDate && (
                <button
                  className="complete-button"
                  onClick={e => {
                    e.stopPropagation();
                    onMilestoneComplete?.(milestone.id);
                  }}
                >
                  Complete
                </button>
              )}
            </div>
          </div>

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
            <span className="progress-text">
              {Math.round(milestone.progress)}%
            </span>
          </div>

          {milestone.description && (
            <div className="milestone-description">{milestone.description}</div>
          )}

          {milestone.subMilestones.length > 0 && (
            <div className="sub-milestones">
              {milestone.subMilestones.map(sub =>
                renderMilestone(sub, depth + 1)
              )}
            </div>
          )}
        </div>
      );
    },
    [getStatusColor, getTimeStatus, onMilestoneClick, onMilestoneComplete]
  );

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
        {milestones.map(milestone => renderMilestone(milestone))}
      </div>

      <style jsx>{`
        .milestone-tracker {
          background: #fff;
          border-radius: 8px;
          padding: 1.5rem;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .tracker-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .tracker-header h3 {
          margin: 0;
          color: #2c3e50;
          font-size: 1.2rem;
        }

        .overall-progress {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .progress-circle {
          width: 80px;
          height: 80px;
          position: relative;
        }

        .progress-circle svg {
          transform: rotate(-90deg);
        }

        .progress-text {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          text-align: center;
        }

        .progress-text .value {
          display: block;
          font-size: 1.2rem;
          font-weight: bold;
          color: #2c3e50;
        }

        .progress-text .label {
          display: block;
          font-size: 0.8rem;
          color: #7f8c8d;
        }

        .milestones-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .milestone-item {
          background: #f8f9fa;
          border-radius: 6px;
          padding: 1rem;
          cursor: pointer;
          transition: transform 0.2s;
        }

        .milestone-item:hover {
          transform: translateY(-2px);
        }

        .milestone-item.depth-1 {
          margin-left: 2rem;
        }

        .milestone-item.depth-2 {
          margin-left: 4rem;
        }

        .milestone-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }

        .milestone-info {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        .milestone-name {
          font-weight: 500;
          color: #2c3e50;
        }

        .milestone-meta {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .time-status {
          color: #7f8c8d;
          font-size: 0.9rem;
        }

        .complete-button {
          padding: 0.25rem 0.5rem;
          border: none;
          border-radius: 4px;
          background: #3498db;
          color: white;
          cursor: pointer;
          font-size: 0.9rem;
          transition: background-color 0.2s;
        }

        .complete-button:hover {
          background: #2980b9;
        }

        .milestone-progress {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 0.5rem;
        }

        .progress-bar {
          flex: 1;
          height: 4px;
          background: #eee;
          border-radius: 2px;
          overflow: hidden;
        }

        .progress-fill {
          height: 100%;
          transition: width 0.3s ease, background-color 0.3s ease;
        }

        .progress-text {
          font-size: 0.9rem;
          color: #7f8c8d;
          min-width: 3rem;
          text-align: right;
        }

        .milestone-description {
          font-size: 0.9rem;
          color: #7f8c8d;
          margin-bottom: 0.5rem;
        }

        .sub-milestones {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          margin-top: 0.5rem;
        }

        @media (max-width: 768px) {
          .tracker-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 1rem;
          }

          .overall-progress {
            width: 100%;
            justify-content: center;
          }

          .milestone-item.depth-1 {
            margin-left: 1rem;
          }

          .milestone-item.depth-2 {
            margin-left: 2rem;
          }

          .milestone-header {
            flex-direction: column;
            gap: 0.5rem;
          }

          .milestone-meta {
            width: 100%;
            justify-content: space-between;
          }
        }
      `}</style>
    </div>
  );
};
