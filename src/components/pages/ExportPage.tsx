import React, { useState } from 'react';
import styles from './ExportPage.module.scss';

interface ExportFormat {
  id: string;
  title: string;
  description: string;
  icon: string;
  extension: string;
}

interface ExportOptions {
  includeMetadata: boolean;
  includePlanning: boolean;
  includeNotes: boolean;
  chapterNumbering: 'numeric' | 'roman' | 'none';
  lineSpacing: '1.0' | '1.5' | '2.0';
  pageSize: 'a4' | 'letter' | 'custom';
}

const ExportPage: React.FC = () => {
  const [selectedFormat, setSelectedFormat] = useState<string>('docx');
  const [options, setOptions] = useState<ExportOptions>({
    includeMetadata: true,
    includePlanning: false,
    includeNotes: true,
    chapterNumbering: 'numeric',
    lineSpacing: '1.5',
    pageSize: 'a4',
  });

  const formats: ExportFormat[] = [
    {
      id: 'docx',
      title: 'Microsoft Word',
      description: 'Rich text format with full formatting support',
      icon: '📄',
      extension: '.docx',
    },
    {
      id: 'pdf',
      title: 'PDF Document',
      description: 'Portable document format for universal compatibility',
      icon: '📑',
      extension: '.pdf',
    },
    {
      id: 'epub',
      title: 'EPUB eBook',
      description: 'Standard eBook format for digital readers',
      icon: '📱',
      extension: '.epub',
    },
    {
      id: 'md',
      title: 'Markdown',
      description: 'Plain text format with basic formatting',
      icon: '📝',
      extension: '.md',
    },
  ];

  const handleOptionChange = (key: keyof ExportOptions, value: any) => {
    setOptions(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const generatePreview = () => {
    // This would be replaced with actual preview generation logic
    return `Title: My Novel
Format: ${selectedFormat.toUpperCase()}
Options:
- Include Metadata: ${options.includeMetadata}
- Include Planning: ${options.includePlanning}
- Include Notes: ${options.includeNotes}
- Chapter Numbering: ${options.chapterNumbering}
- Line Spacing: ${options.lineSpacing}
- Page Size: ${options.pageSize}

Preview of the first chapter...`;
  };

  const handleExport = () => {
    // This would be replaced with actual export logic
    console.log('Exporting with format:', selectedFormat, 'and options:', options);
  };

  return (
    <div className={styles.exportPage}>
      <div className={styles.header}>
        <h1>Export Project</h1>
      </div>

      <div className={styles.content}>
        <div className={styles.exportSection}>
          <h2 className={styles.sectionTitle}>Export Format</h2>
          <div className={styles.exportCard}>
            {formats.map(format => (
              <label key={format.id} className={styles.formatOption}>
                <input
                  type="radio"
                  name="format"
                  value={format.id}
                  checked={selectedFormat === format.id}
                  onChange={e => setSelectedFormat(e.target.value)}
                />
                <span className={styles.formatIcon}>{format.icon}</span>
                <div className={styles.formatInfo}>
                  <div className={styles.formatTitle}>{format.title}</div>
                  <div className={styles.formatDescription}>{format.description}</div>
                </div>
              </label>
            ))}
          </div>

          <h2 className={styles.sectionTitle}>Export Options</h2>
          <div className={styles.optionsCard}>
            <div className={styles.optionGroup}>
              <label>Chapter Numbering</label>
              <select
                value={options.chapterNumbering}
                onChange={e => handleOptionChange('chapterNumbering', e.target.value)}
              >
                <option value="numeric">Numeric (1, 2, 3)</option>
                <option value="roman">Roman (I, II, III)</option>
                <option value="none">None</option>
              </select>
            </div>

            <div className={styles.optionGroup}>
              <label>Line Spacing</label>
              <select
                value={options.lineSpacing}
                onChange={e => handleOptionChange('lineSpacing', e.target.value)}
              >
                <option value="1.0">Single</option>
                <option value="1.5">1.5 Lines</option>
                <option value="2.0">Double</option>
              </select>
            </div>

            <div className={styles.optionGroup}>
              <label>Page Size</label>
              <select
                value={options.pageSize}
                onChange={e => handleOptionChange('pageSize', e.target.value)}
              >
                <option value="a4">A4</option>
                <option value="letter">US Letter</option>
                <option value="custom">Custom</option>
              </select>
            </div>

            <div className={styles.optionGroup}>
              <label className={styles.checkbox}>
                <input
                  type="checkbox"
                  checked={options.includeMetadata}
                  onChange={e => handleOptionChange('includeMetadata', e.target.checked)}
                />
                Include metadata (title, author, etc.)
              </label>

              <label className={styles.checkbox}>
                <input
                  type="checkbox"
                  checked={options.includePlanning}
                  onChange={e => handleOptionChange('includePlanning', e.target.checked)}
                />
                Include planning materials
              </label>

              <label className={styles.checkbox}>
                <input
                  type="checkbox"
                  checked={options.includeNotes}
                  onChange={e => handleOptionChange('includeNotes', e.target.checked)}
                />
                Include chapter notes
              </label>
            </div>
          </div>
        </div>

        <div className={styles.exportSection}>
          <h2 className={styles.sectionTitle}>Preview</h2>
          <div className={styles.previewCard}>
            <div className={styles.previewContent}>{generatePreview()}</div>
          </div>

          <div className={styles.exportActions}>
            <button className={styles.cancelButton}>Cancel</button>
            <button className={styles.exportButton} onClick={handleExport}>
              Export as {selectedFormat.toUpperCase()}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExportPage;
