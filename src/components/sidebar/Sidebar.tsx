import React, { useState } from 'react';
import {
  ChapterStatus,
  FavoritesManager,
  ProjectMetadata,
} from '@/components/sidebar/FavoritesManager';
import { Location, LocationMapper } from '@/components/sidebar/LocationMapper';
import { PlotProgress, PlotSection } from '@/components/sidebar/PlotProgress';
import { ContextAction, QuickActions } from '@/components/sidebar/QuickActions';

interface SidebarProps {
  projects: ProjectMetadata[];
  currentProject?: ProjectMetadata;
  plotSections: PlotSection[];
  locations: Location[];
  onProjectSelect?: (projectId: string) => void;
  onToggleFavorite?: (projectId: string) => void;
  onSectionStatusChange?: (sectionId: string, status: ChapterStatus) => void;
  onLocationSelect?: (locationId: string) => void;
  onLocationAdd?: (location: Omit<Location, 'id'>) => void;
  onActionExecute?: (actionId: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  projects,
  currentProject,
  plotSections,
  locations,
  onProjectSelect,
  onToggleFavorite,
  onSectionStatusChange,
  onLocationSelect,
  onLocationAdd,
  onActionExecute,
}) => {
  const [activeTab, setActiveTab] = useState<
    'projects' | 'plot' | 'locations' | 'actions'
  >('projects');

  const quickActions: ContextAction[] = [
    {
      id: 'new_chapter',
      label: 'New Chapter',
      icon: '📝',
      action: () => {
        // Handle new chapter action
      },
      shortcut: 'Ctrl+N',
    },
    {
      id: 'export_project',
      label: 'Export',
      icon: '📤',
      action: () => {
        // Handle export action
      },
      shortcut: 'Ctrl+E',
    },
    {
      id: 'sync',
      label: 'Sync',
      icon: '🔄',
      action: () => {
        // Handle sync action
      },
      shortcut: 'Ctrl+S',
    },
    {
      id: 'add_location',
      label: 'Add Location',
      icon: '📍',
      action: () => {
        // Handle add location action
      },
      context: ['locations'],
    },
    {
      id: 'analyze_plot',
      label: 'Analyze Plot',
      icon: '📊',
      action: () => {
        // Handle plot analysis action
      },
      context: ['plot'],
    },
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="project-info">
          <h2>{currentProject?.title || 'Select a Project'}</h2>
          {currentProject && (
            <div className="project-meta">
              <span className="last-edited">
                Last edited: {currentProject.lastEdited.toLocaleDateString()}
              </span>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${currentProject.progress}%` }}
                />
              </div>
              <span className="progress-text">
                {Math.round(currentProject.progress)}%
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="sidebar-tabs">
        <button
          className={`tab-button ${activeTab === 'projects' ? 'active' : ''}`}
          onClick={() => setActiveTab('projects')}
        >
          Projects
        </button>
        <button
          className={`tab-button ${activeTab === 'plot' ? 'active' : ''}`}
          onClick={() => setActiveTab('plot')}
        >
          Plot
        </button>
        <button
          className={`tab-button ${activeTab === 'locations' ? 'active' : ''}`}
          onClick={() => setActiveTab('locations')}
        >
          Locations
        </button>
        <button
          className={`tab-button ${activeTab === 'actions' ? 'active' : ''}`}
          onClick={() => setActiveTab('actions')}
        >
          Actions
        </button>
      </div>

      <div className="sidebar-content">
        {activeTab === 'projects' && (
          <FavoritesManager
            projects={projects}
            onProjectSelect={onProjectSelect}
            onToggleFavorite={onToggleFavorite}
          />
        )}

        {activeTab === 'plot' && (
          <PlotProgress
            sections={plotSections}
            onStatusChange={onSectionStatusChange}
          />
        )}

        {activeTab === 'locations' && (
          <LocationMapper
            locations={locations}
            onLocationClick={onLocationSelect}
            onLocationAdd={onLocationAdd}
          />
        )}

        {activeTab === 'actions' && (
          <QuickActions
            actions={quickActions}
            context={activeTab}
            onActionExecute={onActionExecute}
          />
        )}
      </div>

      <style jsx>{`
        .sidebar {
          width: 300px;
          height: 100vh;
          background: #f8f9fa;
          border-right: 1px solid #eee;
          display: flex;
          flex-direction: column;
        }

        .sidebar-header {
          padding: 1rem;
          border-bottom: 1px solid #eee;
        }

        .project-info h2 {
          margin: 0 0 0.5rem;
          font-size: 1.2rem;
          color: #2c3e50;
        }

        .project-meta {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.9rem;
        }

        .last-edited {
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
          color: #7f8c8d;
          min-width: 2.5rem;
          text-align: right;
        }

        .sidebar-tabs {
          display: flex;
          padding: 0.5rem;
          gap: 0.5rem;
          border-bottom: 1px solid #eee;
        }

        .tab-button {
          flex: 1;
          padding: 0.5rem;
          border: none;
          border-radius: 4px;
          background: none;
          color: #7f8c8d;
          cursor: pointer;
          font-size: 0.9rem;
          transition: all 0.2s ease;
        }

        .tab-button:hover {
          background: #eee;
        }

        .tab-button.active {
          background: #3498db;
          color: white;
        }

        .sidebar-content {
          flex: 1;
          overflow-y: auto;
        }

        @media (max-width: 768px) {
          .sidebar {
            width: 100%;
            height: auto;
            border-right: none;
            border-bottom: 1px solid #eee;
          }

          .project-meta {
            flex-direction: column;
            align-items: flex-start;
          }

          .progress-bar {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};
