import React, { useCallback, useState } from 'react';

export interface ProjectMetadata {
  id: string;
  title: string;
  favorite: boolean;
  lastEdited: Date;
  progress: number;
  chapterStatuses: Map<string, ChapterStatus>;
}

export enum ChapterStatus {
  NOT_STARTED = 'not_started',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  NEEDS_REVIEW = 'needs_review',
}

interface FavoritesManagerProps {
  projects: ProjectMetadata[];
  onProjectSelect?: (projectId: string) => void;
  onToggleFavorite?: (projectId: string) => void;
  onSort?: (criteria: SortCriteria) => void;
}

export enum SortCriteria {
  TITLE = 'title',
  LAST_EDITED = 'lastEdited',
  PROGRESS = 'progress',
  FAVORITES = 'favorites',
}

export const FavoritesManager: React.FC<FavoritesManagerProps> = ({
  projects,
  onProjectSelect,
  onToggleFavorite,
  onSort,
}) => {
  const [sortCriteria, setSortCriteria] = useState<SortCriteria>(
    SortCriteria.LAST_EDITED
  );

  const handleSort = useCallback(
    (criteria: SortCriteria) => {
      setSortCriteria(criteria);
      onSort?.(criteria);
    },
    [onSort]
  );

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

  return (
    <div className="favorites-manager">
      <div className="favorites-header">
        <h3>Projects</h3>
        <div className="sort-controls">
          <select
            value={sortCriteria}
            onChange={e => handleSort(e.target.value as SortCriteria)}
          >
            <option value={SortCriteria.LAST_EDITED}>Last Edited</option>
            <option value={SortCriteria.TITLE}>Title</option>
            <option value={SortCriteria.PROGRESS}>Progress</option>
            <option value={SortCriteria.FAVORITES}>Favorites</option>
          </select>
        </div>
      </div>

      <div className="projects-list">
        {projects.map(project => (
          <div
            key={project.id}
            className={`project-item ${project.favorite ? 'favorite' : ''}`}
            onClick={() => onProjectSelect?.(project.id)}
          >
            <div className="project-header">
              <span className="project-title">{project.title}</span>
              <button
                className="favorite-button"
                onClick={e => {
                  e.stopPropagation();
                  onToggleFavorite?.(project.id);
                }}
              >
                {project.favorite ? '★' : '☆'}
              </button>
            </div>

            <div className="project-meta">
              <span className="last-edited">
                {project.lastEdited.toLocaleDateString()}
              </span>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${project.progress}%` }}
                />
              </div>
              <span className="progress-text">
                {Math.round(project.progress)}%
              </span>
            </div>

            <div className="chapter-statuses">
              {Array.from(project.chapterStatuses.entries()).map(
                ([chapter, status]) => (
                  <span key={chapter} className={`status-dot ${status}`}>
                    {getStatusIcon(status)}
                  </span>
                )
              )}
            </div>
          </div>
        ))}
      </div>

      <style jsx>{`
        .favorites-manager {
          padding: 1rem;
        }

        .favorites-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }

        .favorites-header h3 {
          margin: 0;
          color: #2c3e50;
          font-size: 1.1rem;
        }

        .sort-controls select {
          padding: 0.25rem 0.5rem;
          border: 1px solid #ddd;
          border-radius: 4px;
          background: white;
          color: #2c3e50;
          font-size: 0.9rem;
        }

        .projects-list {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .project-item {
          background: white;
          border: 1px solid #eee;
          border-radius: 6px;
          padding: 0.75rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .project-item:hover {
          transform: translateX(4px);
          border-color: #3498db;
        }

        .project-item.favorite {
          border-color: #f1c40f;
          background: #fffdf4;
        }

        .project-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.5rem;
        }

        .project-title {
          font-weight: 500;
          color: #2c3e50;
        }

        .favorite-button {
          border: none;
          background: none;
          color: #f1c40f;
          cursor: pointer;
          font-size: 1.2rem;
          padding: 0;
          line-height: 1;
        }

        .project-meta {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.5rem;
        }

        .last-edited {
          font-size: 0.8rem;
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

        .progress-text {
          font-size: 0.8rem;
          color: #7f8c8d;
          min-width: 2.5rem;
          text-align: right;
        }

        .chapter-statuses {
          display: flex;
          gap: 0.25rem;
        }

        .status-dot {
          font-size: 0.8rem;
          line-height: 1;
        }

        .status-dot.not_started {
          color: #95a5a6;
        }

        .status-dot.in_progress {
          color: #3498db;
        }

        .status-dot.completed {
          color: #2ecc71;
        }

        .status-dot.needs_review {
          color: #f1c40f;
        }

        @media (max-width: 768px) {
          .favorites-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.5rem;
          }

          .sort-controls select {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};
