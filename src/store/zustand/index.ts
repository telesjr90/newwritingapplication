// Export feature stores and their types
export { useFeatureFlags } from './features/featureFlags';
export type { FeatureFlags } from './features/featureFlags';

export { useProjectSettings } from './features/projectSettings';
export type {
    ProjectAutomation,
    ProjectCollaboration, ProjectMetadata, ProjectSettings, ProjectStructure
} from './features/projectSettings';

export { useWorkspaceLayout } from './features/workspaceLayout';
export type {
    PanelState, TabState, ToolbarState, WorkspaceLayout
} from './features/workspaceLayout';

export { useWritingProgress } from './features/writingProgress';
export type {
    WritingGoal, WritingProgress, WritingSession
} from './features/writingProgress';

// Export common types
export * from './types';

