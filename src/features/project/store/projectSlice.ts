import { RootState } from '@/store';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
    Project,
    ProjectError,
    ProjectFilters,
    ProjectSelectionState,
    ProjectStats,
    SortField,
    SortOrder,
} from '../types';

// Template types
export interface ProjectTemplate {
  id: string;
  name: string;
  description: string;
  type: Project['metadata']['type'];
  structure: {
    folders: Array<{
      name: string;
      subFolders?: string[];
      files?: Array<{
        name: string;
        content: string;
      }>;
    }>;
  };
  metadata: {
    genre?: string;
    targetAudience?: string;
    exportPreferences?: {
      format: string;
      template: string;
      settings: Record<string, unknown>;
    };
  };
}

// Export types
export interface ExportConfig {
  format: 'pdf' | 'docx' | 'epub' | 'markdown';
  template: string;
  includeMetadata: boolean;
  includeFrontMatter: boolean;
  includeTableOfContents: boolean;
  settings: Record<string, unknown>;
}

export interface ExportResult {
  url: string;
  filename: string;
  format: ExportConfig['format'];
  timestamp: number;
}

interface ProjectState {
  projects: Project[];
  currentProject: Project | null;
  recentProjects: Project[];
  stats: ProjectStats;
  filters: ProjectFilters;
  selection: ProjectSelectionState;
  templates: ProjectTemplate[];
  exports: Record<string, ExportResult[]>;
  loading: boolean;
  error: ProjectError | null;
}

