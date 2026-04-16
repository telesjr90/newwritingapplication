import { useTheme } from '@/components/pages/context/ThemeContext';
import { useSettings } from '@/hooks/useSettings';
import * as React from 'react';
import styles from 'SettingsPage.module.scss';

export const SettingsPage: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { settings, updateSetting, resetSettings, exportSettings } = useSettings();
  const [importError, setImportError] = React.useState<string | null>(null);

  const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = e => {
      const content = e.target?.result;
      if (typeof content === 'string') {
        const success = importSettings(content);
        if (!success) {
          setImportError('Invalid settings file format');
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className={styles.settingsPage}>
      <div className={styles.editorToolbar}>
        <button className={styles.toolbarButton} onClick={resetSettings}>
          Reset Defaults
        </button>
        <button className={styles.toolbarButton} onClick={exportSettings}>
          Export Settings
        </button>
        <label className={styles.toolbarButton}>
          Import Settings
          <input
            type="file"
            accept=".json"
            style={{ display: 'none' }}
            onChange={handleFileImport}
          />
        </label>
      </div>
      {importError && <div className={styles.errorMessage}>{importError}</div>}
      <div className={styles.settingsContent}>
        <div className={styles.settingsSection}>
          <h2>Theme</h2>
          <div className={styles.settingGroup}>
            <label>Color Theme</label>
            <button className={styles.themeToggle} onClick={toggleTheme}>
              {theme === 'dark' ? '🌙 Dark' : '☀️ Light'}
            </button>
          </div>
        </div>

        <div className={styles.settingsSection}>
          <h2>General</h2>
          <div className={styles.settingGroup}>
            <label>Auto Save</label>
            <label className={styles.switch}>
              <input
                type="checkbox"
                checked={settings.general.autoSave}
                onChange={e => updateSetting('general', 'autoSave', e.target.checked)}
              />
              <span className={styles.slider} />
            </label>
          </div>
          <div className={styles.settingGroup}>
            <label>Auto Save Interval (seconds)</label>
            <input
              type="number"
              value={settings.general.autoSaveInterval}
              onChange={e => updateSetting('general', 'autoSaveInterval', parseInt(e.target.value))}
              min="10"
              max="300"
            />
          </div>
          <div className={styles.settingGroup}>
            <label>Daily Word Count Target</label>
            <input
              type="number"
              value={settings.general.wordCountTarget}
              onChange={e => updateSetting('general', 'wordCountTarget', parseInt(e.target.value))}
              min="100"
              step="100"
            />
          </div>
        </div>

        <div className={styles.settingsSection}>
          <h2>Editor</h2>
          <div className={styles.settingGroup}>
            <label>Font Size (px)</label>
            <input
              type="number"
              value={settings.editor.fontSize}
              onChange={e => updateSetting('editor', 'fontSize', parseInt(e.target.value))}
              min="12"
              max="24"
            />
          </div>
          <div className={styles.settingGroup}>
            <label>Line Height</label>
            <input
              type="number"
              value={settings.editor.lineHeight}
              onChange={e => updateSetting('editor', 'lineHeight', parseFloat(e.target.value))}
              min="1"
              max="2"
              step="0.1"
            />
          </div>
          <div className={styles.settingGroup}>
            <label>Show Line Numbers</label>
            <label className={styles.switch}>
              <input
                type="checkbox"
                checked={settings.editor.showLineNumbers}
                onChange={e => updateSetting('editor', 'showLineNumbers', e.target.checked)}
              />
              <span className={styles.slider} />
            </label>
          </div>
          <div className={styles.settingGroup}>
            <label>Spell Check</label>
            <label className={styles.switch}>
              <input
                type="checkbox"
                checked={settings.editor.spellCheck}
                onChange={e => updateSetting('editor', 'spellCheck', e.target.checked)}
              />
              <span className={styles.slider} />
            </label>
          </div>
        </div>

        <div className={styles.settingsSection}>
          <h2>Analysis</h2>
          <div className={styles.settingGroup}>
            <label>Auto Analyze</label>
            <label className={styles.switch}>
              <input
                type="checkbox"
                checked={settings.analysis.autoAnalyze}
                onChange={e => updateSetting('analysis', 'autoAnalyze', e.target.checked)}
              />
              <span className={styles.slider} />
            </label>
          </div>
          <div className={styles.settingGroup}>
            <label>Show Suggestions</label>
            <label className={styles.switch}>
              <input
                type="checkbox"
                checked={settings.analysis.showSuggestions}
                onChange={e => updateSetting('analysis', 'showSuggestions', e.target.checked)}
              />
              <span className={styles.slider} />
            </label>
          </div>
          <div className={styles.settingGroup}>
            <label>Minimum Word Count for Analysis</label>
            <input
              type="number"
              value={settings.analysis.minWordCount}
              onChange={e => updateSetting('analysis', 'minWordCount', parseInt(e.target.value))}
              min="100"
              step="100"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
