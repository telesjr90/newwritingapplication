import React, { useCallback } from 'react';

export interface TimelineScaleProps {
  scale: TimelineScale;
  onScaleChange: (scale: TimelineScale) => void;
  onTimelineScroll: (direction: 'left' | 'right') => void;
  onZoom: (factor: number) => void;
  onReset: () => void;
  isPlaying: boolean;
  onPlayPause: () => void;
  playbackSpeed: number;
  onSpeedChange: (speed: number) => void;
}

export enum TimelineScale {
  MINUTE = 'minute',
  HOUR = 'hour',
  DAY = 'day',
  WEEK = 'week',
  MONTH = 'month',
  YEAR = 'year',
  CUSTOM = 'custom',
}

export const TimelineScale: React.FC<TimelineScaleProps> = ({
  scale,
  onScaleChange,
  onTimelineScroll,
  onZoom,
  onReset,
  isPlaying,
  onPlayPause,
  playbackSpeed,
  onSpeedChange,
}) => {
  const handleSpeedChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const speed = parseFloat(e.target.value);
      if (!isNaN(speed)) {
        onSpeedChange(speed);
      }
    },
    [onSpeedChange]
  );

  return (
    <div className="timeline-scale">
      <div className="scale-controls">
        <select
          value={scale}
          onChange={e => onScaleChange(e.target.value as TimelineScale)}
          title="Change Time Scale"
        >
          <option value={TimelineScale.MINUTE}>Per Minute</option>
          <option value={TimelineScale.HOUR}>Per Hour</option>
          <option value={TimelineScale.DAY}>Per Day</option>
          <option value={TimelineScale.WEEK}>Per Week</option>
          <option value={TimelineScale.MONTH}>Per Month</option>
          <option value={TimelineScale.YEAR}>Per Year</option>
          <option value={TimelineScale.CUSTOM}>Custom</option>
        </select>

        <div className="zoom-controls">
          <button onClick={() => onZoom(0.8)} title="Zoom Out">
            <span>−</span>
          </button>
          <button onClick={() => onZoom(1.2)} title="Zoom In">
            <span>+</span>
          </button>
        </div>
      </div>

      <div className="navigation-controls">
        <button onClick={() => onTimelineScroll('left')} title="Scroll Left">
          <span>←</span>
        </button>
        <button onClick={onPlayPause} title={isPlaying ? 'Pause' : 'Play'}>
          <span>{isPlaying ? '⏸' : '▶'}</span>
        </button>
        <button onClick={() => onTimelineScroll('right')} title="Scroll Right">
          <span>→</span>
        </button>
      </div>

      <div className="speed-control">
        <label>
          Speed:
          <input
            type="range"
            min="0.1"
            max="3"
            step="0.1"
            value={playbackSpeed}
            onChange={handleSpeedChange}
          />
          <span>{playbackSpeed.toFixed(1)}x</span>
        </label>
      </div>

      <button onClick={onReset} className="reset-button" title="Reset Timeline">
        Reset
      </button>

      <style jsx>{`
        .timeline-scale {
          position: absolute;
          bottom: 1rem;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          background: white;
          padding: 0.75rem;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
        }

        .scale-controls {
          display: flex;
          gap: 0.5rem;
          align-items: center;
        }

        select {
          padding: 0.5rem;
          border: 1px solid #ddd;
          border-radius: 4px;
          background: white;
          color: #2c3e50;
          cursor: pointer;
        }

        .zoom-controls {
          display: flex;
          gap: 0.25rem;
        }

        .navigation-controls {
          display: flex;
          justify-content: center;
          gap: 0.5rem;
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

        .speed-control {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .speed-control label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.9rem;
          color: #2c3e50;
        }

        input[type='range'] {
          width: 100px;
        }

        .reset-button {
          width: auto;
          padding: 0 1rem;
        }

        @media (max-width: 768px) {
          .timeline-scale {
            left: 1rem;
            right: 1rem;
            transform: none;
            width: auto;
          }

          .scale-controls {
            flex-direction: column;
          }

          select {
            width: 100%;
          }

          .speed-control {
            flex-direction: column;
          }

          input[type='range'] {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};