const defaultTemplates: ProjectTemplate[] = [
  {
    id: 'novel-standard',
    name: 'Standard Novel',
    description: 'Traditional novel structure with chapters and scenes',
    type: 'novel',
    structure: {
      folders: [
        {
          name: 'Chapters',
          subFolders: ['Chapter 1', 'Chapter 2', 'Chapter 3'],
          files: [{ name: 'outline.md', content: '# Novel Outline\n\n' }],
        },
        {
          name: 'Characters',
          files: [{ name: 'character-profiles.md', content: '# Character Profiles\n\n' }],
        },
        {
          name: 'World',
          files: [{ name: 'world-building.md', content: '# World Building\n\n' }],
        },
        {
          name: 'Notes',
          files: [{ name: 'research.md', content: '# Research Notes\n\n' }],
        },
      ],
    },
    metadata: {
      genre: 'Fiction',
      exportPreferences: {
        format: 'docx',
        template: 'standard-manuscript',
        settings: {
          fontSize: 12,
          fontFamily: 'Times New Roman',
          lineSpacing: 2,
        },
      },
    },
  },
  {
    id: 'screenplay-standard',
    name: 'Standard Screenplay',
    description: 'Professional screenplay format with industry-standard structure',
    type: 'screenplay',
    structure: {
      folders: [
        {
          name: 'Acts',
          subFolders: ['Act 1', 'Act 2', 'Act 3'],
          files: [
            {
              name: 'beat-sheet.md',
              content: '# Beat Sheet\n\n## Act 1\n\n## Act 2\n\n## Act 3\n\n',
            },
            { name: 'treatment.md', content: '# Treatment\n\n' },
          ],
        },
        {
          name: 'Characters',
          files: [
            { name: 'character-arcs.md', content: '# Character Arcs\n\n' },
            { name: 'dialogue-samples.md', content: '# Character Voices\n\n' },
          ],
        },
        {
          name: 'Scenes',
          files: [
            { name: 'scene-list.md', content: '# Scene List\n\n' },
            { name: 'locations.md', content: '# Location Descriptions\n\n' },
          ],
        },
        {
          name: 'Research',
          files: [
            { name: 'industry-notes.md', content: '# Industry Research\n\n' },
            { name: 'technical-requirements.md', content: '# Technical Requirements\n\n' },
          ],
        },
      ],
    },
    metadata: {
      genre: 'Screenplay',
      exportPreferences: {
        format: 'pdf',
        template: 'hollywood-standard',
        settings: {
          fontSize: 12,
          fontFamily: 'Courier',
          lineSpacing: 1,
          margins: { top: 1, bottom: 1, left: 1.5, right: 1 },
        },
      },
    },
  },
  {
    id: 'short-story',
    name: 'Short Story',
    description: 'Compact structure for short fiction',
    type: 'short_story',
    structure: {
      folders: [
        {
          name: 'Story',
          files: [
            { name: 'draft.md', content: '# Story Draft\n\n' },
            { name: 'outline.md', content: '# Story Outline\n\n' },
          ],
        },
        {
          name: 'Characters',
          files: [{ name: 'character-notes.md', content: '# Character Notes\n\n' }],
        },
        {
          name: 'Setting',
          files: [{ name: 'setting-details.md', content: '# Setting Details\n\n' }],
        },
        {
          name: 'Notes',
          files: [
            { name: 'inspiration.md', content: '# Inspiration and Ideas\n\n' },
            { name: 'revision-notes.md', content: '# Revision Notes\n\n' },
          ],
        },
      ],
    },
    metadata: {
      genre: 'Short Fiction',
      exportPreferences: {
        format: 'docx',
        template: 'short-story-standard',
        settings: {
          fontSize: 12,
          fontFamily: 'Times New Roman',
          lineSpacing: 2,
        },
      },
    },
  },
  {
    id: 'novel-series',
    name: 'Novel Series',
    description: 'Extended structure for multi-book novel series',
    type: 'novel',
    structure: {
      folders: [
        {
          name: 'Series Bible',
          files: [
            { name: 'series-outline.md', content: '# Series Outline\n\n' },
            { name: 'timeline.md', content: '# Series Timeline\n\n' },
            { name: 'story-arcs.md', content: '# Major Story Arcs\n\n' },
          ],
        },
        {
          name: 'Book 1',
          subFolders: ['Chapters', 'Notes', 'Research'],
          files: [{ name: 'book1-outline.md', content: '# Book 1 Outline\n\n' }],
        },
        {
          name: 'Characters',
          files: [
            { name: 'character-arcs.md', content: '# Character Development Across Series\n\n' },
            { name: 'relationships.md', content: '# Character Relationships\n\n' },
            { name: 'family-trees.md', content: '# Family Trees\n\n' },
          ],
        },
        {
          name: 'World Building',
          files: [
            { name: 'world-rules.md', content: '# World Rules and Systems\n\n' },
            { name: 'locations.md', content: '# Major Locations\n\n' },
            { name: 'history.md', content: '# World History\n\n' },
            { name: 'magic-system.md', content: '# Magic System\n\n' },
          ],
        },
        {
          name: 'Marketing',
          files: [
            { name: 'series-synopsis.md', content: '# Series Synopsis\n\n' },
            { name: 'book-descriptions.md', content: '# Individual Book Descriptions\n\n' },
          ],
        },
      ],
    },
    metadata: {
      genre: 'Fiction Series',
      exportPreferences: {
        format: 'docx',
        template: 'novel-series',
        settings: {
          fontSize: 12,
          fontFamily: 'Times New Roman',
          lineSpacing: 2,
          includeSeriesInfo: true,
        },
      },
    },
  },
  {
    id: 'novel-mystery',
    name: 'Mystery Novel',
    description: 'Specialized structure for mystery novels with plot tracking',
    type: 'novel',
    structure: {
      folders: [
        {
          name: 'Chapters',
          subFolders: ['Part 1 - Setup', 'Part 2 - Investigation', 'Part 3 - Resolution'],
          files: [{ name: 'chapter-outline.md', content: '# Chapter Outline\n\n' }],
        },
        {
          name: 'Mystery Elements',
          files: [
            { name: 'clues.md', content: '# Clues and Red Herrings\n\n' },
            { name: 'suspects.md', content: '# Suspect List\n\n' },
            { name: 'timeline.md', content: '# Crime Timeline\n\n' },
            { name: 'evidence.md', content: '# Evidence Log\n\n' },
          ],
        },
        {
          name: 'Characters',
          files: [
            { name: 'detective.md', content: '# Detective Profile\n\n' },
            { name: 'suspects.md', content: '# Suspect Profiles\n\n' },
            { name: 'victims.md', content: '# Victim Profiles\n\n' },
            { name: 'witnesses.md', content: '# Witness List\n\n' },
          ],
        },
        {
          name: 'Setting',
          files: [
            { name: 'locations.md', content: '# Crime Scenes and Locations\n\n' },
            { name: 'map.md', content: '# Location Maps\n\n' },
          ],
        },
        {
          name: 'Research',
          files: [
            { name: 'police-procedure.md', content: '# Police Procedures\n\n' },
            { name: 'forensics.md', content: '# Forensic Details\n\n' },
            { name: 'legal.md', content: '# Legal Framework\n\n' },
          ],
        },
      ],
    },
    metadata: {
      genre: 'Mystery',
      exportPreferences: {
        format: 'docx',
        template: 'mystery-novel',
        settings: {
          fontSize: 12,
          fontFamily: 'Times New Roman',
          lineSpacing: 2,
          includeTimelineAppendix: true,
        },
      },
    },
  },
];

