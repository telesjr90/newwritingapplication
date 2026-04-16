import React, { createContext, useContext, useCallback, useReducer, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useMonitoring } from '../../providers/MonitoringProvider';
import { logger } from '../../logging/config';

// Types
interface Scene {
  id: string;
  title: string;
  content: string;
  characters: string[];
  state: SceneState;
  version: number;
  lastModified: number;
  position: number;
  metadata: {
    location?: string;
    timeOfDay?: string;
    mood?: string;
    weather?: string;
  };
}

interface Chapter {
  id: string;
  title: string;
  scenes: Scene[];
  state: ChapterState;
  version: number;
  lastModified: number;
  position: number;
}

interface Timeline {
  id: string;
  events: TimelineEvent[];
  branches: TimelineBranch[];
  version: number;
  lastModified: number;
}

interface TimelineEvent {
  id: string;
  title: string;
  description: string;
  timestamp: number;
  characters: string[];
  sceneId?: string;
  branchId?: string;
}

interface TimelineBranch {
  id: string;
  name: string;
  parentBranchId?: string;
  divergencePoint: number;
  events: string[];
  isActive: boolean;
}

type SceneState = 'draft' | 'review' | 'final' | 'archived';
type ChapterState = 'planning' | 'writing' | 'editing' | 'complete';

interface NarrativeEvent {
  id: string;
  type: NarrativeEventType;
  payload: any;
  timestamp: number;
  version: number;
}

type NarrativeEventType =
  | 'SCENE_CREATED'
  | 'SCENE_UPDATED'
  | 'SCENE_STATE_CHANGED'
  | 'SCENE_MOVED'
  | 'SCENE_DELETED'
  | 'CHAPTER_CREATED'
  | 'CHAPTER_UPDATED'
  | 'CHAPTER_STATE_CHANGED'
  | 'CHAPTER_MOVED'
  | 'CHAPTER_DELETED'
  | 'TIMELINE_EVENT_ADDED'
  | 'TIMELINE_EVENT_UPDATED'
  | 'TIMELINE_EVENT_DELETED'
  | 'TIMELINE_BRANCH_CREATED'
  | 'TIMELINE_BRANCH_UPDATED'
  | 'TIMELINE_BRANCH_DELETED';

interface NarrativeState {
  scenes: Map<string, Scene>;
  chapters: Map<string, Chapter>;
  timeline: Timeline | null;
  selectedSceneId: string | null;
  selectedChapterId: string | null;
  events: NarrativeEvent[];
  isProcessing: boolean;
  error: Error | null;
}

interface NarrativeContextType {
  // Scene Commands
  createScene: (data: Partial<Scene>) => Promise<string>;
  updateScene: (id: string, updates: Partial<Scene>) => Promise<void>;
  changeSceneState: (id: string, state: SceneState) => Promise<void>;
  moveScene: (id: string, chapterId: string, newPosition: number) => Promise<void>;
  deleteScene: (id: string) => Promise<void>;
  
  // Chapter Commands
  createChapter: (data: Partial<Chapter>) => Promise<string>;
  updateChapter: (id: string, updates: Partial<Chapter>) => Promise<void>;
  changeChapterState: (id: string, state: ChapterState) => Promise<void>;
  moveChapter: (id: string, newPosition: number) => Promise<void>;
  deleteChapter: (id: string) => Promise<void>;
  
  // Timeline Commands
  addTimelineEvent: (event: Omit<TimelineEvent, 'id'>) => Promise<string>;
  updateTimelineEvent: (id: string, updates: Partial<TimelineEvent>) => Promise<void>;
  deleteTimelineEvent: (id: string) => Promise<void>;
  createTimelineBranch: (branch: Omit<TimelineBranch, 'id'>) => Promise<string>;
  updateTimelineBranch: (id: string, updates: Partial<TimelineBranch>) => Promise<void>;
  deleteTimelineBranch: (id: string) => Promise<void>;
  
  // Selection Commands
  selectScene: (id: string | null) => void;
  selectChapter: (id: string | null) => void;
  
