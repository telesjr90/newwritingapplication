import create from 'zustand';
import { persist } from 'zustand/middleware';

export interface ProjectMetadata {
  title: string;
  author: string;
  genre: string[];
  targetAudience: string;
  summary: string;
  notes: string;
  createdAt: string;
  lastModified: string;
}

export interface ProjectStructure {
  chaptersEnabled: boolean;
  scenesEnabled: boolean;
  outlineEnabled: boolean;
  timelineEnabled: boolean;
  characterSheetsEnabled: boolean;
  locationSheetsEnabled: boolean;
}

export interface ProjectAutomation {
  autoSaveInterval: number;
  backupEnabled: boolean;
  backupInterval: number;
  versioningEnabled: boolean;
  maxVersions: number;
}

export interface ProjectCollaboration {
  sharingEnabled: boolean;
  commentingEnabled: boolean;
  trackChangesEnabled: boolean;
  reviewModeEnabled: boolean;
}

export interface ProjectSettings {
  // State
  metadata: ProjectMetadata;
  structure: ProjectStructure;
  automation: ProjectAutomation;
  collaboration: ProjectCollaboration;
  customFields: Record<string, any>;

  // Actions
  updateMetadata: (updates: Partial<ProjectMetadata>) => void;
  updateStructure: (updates: Partial<ProjectStructure>) => void;
  updateAutomation: (updates: Partial<ProjectAutomation>) => void;
  updateCollaboration: (updates: Partial<ProjectCollaboration>) => void;
  setCustomField: (key: string, value: any) => void;
  removeCustomField: (key: string) => void;
}

const defaultMetadata: ProjectMetadata = {
  title: '',
  author: '',
  genre: [],
  targetAudience: '',
  summary: '',
  notes: '',
  createdAt: new Date().toISOString(),
  lastModified: new Date().toISOString(),
};

const defaultStructure: ProjectStructure = {
  chaptersEnabled: true,
  scenesEnabled: true,
  outlineEnabled: true,
  timelineEnabled: true,
  characterSheetsEnabled: true,
  locationSheetsEnabled: true,
};

const defaultAutomation: ProjectAutomation = {
  autoSaveInterval: 5, // minutes
  backupEnabled: true,
  backupInterval: 24, // hours
  versioningEnabled: true,
  maxVersions: 10,
};

const defaultCollaboration: ProjectCollaboration = {
  sharingEnabled: false,
  commentingEnabled: true,
  trackChangesEnabled: true,
  reviewModeEnabled: false,
};

export const useProjectSettings = create<ProjectSettings>()(
  persist(
    (set) => ({
      // Initial state
      metadata: defaultMetadata,
      structure: defaultStructure,
      automation: defaultAutomation,
      collaboration: defaultCollaboration,
      customFields: {},

      // Actions
      updateMetadata: (updates) =>
        set((state) => ({
          metadata: {
            ...state.metadata,
            ...updates,
            lastModified: new Date().toISOString(),
          },
        })),

      updateStructure: (updates) =>
        set((state) => ({
          structure: {
            ...state.structure,
            ...updates,
          },
        })),

      updateAutomation: (updates) =>
        set((state) => ({
          automation: {
            ...state.automation,
            ...updates,
          },
        })),

      updateCollaboration: (updates) =>
        set((state) => ({
          collaboration: {
            ...state.collaboration,
            ...updates,
          },
        })),

      setCustomField: (key, value) =>
        set((state) => ({
          customFields: {
            ...state.customFields,
            [key]: value,
          },
        })),

      removeCustomField: (key) =>
        set((state) => {
          const { [key]: _, ...remainingFields } = state.customFields;
          return { customFields: remainingFields };
        }),
    }),
    {
      name: 'project-settings-storage',
      getStorage: () => localStorage,
    }
  )
);
