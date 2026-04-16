import React, { useCallback } from 'react';

export interface NetworkControlsProps {
  zoom: number;
  onZoomChange: (zoom: number) => void;
  onPan: (dx: number, dy: number) => void;
  onReset: () => void;
  onLayoutChange: (layout: LayoutType) => void;
  currentLayout: LayoutType;
}

export enum LayoutType {
  FORCE_DIRECTED = 'force-directed',
  CIRCULAR = 'circular',
  HIERARCHICAL = 'hierarchical',
  GRID = 'grid',
}

export const NetworkControls: React.FC<NetworkControlsProps> = ({
  zoom,
  onZoomChange,
  onPan,
  onReset,
  onLayoutChange,
  currentLayout,
}) => {
  const handleZoomIn = useCallback(() => {
    onZoomChange(Math.min(zoom * 1.2, 3));
  }, [zoom, onZoomChange]);

  const handleZoomOut = useCallback(() => {
    onZoomChange(Math.max(zoom / 1.2, 0.3));
  }, [zoom, onZoomChange]);

  return (
    <div className="network-controls">
      <div className="control-group">
        <button onClick={handleZoomIn} title="Zoom In">
          <span>+</span>
        </button>
        <button onClick={handleZoomOut} title="Zoom Out">
          <span>−</span>
        </button>
        <button onClick={() => onZoomChange(1)} title="Reset Zoom">
          <span>1:1</span>
        </button>
      </div>

      <div className="control-group">
        <button onClick={() => onPan(0, -50)} title="Pan Up">
          <span>↑</span>
        </button>
        <div className="pan-row">
          <button onClick={() => onPan(-50, 0)} title="Pan Left">
            <span>←</span>
          </button>
          <button onClick={onReset} title="Reset View">
            <span>⌂</span>
          </button>
          <button onClick={() => onPan(50, 0)} title="Pan Right">
            <span>→</span>
          </button>
        </div>
        <button onClick={() => onPan(0, 50)} title="Pan Down">
          <span>↓</span>
        </button>
      </div>

      <div className="control-group">
        <select
          value={currentLayout}
          onChange={e => onLayoutChange(e.target.value as LayoutType)}
          title="Change Layout"
        >
          <option value={LayoutType.FORCE_DIRECTED}>Force-Directed</option>
          <option value={LayoutType.CIRCULAR}>Circular</option>
          <option value={LayoutType.HIERARCHICAL}>Hierarchical</option>
          <option value={LayoutType.GRID}>Grid</option>
        </select>
      </div>

      <style jsx>{`
        .network-controls {
          position: absolute;
          top: 1rem;
          right: 1rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          background: white;
          padding: 0.5rem;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
        }

        .control-group {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .pan-row {
          display: flex;
          gap: 0.25rem;
        }

        button {
          width: 2rem;
          height: 2rem;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #ddd;
          border-radius: 4px;
          background: white;
          color: #2c3e50;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        button:hover {
          background: #f8f9fa;
          border-color: #3498db;
        }

        select {
          width: 100%;
          padding: 0.5rem;
          border: 1px solid #ddd;
          border-radius: 4px;
          background: white;
          color: #2c3e50;
          cursor: pointer;
        }

        select:hover {
          border-color: #3498db;
        }

        @media (max-width: 768px) {
          .network-controls {
            position: fixed;
            bottom: 1rem;
            top: auto;
            right: 1rem;
            left: 1rem;
            flex-direction: row;
            justify-content: space-between;
          }
        }
      `}</style>
    </div>
  );
};
