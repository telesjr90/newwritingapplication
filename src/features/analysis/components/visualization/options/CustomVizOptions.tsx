import React, { useCallback } from 'react';

export interface CustomVizOptionsProps {
  options: VisualizationOptions;
  onOptionsChange: (options: Partial<VisualizationOptions>) => void;
  onSavePreset: (name: string, options: VisualizationOptions) => void;
  onLoadPreset: (name: string) => void;
  availablePresets: string[];
}

export interface VisualizationOptions {
  colorScheme: ColorScheme;
  nodeSize: number;
  edgeWidth: number;
  labelSize: number;
  showLabels: boolean;
  showTooltips: boolean;
  animationDuration: number;
  highlightColor: string;
  backgroundColor: string;
  fontFamily: string;
}

export enum ColorScheme {
  DEFAULT = 'default',
  MONOCHROME = 'monochrome',
  PASTEL = 'pastel',
  VIBRANT = 'vibrant',
  CUSTOM = 'custom',
}

export const CustomVizOptions: React.FC<CustomVizOptionsProps> = ({
  options,
  onOptionsChange,
  onSavePreset,
  onLoadPreset,
  availablePresets,
}) => {
  const handleNumberChange = useCallback(
    (key: keyof VisualizationOptions, value: string) => {
      const numValue = parseFloat(value);
      if (!isNaN(numValue)) {
        onOptionsChange({ [key]: numValue });
      }
    },
    [onOptionsChange]
  );

  const handlePresetSave = useCallback(() => {
    const name = prompt('Enter preset name:');
    if (name && name.trim()) {
      onSavePreset(name.trim(), options);
    }
  }, [options, onSavePreset]);

  return (
    <div className="custom-viz-options">
      <div className="options-section">
        <h3>Presets</h3>
        <div className="preset-controls">
          <select onChange={e => onLoadPreset(e.target.value)} value="">
            <option value="" disabled>
              Load Preset
            </option>
            {availablePresets.map(preset => (
              <option key={preset} value={preset}>
                {preset}
              </option>
            ))}
          </select>
          <button onClick={handlePresetSave}>Save Current</button>
        </div>
      </div>

      <div className="options-section">
        <h3>Colors</h3>
        <div className="color-options">
          <label>
            Color Scheme:
            <select
              value={options.colorScheme}
              onChange={e =>
                onOptionsChange({
                  colorScheme: e.target.value as ColorScheme,
                })
              }
            >
              <option value={ColorScheme.DEFAULT}>Default</option>
              <option value={ColorScheme.MONOCHROME}>Monochrome</option>
              <option value={ColorScheme.PASTEL}>Pastel</option>
              <option value={ColorScheme.VIBRANT}>Vibrant</option>
              <option value={ColorScheme.CUSTOM}>Custom</option>
            </select>
          </label>

          <label>
            Highlight Color:
            <input
              type="color"
              value={options.highlightColor}
              onChange={e =>
                onOptionsChange({ highlightColor: e.target.value })
              }
            />
          </label>

          <label>
            Background:
            <input
              type="color"
              value={options.backgroundColor}
              onChange={e =>
                onOptionsChange({ backgroundColor: e.target.value })
              }
            />
          </label>
        </div>
      </div>

      <div className="options-section">
        <h3>Sizing</h3>
        <div className="size-options">
          <label>
            Node Size:
            <input
              type="range"
              min="1"
              max="20"
              value={options.nodeSize}
              onChange={e => handleNumberChange('nodeSize', e.target.value)}
            />
            <span>{options.nodeSize}</span>
          </label>

          <label>
            Edge Width:
            <input
              type="range"
              min="1"
              max="10"
              value={options.edgeWidth}
              onChange={e => handleNumberChange('edgeWidth', e.target.value)}
            />
            <span>{options.edgeWidth}</span>
          </label>

          <label>
            Label Size:
            <input
              type="range"
              min="8"
              max="24"
              value={options.labelSize}
              onChange={e => handleNumberChange('labelSize', e.target.value)}
            />
            <span>{options.labelSize}px</span>
          </label>
        </div>
      </div>

      <div className="options-section">
        <h3>Display</h3>
        <div className="display-options">
          <label>
            <input
              type="checkbox"
              checked={options.showLabels}
              onChange={e => onOptionsChange({ showLabels: e.target.checked })}
            />
            Show Labels
          </label>

          <label>
            <input
              type="checkbox"
              checked={options.showTooltips}
              onChange={e =>
                onOptionsChange({ showTooltips: e.target.checked })
              }
            />
            Show Tooltips
          </label>

          <label>
            Font Family:
            <select
              value={options.fontFamily}
              onChange={e => onOptionsChange({ fontFamily: e.target.value })}
            >
              <option value="Arial">Arial</option>
              <option value="Helvetica">Helvetica</option>
              <option value="Times New Roman">Times New Roman</option>
              <option value="Courier New">Courier New</option>
            </select>
          </label>
        </div>
      </div>

      <div className="options-section">
        <h3>Animation</h3>
        <div className="animation-options">
          <label>
            Duration:
            <input
              type="range"
              min="0"
              max="2000"
              step="100"
              value={options.animationDuration}
              onChange={e =>
                handleNumberChange('animationDuration', e.target.value)
              }
            />
            <span>{options.animationDuration}ms</span>
          </label>
        </div>
      </div>

      <style jsx>{`
        .custom-viz-options {
          padding: 1rem;
          background: white;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
        }

        .options-section {
          margin-bottom: 1.5rem;
        }

        .options-section:last-child {
          margin-bottom: 0;
        }

        h3 {
          margin: 0 0 0.75rem;
          font-size: 1rem;
          color: #2c3e50;
        }

        .preset-controls {
          display: flex;
          gap: 0.5rem;
        }

        .color-options,
        .size-options,
        .display-options,
        .animation-options {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.9rem;
          color: #2c3e50;
        }

        select {
          padding: 0.5rem;
          border: 1px solid #ddd;
          border-radius: 4px;
          background: white;
          color: #2c3e50;
          cursor: pointer;
        }

        input[type='range'] {
          flex: 1;
          min-width: 100px;
        }

        input[type='color'] {
          width: 40px;
          height: 24px;
          padding: 0;
          border: 1px solid #ddd;
          border-radius: 4px;
          cursor: pointer;
        }

        input[type='checkbox'] {
          margin: 0;
        }

        button {
          padding: 0.5rem 1rem;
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

        span {
          min-width: 3rem;
          text-align: right;
          font-size: 0.9rem;
          color: #7f8c8d;
        }

        @media (max-width: 768px) {
          .preset-controls {
            flex-direction: column;
          }

          select {
            width: 100%;
          }

          input[type='range'] {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};
