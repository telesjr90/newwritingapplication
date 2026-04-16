import { ReactNode } from 'react';
import { Character } from '@/types/character';
import { GoalMetrics } from '@/types/progress';
import { TextMetrics, Theme } from '@/types/text-analysis';

export interface MainLayoutProps {
  leftPanelWidth?: number;
  rightPanelWidth?: number;
  children?: ReactNode;
  onPanelResize?: (panel: 'left' | 'right', width: number) => void;
  className?: string;
}

export interface PanelProps {
  width: number;
  minWidth?: number;
  maxWidth?: number;
  onResize?: (width: number) => void;
  className?: string;
  children?: ReactNode;
}

export interface LeftPanelProps extends PanelProps {
  goals: GoalMetrics;
  quickAccess: QuickAccessItems;
}

export interface RightPanelProps extends PanelProps {
  analysisResults?: AnalysisResults;
  isLoading?: boolean;
}

export interface QuickAccessItems {
  recentProjects: Array<{
    id: string;
    name: string;
    lastModified: Date;
  }>;
  favorites: Array<{
    id: string;
    name: string;
    type: 'project' | 'character' | 'scene';
  }>;
}

export interface AnalysisResults {
  characters: Array<{
    id: string;
    name: string;
    archetype: string;
    confidence: number;
  }>;
  relationships: Array<{
    id: string;
    character1: string;
    character2: string;
    type: string;
    strength: number;
  }>;
  themes: Array<{
    id: string;
    name: string;
    weight: number;
  }>;
}

export interface ResizableProps {
  width: number;
  minWidth?: number;
  maxWidth?: number;
  onResize?: (width: number) => void;
  onResizeStart?: () => void;
  onResizeEnd?: () => void;
  children?: ReactNode;
}

export interface ResizeHandleProps {
  onMouseDown: (e: React.MouseEvent) => void;
  className?: string;
}

export interface ThemeConfig {
  colors: {
    primary: string;
    secondary: string;
    background: string;
    surface: string;
    text: string;
    border: string;
    error: string;
    warning: string;
    success: string;
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
  breakpoints: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
  typography: {
    fontFamily: string;
    fontSize: {
      xs: string;
      sm: string;
      md: string;
      lg: string;
      xl: string;
    };
    fontWeight: {
      normal: number;
      medium: number;
      bold: number;
    };
  };
  shadows: {
    sm: string;
    md: string;
    lg: string;
  };
  transitions: {
    duration: {
      short: number;
      medium: number;
      long: number;
    };
    easing: {
      easeInOut: string;
      easeOut: string;
      easeIn: string;
      sharp: string;
    };
  };
  zIndex: {
    modal: number;
    popover: number;
    tooltip: number;
    drawer: number;
  };
}

// Analysis Panel Types
export interface AnalysisPanelTab {
  id: string;
  label: string;
  icon: string;
  content: React.ReactNode;
}

export interface AnalysisPanelState {
  activeTab: string;
  isLoading: boolean;
  error?: string;
  data: {
    metrics: TextMetrics;
    characters: Character[];
    themes: Theme[];
  };
}
