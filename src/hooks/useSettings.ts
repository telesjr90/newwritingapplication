import { useEffect, useState } from 'react';

interface Settings {
  general: {
    autoSave: boolean;
    autoSaveInterval: number;
    wordCountTarget: number;
  };
  editor: {
    fontSize: number;
    lineHeight: number;
    showLineNumbers: boolean;
    spellCheck: boolean;
  };
  analysis: {
    autoAnalyze: boolean;
    showSuggestions: boolean;
    minWordCount: number;
  };
}

const defaultSettings: Settings = {
  general: {
    autoSave: true,
    autoSaveInterval: 30,
    wordCountTarget: 2000,
  },
  editor: {
    fontSize: 16,
    lineHeight: 1.6,
    showLineNumbers: true,
    spellCheck: true,
  },
  analysis: {
    autoAnalyze: true,
    showSuggestions: true,
    minWordCount: 500,
  },
};

export const useSettings = () => {
  const [settings, setSettings] = useState<Settings>(() => {
    const savedSettings = localStorage.getItem('writerSettings');
    return savedSettings ? JSON.parse(savedSettings) : defaultSettings;
  });

  useEffect(() => {
    localStorage.setItem('writerSettings', JSON.stringify(settings));
  }, [settings]);

  const updateSetting = (category: keyof Settings, setting: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [setting]: value,
      },
    }));
  };

  const resetSettings = () => {
    setSettings(defaultSettings);
  };

  const exportSettings = () => {
    const dataStr = JSON.stringify(settings, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);

    const exportFileDefaultName = 'writer-settings.json';
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const importSettings = (jsonString: string) => {
    try {
      const newSettings = JSON.parse(jsonString);
      // Validate the settings structure
      if (
        newSettings &&
        typeof newSettings === 'object' &&
        'general' in newSettings &&
        'editor' in newSettings &&
        'analysis' in newSettings
      ) {
        setSettings(newSettings);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error importing settings:', error);
      return false;
    }
  };

  return {
    settings,
    updateSetting,
    resetSettings,
    exportSettings,
    importSettings,
  };
};
