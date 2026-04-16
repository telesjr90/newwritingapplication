// UI Element Types
export interface UIElement {
  id: string;
  type: 'button' | 'link' | 'input' | 'toggle';
  location: 'leftSidebar' | 'mainContent' | 'rightSidebar' | 'toolbar';
  action: string;
  featureConnection?: string;
  analyticsEvent?: string;
}

// Quick Access Items
export interface QuickAccessItem {
  id: string;
  title: string;
  type: 'file' | 'chapter' | 'character' | 'note';
  action: string;
}

// UI Map Configuration
export const UI_MAP: Record<string, UIElement> = {
  // Toolbar Elements
  'toolbar-bold': {
    id: 'toolbar-bold',
    type: 'button',
    location: 'toolbar',
    action: 'toggleBold',
    featureConnection: 'textFormatting',
    analyticsEvent: 'format_bold_clicked'
  },
  'toolbar-underline': {
    id: 'toolbar-underline',
    type: 'button',
    location: 'toolbar',
    action: 'toggleUnderline',
    featureConnection: 'textFormatting',
    analyticsEvent: 'format_underline_clicked'
  },

  // Left Sidebar - Quick Access
  'quick-access-recent': {
    id: 'quick-access-recent',
    type: 'link',
    location: 'leftSidebar',
    action: 'openRecentChanges',
    featureConnection: 'fileHistory',
    analyticsEvent: 'recent_changes_opened'
  },
  'quick-access-chapter': {
    id: 'quick-access-chapter',
    type: 'link',
    location: 'leftSidebar',
    action: 'openChapter',
    featureConnection: 'chapterNavigation',
    analyticsEvent: 'chapter_opened'
  },
  'quick-access-character': {
    id: 'quick-access-character',
    type: 'link',
    location: 'leftSidebar',
    action: 'openCharacterProfile',
    featureConnection: 'characterManagement',
    analyticsEvent: 'character_profile_opened'
  },
  'quick-access-pinned': {
    id: 'quick-access-pinned',
    type: 'link',
    location: 'leftSidebar',
    action: 'openPinnedItems',
    featureConnection: 'pinnedContent',
    analyticsEvent: 'pinned_items_opened'
  },
  'quick-access-plot': {
    id: 'quick-access-plot',
    type: 'link',
    location: 'leftSidebar',
    action: 'openPlotOutline',
    featureConnection: 'plotManagement',
    analyticsEvent: 'plot_outline_opened'
  },
  'quick-access-research': {
    id: 'quick-access-research',
    type: 'link',
    location: 'leftSidebar',
    action: 'openResearchNotes',
    featureConnection: 'researchManagement',
    analyticsEvent: 'research_notes_opened'
  },

  // Right Sidebar - Analysis Features
  'analysis-character-map': {
    id: 'analysis-character-map',
    type: 'button',
    location: 'rightSidebar',
    action: 'showCharacterMap',
    featureConnection: 'characterAnalysis',
    analyticsEvent: 'character_map_viewed'
  },
  'analysis-plot-structure': {
    id: 'analysis-plot-structure',
    type: 'button',
    location: 'rightSidebar',
    action: 'showPlotStructure',
    featureConnection: 'plotAnalysis',
    analyticsEvent: 'plot_structure_viewed'
  },
  'analysis-theme-tracking': {
    id: 'analysis-theme-tracking',
    type: 'button',
    location: 'rightSidebar',
    action: 'showThemeTracking',
    featureConnection: 'themeAnalysis',
    analyticsEvent: 'theme_tracking_viewed'
  },

  // Main Content Area
  'editor-content': {
    id: 'editor-content',
    type: 'input',
    location: 'mainContent',
    action: 'updateContent',
    featureConnection: 'textEditor',
    analyticsEvent: 'content_updated'
  }
};

// Quick Access Items Configuration
export const QUICK_ACCESS_ITEMS: QuickAccessItem[] = [
  {
    id: 'recent-changes',
    title: 'Recent Changes',
    type: 'file',
    action: 'openRecentChanges'
  },
  {
    id: 'chapter-3',
    title: 'Chapter 3 - The Revelation',
    type: 'chapter',
    action: 'openChapter'
  },
  {
    id: 'character-sarah',
    title: 'Character Profile - Sarah',
    type: 'character',
    action: 'openCharacterProfile'
  },
  {
    id: 'pinned-items',
    title: 'Pinned Items',
    type: 'note',
    action: 'openPinnedItems'
  },
  {
    id: 'plot-outline',
    title: 'Plot Outline',
    type: 'note',
    action: 'openPlotOutline'
  },
  {
    id: 'research-notes',
    title: 'Research Notes',
    type: 'note',
    action: 'openResearchNotes'
  }
];

// Event Handler Types
export interface UIEventHandlers {
  onToolbarAction: (actionId: string) => void;
  onQuickAccessClick: (itemId: string) => void;
  onAnalysisFeatureClick: (featureId: string) => void;
  onEditorChange: (content: string) => void;
}

// Analytics Types
export interface UIAnalyticsEvent {
  elementId: string;
  eventName: string;
  timestamp: number;
  metadata?: Record<string, any>;
}

// Feature Connection Types
export interface FeatureConnection {
  featureId: string;
  handler: string;
  requiredPermissions?: string[];
  analyticsCategory?: string;
} 