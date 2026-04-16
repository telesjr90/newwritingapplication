import React, { useEffect, useState } from 'react';

interface FocusModeProps {
  isActive: boolean;
  onToggle: (active: boolean) => void;
  children: React.ReactNode;
}

export const FocusMode: React.FC<FocusModeProps> = ({
  isActive,
  onToggle,
  children
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!isFullscreen) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.error('Error toggling fullscreen:', error);
    }
  };

  const handleToggleFocus = () => {
    const newState = !isActive;
    onToggle(newState);
    if (newState) {
      toggleFullscreen();
    } else if (isFullscreen) {
      document.exitFullscreen();
    }
  };

  return (
    <div className={`focus-mode ${isActive ? 'active' : ''}`}>
      <div className="focus-mode-header">
        <button
          className="focus-mode-toggle"
          onClick={handleToggleFocus}
          title={isActive ? 'Exit Focus Mode' : 'Enter Focus Mode'}
        >
          {isActive ? '✕' : '⚡'}
        </button>
      </div>
      <div className="focus-mode-content">
        {children}
      </div>
      {isActive && (
        <div className="focus-mode-overlay">
          <div className="focus-mode-stats">
            <div className="word-count">
              Words: {document.getSelection()?.toString().split(/\s+/).length || 0}
            </div>
            <div className="time">
              {new Date().toLocaleTimeString()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Add styles to the existing project.css file
const styles = `
.focus-mode {
  position: relative;
  height: 100%;
  transition: all 0.3s ease;
}

.focus-mode.active {
  background-color: var(--bg-primary);
}

.focus-mode-header {
  position: absolute;
  top: 1rem;
  right: 1rem;
  z-index: 1000;
}

.focus-mode-toggle {
  background: none;
  border: none;
  color: var(--text-secondary);
  font-size: 1.5rem;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 50%;
  transition: all 0.2s;
}

.focus-mode-toggle:hover {
  background-color: var(--bg-hover);
  color: var(--text-primary);
}

.focus-mode.active .focus-mode-content {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
}

.focus-mode-overlay {
  position: fixed;
  bottom: 1rem;
  left: 50%;
  transform: translateX(-50%);
  background-color: var(--bg-secondary);
  padding: 0.5rem 1rem;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  display: flex;
  gap: 1rem;
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.focus-mode-stats {
  display: flex;
  gap: 1rem;
}

.focus-mode.active::before {
  content: '';
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(
    to bottom,
    var(--bg-primary) 0%,
    transparent 10%,
    transparent 90%,
    var(--bg-primary) 100%
  );
  pointer-events: none;
}

@media (max-width: 768px) {
  .focus-mode.active .focus-mode-content {
    padding: 1rem;
  }
}
`;