  // Queries
  getScene: (id: string) => Scene | null;
  getChapter: (id: string) => Chapter | null;
  getTimelineEvent: (id: string) => TimelineEvent | null;
  getTimelineBranch: (id: string) => TimelineBranch | null;
  getSelectedScene: () => Scene | null;
  getSelectedChapter: () => Chapter | null;
  getAllScenes: () => Scene[];
  getAllChapters: () => Chapter[];
  getSceneHistory: (id: string) => NarrativeEvent[];
  getChapterHistory: (id: string) => NarrativeEvent[];
  
  // State
  isProcessing: boolean;
  error: Error | null;
}

// Context
const NarrativeContext = createContext<NarrativeContextType | null>(null);

// Initial state
const initialState: NarrativeState = {
  scenes: new Map(),
  chapters: new Map(),
  timeline: null,
  selectedSceneId: null,
  selectedChapterId: null,
  events: [],
  isProcessing: false,
  error: null,
};

// State machine transitions
const sceneStateTransitions: Record<SceneState, SceneState[]> = {
  draft: ['review'],
  review: ['draft', 'final'],
  final: ['archived'],
  archived: [],
};

const chapterStateTransitions: Record<ChapterState, ChapterState[]> = {
  planning: ['writing'],
  writing: ['editing'],
  editing: ['writing', 'complete'],
  complete: ['editing'],
};

