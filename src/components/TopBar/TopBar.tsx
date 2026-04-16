import {
  Menu as MenuIcon,
  Save as SaveIcon,
  Settings as SettingsIcon,
} from '@mui/icons-material';
import { AppBar, Button, IconButton, Toolbar, Typography } from '@mui/material';
import { memo, useCallback } from 'react';
import useAnalysisStore from '@/components/TopBar/store/analysisStore';

interface TopBarProps {
  projectTitle: string;
  onSave: () => void;
  onSettings: () => void;
  onMenuToggle: () => void;
}

/**
 * TopBar component provides navigation and primary actions for the application.
 *
 * @component
 * @example
 * ```tsx
 * <TopBar
 *   projectTitle="My Novel"
 *   onSave={() => handleSave()}
 *   onSettings={() => openSettings()}
 *   onMenuToggle={() => toggleMenu()}
 * />
 * ```
 */
export const TopBar = memo<TopBarProps>(
  ({ projectTitle, onSave, onSettings, onMenuToggle }) => {
    const { isAnalyzing, analysisProgress, startAnalysis, cancelAnalysis } =
      useAnalysisStore();

    const handleSave = useCallback(async () => {
      try {
        await onSave();
      } catch (error) {
        console.error('Save failed:', error);
      }
    }, [onSave]);

    const getAnalysisStatusText = () => {
      if (!isAnalyzing) {return 'Ready for analysis';}
      return `Analyzing... ${Math.round(analysisProgress)}%`;
    };

    const getAnalysisStatusClass = () => {
      if (!isAnalyzing) {return 'text-gray-300';}
      return 'text-blue-300';
    };

    return (
      <AppBar
        position="static"
        className="bg-gray-800"
        role="banner"
        aria-label="Application toolbar"
      >
        <Toolbar className="justify-between">
          <div className="flex items-center">
            <IconButton
              edge="start"
              color="inherit"
              aria-label="Toggle navigation menu"
              onClick={onMenuToggle}
              className="mr-2"
            >
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" className="font-medium" component="h1">
              {projectTitle}
            </Typography>
            <Typography
              variant="caption"
              className={`ml-4 ${getAnalysisStatusClass()}`}
              role="status"
              aria-live="polite"
            >
              {getAnalysisStatusText()}
            </Typography>
          </div>

          <div
            className="flex items-center gap-2"
            role="toolbar"
            aria-label="Document actions"
          >
            <Button
              startIcon={<SaveIcon />}
              onClick={handleSave}
              color="inherit"
              className="hover:bg-gray-700"
              aria-label="Save document"
            >
              Save
            </Button>
            <IconButton
              color="inherit"
              aria-label="Open settings"
              onClick={onSettings}
              className="ml-2"
            >
              <SettingsIcon />
            </IconButton>
          </div>
        </Toolbar>
      </AppBar>
    );
  }
);

TopBar.displayName = 'TopBar';