const initialState: ProjectState = {
  projects: [],
  currentProject: null,
  recentProjects: [],
  stats: {
    totalProjects: 0,
    totalWords: 0,
    averageProgress: 0,
  },
  filters: {
    favoritesOnly: false,
    sortField: 'lastModified',
    sortOrder: 'desc',
    search: '',
    type: undefined,
    genre: undefined,
    selectedIds: [],
  },
  selection: {
    selectedIds: [],
    lastSelected: undefined,
  },
  templates: defaultTemplates,
  exports: {},
  loading: false,
  error: null,
};

export const projectSlice = createSlice({
  name: 'project',
  initialState,
  reducers: {
    initializeHarryPotterProject: state => {
      const project: Project = {
        id: 'harry-potter',
        name: 'Harry Potter',
        description: 'The story of the boy who lived',
        lastModified: new Date().toISOString(),
      };
      state.projects = [project];
      state.currentProject = project;
      state.recentProjects = [project];
      state.stats = {
        totalProjects: 1,
        totalWords: 0,
        averageProgress: 0,
      };
    },
    setProjects: (state, action: PayloadAction<Project[]>) => {
      state.projects = action.payload;
      state.error = null;
    },
    setCurrentProject: (state, action: PayloadAction<string | Project>) => {
      if (typeof action.payload === 'string') {
        // If payload is a project ID, find the project in the list
        const project = state.projects.find(p => p.id === action.payload);
        state.currentProject = project || null;
      } else {
        // If payload is a Project object, use it directly and ensure it's in the projects list
        state.currentProject = action.payload;
        if (!state.projects.some(p => p.id === action.payload.id)) {
          state.projects.push(action.payload);
        }
      }
      // Update stats after changing current project
      state.stats = calculateProjectStats(state.projects);
    },
    setRecentProjects: (state, action: PayloadAction<Project[]>) => {
      state.recentProjects = action.payload;
      state.error = null;
    },
    setProjectStats: (state, action: PayloadAction<ProjectStats>) => {
      state.stats = action.payload;
      state.error = null;
    },
    setProjectFilters: (state, action: PayloadAction<ProjectFilters>) => {
      state.filters = action.payload;
      state.error = null;
    },
    setProjectLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setProjectError: (state, action: PayloadAction<ProjectError | null>) => {
      state.error = action.payload;
    },
    clearProjectState: () => initialState,
    setProjectSort: (state, action: PayloadAction<{ field: SortField; order: SortOrder }>) => {
      state.filters.sortField = action.payload.field;
      state.filters.sortOrder = action.payload.order;

      // Apply sorting
      state.projects = [...state.projects].sort((a, b) => {
        const field = action.payload.field;
        const order = action.payload.order === 'asc' ? 1 : -1;

        if (field === 'title') {
          return order * a.title.localeCompare(b.title);
        }

        const aValue = a[field];
        const bValue = b[field];

        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return order * (aValue - bValue);
        }

        return 0;
      });
    },
    setProjectFilter: (state, action: PayloadAction<Partial<ProjectFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    setProjectSelection: (state, action: PayloadAction<string[]>) => {
      state.selection.selectedIds = action.payload;
      state.selection.lastSelected = action.payload[action.payload.length - 1];
    },
    toggleProjectSelection: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      const selectedIds = state.selection.selectedIds;

      if (selectedIds.includes(id)) {
        state.selection.selectedIds = selectedIds.filter(selectedId => selectedId !== id);
      } else {
        state.selection.selectedIds = [...selectedIds, id];
      }

      state.selection.lastSelected = id;
    },
    reorderProjects: (state, action: PayloadAction<{ startIndex: number; endIndex: number }>) => {
      const { startIndex, endIndex } = action.payload;
      const [removed] = state.projects.splice(startIndex, 1);
      state.projects.splice(endIndex, 0, removed);
    },
    // Template management
    addTemplate: (state, action: PayloadAction<ProjectTemplate>) => {
      state.templates.push(action.payload);
    },
    removeTemplate: (state, action: PayloadAction<string>) => {
      state.templates = state.templates.filter(template => template.id !== action.payload);
    },
    updateTemplate: (state, action: PayloadAction<ProjectTemplate>) => {
      const index = state.templates.findIndex(template => template.id === action.payload.id);
      if (index !== -1) {
        state.templates[index] = action.payload;
      }
    },

    // Project creation from template
    createProjectFromTemplate: (
      state,
      action: PayloadAction<{ templateId: string; projectData: Partial<Project> }>
    ) => {
      const template = state.templates.find(t => t.id === action.payload.templateId);
      if (!template) {
        return;
      }

      const newProject: Project = {
        id: crypto.randomUUID(),
        title: action.payload.projectData.title || 'Untitled Project',
        synopsis: action.payload.projectData.synopsis || '',
        metadata: {
          type: template.type,
          genre: template.metadata.genre,
          targetAudience: template.metadata.targetAudience,
          exportPreferences: template.metadata.exportPreferences,
        },
        createdAt: Date.now(),
        updatedAt: Date.now(),
        lastModified: Date.now(),
        wordCount: 0,
        chapterCount: 0,
        characterCount: 0,
        progress: 0,
        isFavorite: false,
        documents: template.structure.folders.flatMap(folder => {
          return (
            folder.files?.map(file => ({
              id: crypto.randomUUID(),
              title: file.name,
              content: file.content,
              createdAt: Date.now(),
              updatedAt: Date.now(),
            })) || []
          );
        }),
        ...action.payload.projectData,
      };

      state.projects.push(newProject);
      state.currentProject = newProject;
      state.recentProjects = [newProject, ...state.recentProjects].slice(0, 5);
      state.stats = calculateProjectStats(state.projects);
    },

    // Export functionality
    exportProject: (state, action: PayloadAction<{ projectId: string; config: ExportConfig }>) => {
      const { projectId, config } = action.payload;
      const result: ExportResult = {
        url: `/exports/${projectId}/${Date.now()}.${config.format}`,
        filename: `${projectId}_${Date.now()}.${config.format}`,
        format: config.format,
        timestamp: Date.now(),
      };

      state.exports[projectId] = state.exports[projectId] || [];
      state.exports[projectId].unshift(result);
      // Keep only last 10 exports
      state.exports[projectId] = state.exports[projectId].slice(0, 10);
    },

    // Metadata tracking
    updateProjectMetadata: (
      state,
      action: PayloadAction<{ projectId: string; metadata: Partial<Project['metadata']> }>
    ) => {
      const project = state.projects.find(p => p.id === action.payload.projectId);
      if (project) {
        project.metadata = { ...project.metadata, ...action.payload.metadata };
        project.updatedAt = Date.now();
        state.stats = calculateProjectStats(state.projects);
      }
    },

    // Stats management
    recalculateStats: state => {
      state.stats = calculateProjectStats(state.projects);
    },
  },
});

