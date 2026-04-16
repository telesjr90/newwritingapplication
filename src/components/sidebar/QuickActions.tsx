import React, { useCallback, useEffect, useRef, useState } from 'react';

export interface ContextAction {
  id: string;
  label: string;
  icon: string;
  action: () => void;
  shortcut?: string;
  context?: string[];
  disabled?: boolean;
}

interface ActionHistory {
  actionId: string;
  timestamp: number;
  context: string;
}

interface QuickActionsProps {
  actions: ContextAction[];
  context?: string;
  onActionExecute?: (actionId: string) => void;
}

export const QuickActions: React.FC<QuickActionsProps> = ({
  actions,
  context = 'global',
  onActionExecute,
}) => {
  const [menuPosition, setMenuPosition] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const [history, setHistory] = useState<ActionHistory[]>([]);
  const menuRef = useRef<HTMLDivElement>(null);

  const handleActionClick = useCallback(
    (action: ContextAction) => {
      if (action.disabled) {return;}

      action.action();
      onActionExecute?.(action.id);

      setHistory(prev => [
        {
          actionId: action.id,
          timestamp: Date.now(),
          context,
        },
        ...prev.slice(0, 9), // Keep last 10 actions
      ]);

      setMenuPosition(null);
    },
    [context, onActionExecute]
  );

  const handleContextMenu = useCallback((e: MouseEvent) => {
    e.preventDefault();
    setMenuPosition({ x: e.clientX, y: e.clientY });
  }, []);

  const handleClickOutside = useCallback((e: MouseEvent) => {
    if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
      setMenuPosition(null);
    }
  }, []);

  useEffect(() => {
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('click', handleClickOutside);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('click', handleClickOutside);
    };
  }, [handleContextMenu, handleClickOutside]);

  const filteredActions = actions.filter(
    action => !action.context || action.context.includes(context)
  );

  const recentActions = filteredActions.filter(action =>
    history
      .filter(h => h.context === context)
      .slice(0, 3)
      .map(h => h.actionId)
      .includes(action.id)
  );

  return (
    <>
      <div className="quick-actions">
        <div className="actions-header">
          <h3>Quick Actions</h3>
        </div>

        {recentActions.length > 0 && (
          <div className="recent-actions">
            <span className="section-label">Recent</span>
            <div className="actions-grid">
              {recentActions.map(action => (
                <button
                  key={action.id}
                  className={`action-button ${
                    action.disabled ? 'disabled' : ''
                  }`}
                  onClick={() => handleActionClick(action)}
                  disabled={action.disabled}
                  title={
                    action.shortcut
                      ? `${action.label} (${action.shortcut})`
                      : action.label
                  }
                >
                  <span className="action-icon">{action.icon}</span>
                  <span className="action-label">{action.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="available-actions">
          <span className="section-label">Available</span>
          <div className="actions-grid">
            {filteredActions
              .filter(
                action => !recentActions.map(r => r.id).includes(action.id)
              )
              .map(action => (
                <button
                  key={action.id}
                  className={`action-button ${
                    action.disabled ? 'disabled' : ''
                  }`}
                  onClick={() => handleActionClick(action)}
                  disabled={action.disabled}
                  title={
                    action.shortcut
                      ? `${action.label} (${action.shortcut})`
                      : action.label
                  }
                >
                  <span className="action-icon">{action.icon}</span>
                  <span className="action-label">{action.label}</span>
                </button>
              ))}
          </div>
        </div>
      </div>

      {menuPosition && (
        <div
          ref={menuRef}
          className="context-menu"
          style={{
            top: menuPosition.y,
            left: menuPosition.x,
          }}
        >
          {filteredActions.map(action => (
            <button
              key={action.id}
              className={`menu-item ${action.disabled ? 'disabled' : ''}`}
              onClick={() => handleActionClick(action)}
              disabled={action.disabled}
            >
              <span className="action-icon">{action.icon}</span>
              <span className="action-label">{action.label}</span>
              {action.shortcut && (
                <span className="shortcut">{action.shortcut}</span>
              )}
            </button>
          ))}
        </div>
      )}

      <style jsx>{`
        .quick-actions {
          padding: 1rem;
        }

        .actions-header {
          margin-bottom: 1rem;
        }

        .actions-header h3 {
          margin: 0;
          color: #2c3e50;
          font-size: 1.1rem;
        }

        .section-label {
          display: block;
          font-size: 0.9rem;
          color: #7f8c8d;
          margin-bottom: 0.5rem;
        }

        .recent-actions {
          margin-bottom: 1.5rem;
        }

        .actions-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
          gap: 0.5rem;
        }

        .action-button {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.25rem;
          padding: 0.75rem;
          border: 1px solid #eee;
          border-radius: 6px;
          background: white;
          color: #2c3e50;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .action-button:hover:not(.disabled) {
          transform: translateY(-2px);
          border-color: #3498db;
        }

        .action-button.disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .action-icon {
          font-size: 1.2rem;
        }

        .action-label {
          font-size: 0.9rem;
          text-align: center;
        }

        .context-menu {
          position: fixed;
          background: white;
          border-radius: 6px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
          padding: 0.5rem;
          min-width: 200px;
          z-index: 1000;
        }

        .menu-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          width: 100%;
          padding: 0.5rem;
          border: none;
          background: none;
          color: #2c3e50;
          cursor: pointer;
          font-size: 0.9rem;
          text-align: left;
        }

        .menu-item:hover:not(.disabled) {
          background: #f8f9fa;
        }

        .menu-item.disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .shortcut {
          margin-left: auto;
          color: #7f8c8d;
          font-size: 0.8rem;
        }

        @media (max-width: 768px) {
          .actions-grid {
            grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
          }

          .context-menu {
            max-width: 90vw;
          }
        }
      `}</style>
    </>
  );
};
