import React, { useCallback } from 'react';
import { ChapterStatus } from '@/components/sidebar/FavoritesManager';

export interface PlotSection {
  id: string;
  title: string;
  status: ChapterStatus;
  wordCount: number;
  targetWordCount: number;
  notes: string[];
  lastEdited: Date;
}

interface PlotProgressProps {
  sections: PlotSection[];
  onSectionClick?: (sectionId: string) => void;
  onStatusChange?: (sectionId: string, status: ChapterStatus) => void;
}

export const PlotProgress: React.FC<PlotProgressProps> = ({
  sections,
  onSectionClick,
  onStatusChange,
}) => {
  const getStatusIcon = useCallback((status: ChapterStatus): string => {
    switch (status) {
      case ChapterStatus.NOT_STARTED:
        return '○';
      case ChapterStatus.IN_PROGRESS:
        return '●';
      case ChapterStatus.COMPLETED:
        return '✓';
      case ChapterStatus.NEEDS_REVIEW:
        return '⚠';
    }
  }, []);

  const getStatusColor = useCallback((status: ChapterStatus): string => {
    switch (status) {
      case ChapterStatus.NOT_STARTED:
        return '#95a5a6';
      case ChapterStatus.IN_PROGRESS:
        return '#3498db';
      case ChapterStatus.COMPLETED:
        return '#2ecc71';
      case ChapterStatus.NEEDS_REVIEW:
        return '#f1c40f';
    }
  }, []);

  return (
    <div className="plot-progress">
      <div className="progress-header">
        <h3>Plot Progress</h3>
        <div className="overall-stats">
          <span className="stat-item">
            {sections.filter(s => s.status === ChapterStatus.COMPLETED).length}/
            {sections.length}
          </span>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{
                width: `${
                  (sections.filter(s => s.status === ChapterStatus.COMPLETED)
                    .length /
                    sections.length) *
                  100
                }%`,
              }}
            />
          </div>
        </div>
      </div>

      <div className="sections-list">
        {sections.map(section => (
          <div
            key={section.id}
            className="section-item"
            onClick={() => onSectionClick?.(section.id)}
          >
            <div className="section-header">
              <div className="section-title">
                <span
                  className="status-dot"
                  style={{ color: getStatusColor(section.status) }}
                >
                  {getStatusIcon(section.status)}
                </span>
                <span className="title-text">{section.title}</span>
              </div>
              <select
                value={section.status}
                onChange={e => {
                  e.stopPropagation();
                  onStatusChange?.(section.id, e.target.value as ChapterStatus);
                }}
                onClick={e => e.stopPropagation()}
              >
                <option value={ChapterStatus.NOT_STARTED}>Not Started</option>
                <option value={ChapterStatus.IN_PROGRESS}>In Progress</option>
                <option value={ChapterStatus.COMPLETED}>Completed</option>
                <option value={ChapterStatus.NEEDS_REVIEW}>Needs Review</option>
              </select>
            </div>

            <div className="section-meta">
              <div className="word-count">
                <span className="count">
                  {section.wordCount.toLocaleString()} /{' '}
                  {section.targetWordCount.toLocaleString()}
                </span>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${
                        (section.wordCount / section.targetWordCount) * 100
                      }%`,
                    }}
                  />
                </div>
              </div>
              <span className="last-edited">
                {section.lastEdited.toLocaleDateString()}
              </span>
            </div>

            {section.notes.length > 0 && (
              <div className="section-notes">
                <ul>
                  {section.notes.map((note, index) => (
                    <li key={index}>{note}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ))}
      </div>

      <style jsx>{`
        .plot-progress {
          padding: 1rem;
        }

        .progress-header {
          margin-bottom: 1.5rem;
        }

        .progress-header h3 {
          margin: 0 0 0.5rem;
          color: #2c3e50;
          font-size: 1.1rem;
        }

        .overall-stats {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .stat-item {
          font-size: 0.9rem;
          color: #7f8c8d;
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
          background: #3498db;
          transition: width 0.3s ease;
        }

        .sections-list {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .section-item {
          background: white;
          border: 1px solid #eee;
          border-radius: 6px;
          padding: 0.75rem;
          cursor: pointer;
          transition: transform 0.2s ease;
        }

        .section-item:hover {
          transform: translateX(4px);
          border-color: #3498db;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.5rem;
        }

        .section-title {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .status-dot {
          font-size: 1rem;
          line-height: 1;
        }

        .title-text {
          font-weight: 500;
          color: #2c3e50;
        }

        .section-header select {
          padding: 0.25rem 0.5rem;
          border: 1px solid #ddd;
          border-radius: 4px;
          background: white;
          color: #2c3e50;
          font-size: 0.9rem;
        }

        .section-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.5rem;
        }

        .word-count {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          flex: 1;
        }

        .count {
          font-size: 0.8rem;
          color: #7f8c8d;
          white-space: nowrap;
        }

        .last-edited {
          font-size: 0.8rem;
          color: #7f8c8d;
        }

        .section-notes {
          margin-top: 0.5rem;
          padding-top: 0.5rem;
          border-top: 1px solid #eee;
        }

        .section-notes ul {
          margin: 0;
          padding-left: 1.5rem;
          font-size: 0.9rem;
          color: #7f8c8d;
        }

        .section-notes li {
          margin-bottom: 0.25rem;
        }

        @media (max-width: 768px) {
          .section-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.5rem;
          }

          .section-header select {
            width: 100%;
          }

          .section-meta {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.5rem;
          }
        }
      `}</style>
    </div>
  );
};