// Helper function for calculating project stats
const calculateProjectStats = (projects: Project[]): ProjectStats => {
  if (projects.length === 0) {
    return {
      totalProjects: 0,
      totalWords: 0,
      averageProgress: 0,
    };
  }

  const totalWords = projects.reduce((sum, project) => sum + project.wordCount, 0);
  const totalProgress = projects.reduce((sum, project) => sum + project.progress, 0);

  return {
    totalProjects: projects.length,
    totalWords,
    averageProgress: Math.round(totalProgress / projects.length),
  };
};

// Actions
export const projectActions = projectSlice.actions;

// Selectors
export const selectProjectState = (state: RootState): ProjectState => state.project;

export const projectSelectors = {
  selectAllProjects: (state: RootState): Project[] => state.project.projects,
  selectCurrentProject: (state: RootState): Project | null => state.project.currentProject,
  selectRecentProjects: (state: RootState): Project[] => state.project.recentProjects,
  selectProjectStats: (state: RootState): ProjectStats => state.project.stats,
  selectProjectFilters: (state: RootState): ProjectFilters => state.project.filters,
  selectIsProjectLoading: (state: RootState): boolean => state.project.loading,
  selectProjectError: (state: RootState): ProjectError | null => state.project.error,
  selectProjectById:
    (id: string) =>
    (state: RootState): Project | undefined =>
      state.project.projects.find((project: Project) => project.id === id),
  selectFilteredProjects: (state: RootState): Project[] => {
    const { projects } = state.project;
    const { search, type, genre, favoritesOnly } = state.project.filters;

    return projects.filter(project => {
      if (search && !project.title.toLowerCase().includes(search.toLowerCase())) {
        return false;
      }

      if (type && project.metadata.type !== type) {
        return false;
      }

      if (genre && project.metadata.genre !== genre) {
        return false;
      }

      if (favoritesOnly && !project.isFavorite) {
        return false;
      }

      return true;
    });
  },
  selectProjectSelection: (state: RootState): ProjectSelectionState => state.project.selection,
  selectTemplates: (state: RootState): ProjectTemplate[] => state.project.templates,
  selectTemplateById:
    (id: string) =>
    (state: RootState): ProjectTemplate | undefined =>
      state.project.templates.find(template => template.id === id),
  selectProjectExports:
    (projectId: string) =>
    (state: RootState): ExportResult[] =>
      state.project.exports[projectId] || [],
  selectLatestExport:
    (projectId: string) =>
    (state: RootState): ExportResult | undefined =>
      state.project.exports[projectId]?.[0],
  selectProjectMetadata:
    (projectId: string) =>
    (state: RootState): Project['metadata'] | undefined =>
      state.project.projects.find(p => p.id === projectId)?.metadata,
};

// Reducer
export default projectSlice.reducer;