// Reducer
function narrativeReducer(state: NarrativeState, event: NarrativeEvent): NarrativeState {
  const { type, payload, version } = event;

  switch (type) {
    case 'SCENE_CREATED': {
      const scene: Scene = {
        ...payload,
        version,
        lastModified: event.timestamp,
        state: 'draft',
      };
      const newScenes = new Map(state.scenes);
      newScenes.set(scene.id, scene);
      return {
        ...state,
        scenes: newScenes,
        events: [...state.events, event],
      };
    }

    case 'SCENE_UPDATED': {
      const { id, updates } = payload;
      const scene = state.scenes.get(id);
      if (!scene) return state;

      const updatedScene = {
        ...scene,
        ...updates,
        version,
        lastModified: event.timestamp,
      };
      const newScenes = new Map(state.scenes);
      newScenes.set(id, updatedScene);
      return {
        ...state,
        scenes: newScenes,
        events: [...state.events, event],
      };
    }

    case 'SCENE_STATE_CHANGED': {
      const { id, newState } = payload;
      const scene = state.scenes.get(id);
      if (!scene) return state;

      // Validate state transition
      const allowedTransitions = sceneStateTransitions[scene.state];
      if (!allowedTransitions.includes(newState)) {
        logger.error('Invalid scene state transition', {
          from: scene.state,
          to: newState,
          sceneId: id,
        });
        return state;
      }

      const updatedScene = {
        ...scene,
        state: newState,
        version,
        lastModified: event.timestamp,
      };
      const newScenes = new Map(state.scenes);
      newScenes.set(id, updatedScene);
      return {
        ...state,
        scenes: newScenes,
        events: [...state.events, event],
      };
    }

    case 'SCENE_MOVED': {
      const { id, chapterId, newPosition } = payload;
      const scene = state.scenes.get(id);
      const chapter = state.chapters.get(chapterId);
      if (!scene || !chapter) return state;

      // Update scene position
      const updatedScene = {
        ...scene,
        position: newPosition,
        version,
        lastModified: event.timestamp,
      };
      const newScenes = new Map(state.scenes);
      newScenes.set(id, updatedScene);

      // Reorder other scenes in the chapter
      chapter.scenes.forEach(s => {
        if (s.id !== id && s.position >= newPosition) {
          const movedScene = {
            ...s,
            position: s.position + 1,
            version,
            lastModified: event.timestamp,
          };
          newScenes.set(s.id, movedScene);
        }
      });

      return {
        ...state,
        scenes: newScenes,
        events: [...state.events, event],
      };
    }

    case 'SCENE_DELETED': {
      const { id } = payload;
      const newScenes = new Map(state.scenes);
      newScenes.delete(id);
      return {
        ...state,
        scenes: newScenes,
        selectedSceneId: state.selectedSceneId === id ? null : state.selectedSceneId,
        events: [...state.events, event],
      };
    }

    case 'CHAPTER_CREATED': {
      const chapter: Chapter = {
        ...payload,
        version,
        lastModified: event.timestamp,
        state: 'planning',
        scenes: [],
      };
      const newChapters = new Map(state.chapters);
      newChapters.set(chapter.id, chapter);
      return {
        ...state,
        chapters: newChapters,
        events: [...state.events, event],
      };
    }

    case 'CHAPTER_UPDATED': {
      const { id, updates } = payload;
      const chapter = state.chapters.get(id);
      if (!chapter) return state;

      const updatedChapter = {
        ...chapter,
        ...updates,
        version,
        lastModified: event.timestamp,
      };
      const newChapters = new Map(state.chapters);
      newChapters.set(id, updatedChapter);
      return {
        ...state,
        chapters: newChapters,
        events: [...state.events, event],
      };
    }

    case 'CHAPTER_STATE_CHANGED': {
      const { id, newState } = payload;
      const chapter = state.chapters.get(id);
      if (!chapter) return state;

      // Validate state transition
      const allowedTransitions = chapterStateTransitions[chapter.state];
      if (!allowedTransitions.includes(newState)) {
        logger.error('Invalid chapter state transition', {
          from: chapter.state,
          to: newState,
          chapterId: id,
        });
        return state;
      }

      const updatedChapter = {
        ...chapter,
        state: newState,
        version,
        lastModified: event.timestamp,
      };
      const newChapters = new Map(state.chapters);
      newChapters.set(id, updatedChapter);
      return {
        ...state,
        chapters: newChapters,
        events: [...state.events, event],
      };
    }

    case 'CHAPTER_MOVED': {
      const { id, newPosition } = payload;
      const chapter = state.chapters.get(id);
      if (!chapter) return state;

      const updatedChapter = {
        ...chapter,
        position: newPosition,
        version,
        lastModified: event.timestamp,
      };
      const newChapters = new Map(state.chapters);
      newChapters.set(id, updatedChapter);

      // Reorder other chapters
      Array.from(state.chapters.values()).forEach(c => {
        if (c.id !== id && c.position >= newPosition) {
          const movedChapter = {
            ...c,
            position: c.position + 1,
            version,
            lastModified: event.timestamp,
          };
          newChapters.set(c.id, movedChapter);
        }
      });

      return {
        ...state,
        chapters: newChapters,
        events: [...state.events, event],
      };
    }

    case 'CHAPTER_DELETED': {
      const { id } = payload;
      const newChapters = new Map(state.chapters);
      newChapters.delete(id);
      return {
        ...state,
        chapters: newChapters,
        selectedChapterId: state.selectedChapterId === id ? null : state.selectedChapterId,
        events: [...state.events, event],
      };
    }

    case 'TIMELINE_EVENT_ADDED': {
      if (!state.timeline) return state;

      const timelineEvent: TimelineEvent = {
        ...payload,
        id: uuidv4(),
      };

      return {
        ...state,
        timeline: {
          ...state.timeline,
          events: [...state.timeline.events, timelineEvent],
          version,
          lastModified: event.timestamp,
        },
        events: [...state.events, event],
      };
    }

    case 'TIMELINE_EVENT_UPDATED': {
      if (!state.timeline) return state;

      const { id, updates } = payload;
      const updatedEvents = state.timeline.events.map(e =>
        e.id === id ? { ...e, ...updates } : e
      );

      return {
        ...state,
        timeline: {
          ...state.timeline,
          events: updatedEvents,
          version,
          lastModified: event.timestamp,
        },
        events: [...state.events, event],
      };
    }

    case 'TIMELINE_EVENT_DELETED': {
      if (!state.timeline) return state;

      const { id } = payload;
      const updatedEvents = state.timeline.events.filter(e => e.id !== id);

      return {
        ...state,
        timeline: {
          ...state.timeline,
          events: updatedEvents,
          version,
          lastModified: event.timestamp,
        },
        events: [...state.events, event],
      };
    }

    case 'TIMELINE_BRANCH_CREATED': {
      if (!state.timeline) return state;

      const branch: TimelineBranch = {
        ...payload,
        id: uuidv4(),
      };

      return {
        ...state,
        timeline: {
          ...state.timeline,
          branches: [...state.timeline.branches, branch],
          version,
          lastModified: event.timestamp,
        },
        events: [...state.events, event],
      };
    }

    case 'TIMELINE_BRANCH_UPDATED': {
      if (!state.timeline) return state;

      const { id, updates } = payload;
      const updatedBranches = state.timeline.branches.map(b =>
        b.id === id ? { ...b, ...updates } : b
      );

      return {
        ...state,
        timeline: {
          ...state.timeline,
          branches: updatedBranches,
          version,
          lastModified: event.timestamp,
        },
        events: [...state.events, event],
      };
    }

    case 'TIMELINE_BRANCH_DELETED': {
      if (!state.timeline) return state;

      const { id } = payload;
      const updatedBranches = state.timeline.branches.filter(b => b.id !== id);

      return {
        ...state,
        timeline: {
          ...state.timeline,
          branches: updatedBranches,
          version,
          lastModified: event.timestamp,
        },
        events: [...state.events, event],
      };
    }

    default:
      return state;
  }
}

