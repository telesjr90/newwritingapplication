import React, { useCallback, useState } from 'react';

export interface ExportManagerProps {
  onExport: (format: ExportFormat, options: ExportOptions) => Promise<void>;
  isExporting: boolean;
}

export interface ExportOptions {
  width: number;
  height: number;
  quality: number;
  includeMetadata: boolean;
  filename: string;
}

export enum ExportFormat {
  PNG = 'png',
  SVG = 'svg',
  JSON = 'json',
  CSV = 'csv',
}

export const ExportManager: React.FC<ExportManagerProps> = ({
  onExport,
  isExporting,
}) => {
  const [format, setFormat] = useState<ExportFormat>(ExportFormat.PNG);
  const [options, setOptions] = useState<ExportOptions>({
    width: 1920,
    height: 1080,
    quality: 90,
    includeMetadata: true,
    filename: 'visualization',
  });

  const handleOptionChange = useCallback(
    (key: keyof ExportOptions, value: string | number | boolean) => {
      setOptions(prev => ({
        ...prev,
        [key]: value,
      }));
    },
    []
  );

  const handleExport = useCallback(async () => {
    try {
      await onExport(format, options);
    } catch (error) {
      console.error('Export failed:', error);
      // Handle error (could show a notification)
    }
  }, [format, options, onExport]);

  return (
    <div className="export-manager">
      <div className="export-section">
        <h3>Export Format</h3>
        <select
          value={format}
          onChange={e => setFormat(e.target.value as ExportFormat)}
        >
          <option value={ExportFormat.PNG}>PNG Image</option>
          <option value={ExportFormat.SVG}>SVG Vector</option>
          <option value={ExportFormat.JSON}>JSON Data</option>
          <option value={ExportFormat.CSV}>CSV Data</option>
        </select>
      </div>

      <div className="export-section">
        <h3>Options</h3>
        <div className="options-grid">
          <label>
            Filename:
            <input
              type="text"
              value={options.filename}
              onChange={e => handleOptionChange('filename', e.target.value)}
              placeholder="Enter filename"
            />
          </label>

          {(format === ExportFormat.PNG || format === ExportFormat.SVG) && (
            <>
              <label>
                Width:
                <input
                  type="number"
                  value={options.width}
                  onChange={e =>
                    handleOptionChange('width', parseInt(e.target.value))
                  }
                  min="100"
                  max="8000"
                />
              </label>

              <label>
                Height:
                <input
                  type="number"
                  value={options.height}
                  onChange={e =>
                    handleOptionChange('height', parseInt(e.target.value))
                  }
                  min="100"
                  max="8000"
                />
              </label>
            </>
          )}

          {format === ExportFormat.PNG && (
            <label>
              Quality:
              <div className="quality-control">
                <input
                  type="range"
                  value={options.quality}
                  onChange={e =>
                    handleOptionChange('quality', parseInt(e.target.value))
                  }
                  min="10"
                  max="100"
                  step="5"
                />
                <span>{options.quality}%</span>
              </div>
            </label>
          )}

          {(format === ExportFormat.JSON || format === ExportFormat.CSV) && (
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={options.includeMetadata}
                onChange={e =>
                  handleOptionChange('includeMetadata', e.target.checked)
                }
              />
              Include Metadata
            </label>
          )}
        </div>
      </div>

      <button
        className="export-button"
        onClick={handleExport}
        disabled={isExporting}
      >
        {isExporting ? 'Exporting...' : 'Export'}
      </button>

      <style jsx>{`
        .export-manager {
          padding: 1rem;
          background: white;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
        }

        .export-section {
          margin-bottom: 1.5rem;
        }

        .export-section:last-child {
          margin-bottom: 1rem;
        }

        h3 {
          margin: 0 0 0.75rem;
          font-size: 1rem;
          color: #2c3e50;
        }

        .options-grid {
          display: grid;
          gap: 1rem;
        }

        label {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          font-size: 0.9rem;
          color: #2c3e50;
        }

        .checkbox-label {
          flex-direction: row;
          align-items: center;
          gap: 0.5rem;
        }

        input[type='text'],
        input[type='number'],
        select {
          padding: 0.5rem;
          border: 1px solid #ddd;
          border-radius: 4px;
          background: white;
          color: #2c3e50;
          font-size: 0.9rem;
        }

        input[type='checkbox'] {
          margin: 0;
        }

        .quality-control {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        input[type='range'] {
          flex: 1;
        }

        span {
          min-width: 3rem;
          text-align: right;
          font-size: 0.9rem;
          color: #7f8c8d;
        }

        .export-button {
          width: 100%;
          padding: 0.75rem;
          border: none;
          border-radius: 4px;
          background: #3498db;
          color: white;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .export-button:hover:not(:disabled) {
          background: #2980b9;
        }

        .export-button:disabled {
          background: #95a5a6;
          cursor: not-allowed;
        }

        @media (max-width: 768px) {
          .options-grid {
            grid-template-columns: 1fr;
          }

          input[type='range'] {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};
