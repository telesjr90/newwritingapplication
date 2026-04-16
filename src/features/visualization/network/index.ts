// Types
export * from './types';

// Components
export * from './components/ForceDirectedGraph';
export * from './components/ProcessGraph';
export * from './components/StoryStructureMap';
export * from './components/SymbolismGraph';

// Constants and utilities
export const VISUALIZATION_COLORS = {
  // Node colors
  node: {
    character: '#4299e1', // blue-500
    belief: '#48bb78', // green-500
    theme: '#ed8936', // orange-500
    symbol: '#805ad5', // purple-500
    default: '#a0aec0', // gray-500
  },
  // Link colors
  link: {
    depends: '#4299e1', // blue-500
    supports: '#48bb78', // green-500
    conflicts: '#f56565', // red-500
    influences: '#805ad5', // purple-500
    default: '#cbd5e0', // gray-300
  },
  // Status colors
  status: {
    active: '#38a169', // green-600
    inactive: '#718096', // gray-600
    warning: '#d69e2e', // yellow-600
    error: '#e53e3e', // red-600
  },
};

export const VISUALIZATION_CONFIG = {
  node: {
    minSize: 5,
    maxSize: 30,
    defaultStrength: 1,
  },
  link: {
    minWidth: 1,
    maxWidth: 5,
    defaultStrength: 0.5,
  },
  animation: {
    duration: 300,
    easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
  },
  zoom: {
    min: 0.1,
    max: 4,
    default: 1,
  },
  layout: {
    padding: {
      top: 40,
      right: 100,
      bottom: 40,
      left: 100,
    },
  },
};