// Provider
export const NarrativeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(narrativeReducer, initialState);
  const { trackEvent, trackError, startOperation, endOperation } = useMonitoring();
  const versionRef = useRef(0);

  // Helper to create and dispatch events
  const dispatchEvent = useCallback(async (type: NarrativeEventType, payload: any) => {
    const event: NarrativeEvent = {
      id: uuidv4(),
      type,
      payload,
      timestamp: Date.now(),
      version: ++versionRef.current,
    };

    try {
      dispatch(event);
      trackEvent('narrative_event_dispatched', { type, id: event.id });
      return event;
    } catch (error) {
      trackError(error as Error, { context: 'narrative_event_dispatch', event });
      throw error;
    }
  }, [trackEvent, trackError]);

  // Scene Commands
  const createScene = useCallback(async (data: Partial<Scene>) => {
    const operationId = startOperation('create_scene');
    try {
      const sceneId = uuidv4();
      await dispatchEvent('SCENE_CREATED', {
        ...data,
        id: sceneId,
      });
      return sceneId;
    } finally {
      endOperation(operationId);
    }
  }, [dispatchEvent, startOperation, endOperation]);

  const updateScene = useCallback(async (id: string, updates: Partial<Scene>) => {
    const operationId = startOperation('update_scene');
    try {
      await dispatchEvent('SCENE_UPDATED', { id, updates });
    } finally {
      endOperation(operationId);
    }
  }, [dispatchEvent, startOperation, endOperation]);

  const changeSceneState = useCallback(async (id: string, newState: SceneState) => {
    const operationId = startOperation('change_scene_state');
    try {
      await dispatchEvent('SCENE_STATE_CHANGED', { id, newState });
    } finally {
      endOperation(operationId);
    }
  }, [dispatchEvent, startOperation, endOperation]);

  const moveScene = useCallback(async (id: string, chapterId: string, newPosition: number) => {
    const operationId = startOperation('move_scene');
    try {
      await dispatchEvent('SCENE_MOVED', { id, chapterId, newPosition });
    } finally {
      endOperation(operationId);
    }
  }, [dispatchEvent, startOperation, endOperation]);

  const deleteScene = useCallback(async (id: string) => {
    const operationId = startOperation('delete_scene');
    try {
      await dispatchEvent('SCENE_DELETED', { id });
    } finally {
      endOperation(operationId);
    }
  }, [dispatchEvent, startOperation, endOperation]);

  // Chapter Commands
  const createChapter = useCallback(async (data: Partial<Chapter>) => {
    const operationId = startOperation('create_chapter');
    try {
      const chapterId = uuidv4();
      await dispatchEvent('CHAPTER_CREATED', {
        ...data,
        id: chapterId,
      });
      return chapterId;
    } finally {
      endOperation(operationId);
    }
  }, [dispatchEvent, startOperation, endOperation]);

  const updateChapter = useCallback(async (id: string, updates: Partial<Chapter>) => {
    const operationId = startOperation('update_chapter');
    try {
      await dispatchEvent('CHAPTER_UPDATED', { id, updates });
    } finally {
      endOperation(operationId);
    }
  }, [dispatchEvent, startOperation, endOperation]);

  const changeChapterState = useCallback(async (id: string, newState: ChapterState) => {
    const operationId = startOperation('change_chapter_state');
    try {
      await dispatchEvent('CHAPTER_STATE_CHANGED', { id, newState });
    } finally {
      endOperation(operationId);
    }
  }, [dispatchEvent, startOperation, endOperation]);

  const moveChapter = useCallback(async (id: string, newPosition: number) => {
    const operationId = startOperation('move_chapter');
    try {
      await dispatchEvent('CHAPTER_MOVED', { id, newPosition });
    } finally {
      endOperation(operationId);
    }
  }, [dispatchEvent, startOperation, endOperation]);

  const deleteChapter = useCallback(async (id: string) => {
    const operationId = startOperation('delete_chapter');
    try {
      await dispatchEvent('CHAPTER_DELETED', { id });
    } finally {
      endOperation(operationId);
    }
  }, [dispatchEvent, startOperation, endOperation]);

  // Timeline Commands
  const addTimelineEvent = useCallback(async (timelineEvent: Omit<TimelineEvent, 'id'>) => {
    const operationId = startOperation('add_timeline_event');
    try {
      const event = await dispatchEvent('TIMELINE_EVENT_ADDED', timelineEvent);
      return event.payload.id;
    } finally {
      endOperation(operationId);
    }
  }, [dispatchEvent, startOperation, endOperation]);

  const updateTimelineEvent = useCallback(async (id: string, updates: Partial<TimelineEvent>) => {
    const operationId = startOperation('update_timeline_event');
    try {
      await dispatchEvent('TIMELINE_EVENT_UPDATED', { id, updates });
    } finally {
      endOperation(operationId);
    }
  }, [dispatchEvent, startOperation, endOperation]);

  const deleteTimelineEvent = useCallback(async (id: string) => {
    const operationId = startOperation('delete_timeline_event');
    try {
      await dispatchEvent('TIMELINE_EVENT_DELETED', { id });
    } finally {
      endOperation(operationId);
    }
  }, [dispatchEvent, startOperation, endOperation]);

  const createTimelineBranch = useCallback(async (branch: Omit<TimelineBranch, 'id'>) => {
    const operationId = startOperation('create_timeline_branch');
    try {
      const event = await dispatchEvent('TIMELINE_BRANCH_CREATED', branch);
      return event.payload.id;
    } finally {
      endOperation(operationId);
    }
  }, [dispatchEvent, startOperation, endOperation]);

  const updateTimelineBranch = useCallback(async (id: string, updates: Partial<TimelineBranch>) => {
    const operationId = startOperation('update_timeline_branch');
    try {
      await dispatchEvent('TIMELINE_BRANCH_UPDATED', { id, updates });
    } finally {
      endOperation(operationId);
    }
  }, [dispatchEvent, startOperation, endOperation]);

  const deleteTimelineBranch = useCallback(async (id: string) => {
    const operationId = startOperation('delete_timeline_branch');
    try {
      await dispatchEvent('TIMELINE_BRANCH_DELETED', { id });
    } finally {
      endOperation(operationId);
    }
  }, [dispatchEvent, startOperation, endOperation]);

  // Selection Commands
  const selectScene = useCallback((id: string | null) => {
    const operationId = startOperation('select_scene');
    try {
      if (id && !state.scenes.has(id)) {
        throw new Error(`Scene with id ${id} not found`);
      }
      state.selectedSceneId = id;
      trackEvent('scene_selected', { id });
    } catch (error) {
      trackError(error as Error, { context: 'select_scene', id });
      throw error;
    } finally {
      endOperation(operationId);
    }
  }, [state, trackEvent, trackError, startOperation, endOperation]);

  const selectChapter = useCallback((id: string | null) => {
    const operationId = startOperation('select_chapter');
    try {
      if (id && !state.chapters.has(id)) {
        throw new Error(`Chapter with id ${id} not found`);
      }
      state.selectedChapterId = id;
      trackEvent('chapter_selected', { id });
    } catch (error) {
      trackError(error as Error, { context: 'select_chapter', id });
      throw error;
    } finally {
      endOperation(operationId);
    }
  }, [state, trackEvent, trackError, startOperation, endOperation]);

  // Queries
  const getScene = useCallback((id: string): Scene | null => {
    return state.scenes.get(id) || null;
  }, [state.scenes]);

  const getChapter = useCallback((id: string): Chapter | null => {
    return state.chapters.get(id) || null;
  }, [state.chapters]);

  const getTimelineEvent = useCallback((id: string): TimelineEvent | null => {
    return state.timeline?.events.find(e => e.id === id) || null;
  }, [state.timeline]);

  const getTimelineBranch = useCallback((id: string): TimelineBranch | null => {
    return state.timeline?.branches.find(b => b.id === id) || null;
  }, [state.timeline]);

  const getSelectedScene = useCallback((): Scene | null => {
    return state.selectedSceneId ? state.scenes.get(state.selectedSceneId) || null : null;
  }, [state.selectedSceneId, state.scenes]);

  const getSelectedChapter = useCallback((): Chapter | null => {
    return state.selectedChapterId ? state.chapters.get(state.selectedChapterId) || null : null;
  }, [state.selectedChapterId, state.chapters]);

  const getAllScenes = useCallback((): Scene[] => {
    return Array.from(state.scenes.values());
  }, [state.scenes]);

  const getAllChapters = useCallback((): Chapter[] => {
    return Array.from(state.chapters.values());
  }, [state.chapters]);

  const getSceneHistory = useCallback((id: string): NarrativeEvent[] => {
    return state.events.filter(event => 
      event.payload.id === id || 
      event.payload.sceneId === id
    );
  }, [state.events]);

  const getChapterHistory = useCallback((id: string): NarrativeEvent[] => {
    return state.events.filter(event => 
      event.payload.id === id || 
      event.payload.chapterId === id
    );
  }, [state.events]);

  const value = React.useMemo(() => ({
    // Scene Commands
    createScene,
    updateScene,
    changeSceneState,
    moveScene,
    deleteScene,
    
    // Chapter Commands
    createChapter,
    updateChapter,
    changeChapterState,
    moveChapter,
    deleteChapter,
    
    // Timeline Commands
    addTimelineEvent,
    updateTimelineEvent,
    deleteTimelineEvent,
    createTimelineBranch,
    updateTimelineBranch,
    deleteTimelineBranch,
    
    // Selection Commands
    selectScene,
    selectChapter,
    
    // Queries
    getScene,
    getChapter,
    getTimelineEvent,
    getTimelineBranch,
    getSelectedScene,
    getSelectedChapter,
    getAllScenes,
    getAllChapters,
    getSceneHistory,
    getChapterHistory,
    
    // State
    isProcessing: state.isProcessing,
    error: state.error,
  }), [
    createScene,
    updateScene,
    changeSceneState,
    moveScene,
    deleteScene,
    createChapter,
    updateChapter,
    changeChapterState,
    moveChapter,
    deleteChapter,
    addTimelineEvent,
    updateTimelineEvent,
    deleteTimelineEvent,
    createTimelineBranch,
    updateTimelineBranch,
    deleteTimelineBranch,
    selectScene,
    selectChapter,
    getScene,
    getChapter,
    getTimelineEvent,
    getTimelineBranch,
    getSelectedScene,
    getSelectedChapter,
    getAllScenes,
    getAllChapters,
    getSceneHistory,
    getChapterHistory,
    state.isProcessing,
    state.error,
  ]);

  return (
    <NarrativeContext.Provider value={value}>
      {children}
    </NarrativeContext.Provider>
  );
};

// Hook
export const useNarrative = () => {
  const context = useContext(NarrativeContext);
  if (!context) {
    throw new Error('useNarrative must be used within a NarrativeProvider');
  }
  return context;
};

// HOC
export const withNarrative = <P extends object>(
  WrappedComponent: React.ComponentType<P>
) => {
  return function WithNarrativeWrapper(props: P) {
    const narrative = useNarrative();
    return <WrappedComponent {...props} narrative={narrative} />;
  };
}; 