import { StateCreator, create } from 'zustand';
import { PersistOptions, persist } from 'zustand/middleware';
import {
  GoalUpdateEvent,
  ProgressSnapshot,
  SessionUpdateEvent,
  WritingGoal,
  WritingMetrics,
  WritingSession,
} from './types';

interface ProgressState {
  goals: Record<string, WritingGoal>;
  sessions: Record<string, WritingSession>;
  metrics: WritingMetrics;
  history: ProgressSnapshot[];
  events: Array<GoalUpdateEvent | SessionUpdateEvent>;

  // Goal actions
  addGoal: (goal: Omit<WritingGoal, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateGoal: (goalId: string, updates: Partial<WritingGoal>) => void;
  completeGoal: (goalId: string) => void;
  deleteGoal: (goalId: string) => void;

  // Session actions
  startSession: (projectId: string, goalIds: string[]) => WritingSession;
  updateSession: (sessionId: string, wordCount: number) => void;
  pauseSession: (sessionId: string) => void;
  resumeSession: (sessionId: string) => void;
  endSession: (sessionId: string) => void;

  // Metrics actions
  updateMetrics: (updates: Partial<WritingMetrics>) => void;
  takeSnapshot: () => void;
}

type ProgressPersist = (
  config: StateCreator<ProgressState>,
  options: PersistOptions<ProgressState>
) => StateCreator<ProgressState>;

export const useProgressStore = create<ProgressState>()(
  (persist as ProgressPersist)(
    (set, get) => ({
      goals: {},
      sessions: {},
      metrics: {
        dailyWordCount: {
          target: 1000,
          current: 0,
          history: [],
        },
        weeklyProgress: {
          target: 5000,
          current: 0,
          completedGoals: 0,
          totalGoals: 0,
        },
        focusTime: {
          daily: 0,
          weekly: 0,
          average: 0,
        },
        consistency: {
          streakDays: 0,
          daysActive: 0,
          totalDays: 0,
        },
      },
      history: [],
      events: [],

      addGoal: goal =>
        set(state => {
          const id = crypto.randomUUID();
          const timestamp = new Date();
          const newGoal: WritingGoal = {
            ...goal,
            id,
            createdAt: timestamp,
            updatedAt: timestamp,
            completed: false,
          };

          const event: GoalUpdateEvent = {
            type: 'created',
            goalId: id,
            timestamp,
          };

          return {
            goals: { ...state.goals, [id]: newGoal },
            events: [...state.events, event],
          };
        }),

      updateGoal: (goalId, updates) =>
        set(state => {
          const goal = state.goals[goalId];
          if (!goal) return state;

          const timestamp = new Date();
          const updatedGoal = {
            ...goal,
            ...updates,
            updatedAt: timestamp,
          };

          const event: GoalUpdateEvent = {
            type: 'updated',
            goalId,
            timestamp,
            changes: updates,
          };

          return {
            goals: { ...state.goals, [goalId]: updatedGoal },
            events: [...state.events, event],
          };
        }),

      completeGoal: goalId =>
        set(state => {
          const goal = state.goals[goalId];
          if (!goal) return state;

          const timestamp = new Date();
          const completedGoal = {
            ...goal,
            completed: true,
            updatedAt: timestamp,
          };

          const event: GoalUpdateEvent = {
            type: 'completed',
            goalId,
            timestamp,
          };

          return {
            goals: { ...state.goals, [goalId]: completedGoal },
            events: [...state.events, event],
          };
        }),

      deleteGoal: goalId =>
        set(state => {
          const { [goalId]: deletedGoal, ...remainingGoals } = state.goals;
          if (!deletedGoal) return state;

          const event: GoalUpdateEvent = {
            type: 'deleted',
            goalId,
            timestamp: new Date(),
          };

          return {
            goals: remainingGoals,
            events: [...state.events, event],
          };
        }),

      startSession: (projectId, goalIds) => {
        const session: WritingSession = {
          id: crypto.randomUUID(),
          projectId,
          goalIds,
          startTime: new Date(),
          wordCount: 0,
          pausedAt: undefined,
          endTime: undefined,
        };

        const event: SessionUpdateEvent = {
          type: 'started',
          sessionId: session.id,
          timestamp: session.startTime,
          goalIds,
        };

        set(state => ({
          sessions: { ...state.sessions, [session.id]: session },
          events: [...state.events, event],
        }));

        return session;
      },

      updateSession: (sessionId, wordCount) =>
        set(state => {
          const session = state.sessions[sessionId];
          if (!session) return state;

          const updatedSession = {
            ...session,
            wordCount,
          };

          const event: SessionUpdateEvent = {
            type: 'updated',
            sessionId,
            timestamp: new Date(),
            wordCount,
          };

          return {
            sessions: { ...state.sessions, [sessionId]: updatedSession },
            events: [...state.events, event],
          };
        }),

      pauseSession: sessionId =>
        set(state => {
          const session = state.sessions[sessionId];
          if (!session) return state;

          const timestamp = new Date();
          const pausedSession = {
            ...session,
            pausedAt: timestamp,
          };

          const event: SessionUpdateEvent = {
            type: 'paused',
            sessionId,
            timestamp,
          };

          return {
            sessions: { ...state.sessions, [sessionId]: pausedSession },
            events: [...state.events, event],
          };
        }),

      resumeSession: sessionId =>
        set(state => {
          const session = state.sessions[sessionId];
          if (!session) return state;

          const timestamp = new Date();
          const resumedSession = {
            ...session,
            pausedAt: undefined,
          };

          const event: SessionUpdateEvent = {
            type: 'resumed',
            sessionId,
            timestamp,
          };

          return {
            sessions: { ...state.sessions, [sessionId]: resumedSession },
            events: [...state.events, event],
          };
        }),

      endSession: sessionId =>
        set(state => {
          const session = state.sessions[sessionId];
          if (!session) return state;

          const timestamp = new Date();
          const endedSession = {
            ...session,
            endTime: timestamp,
          };

          const event: SessionUpdateEvent = {
            type: 'ended',
            sessionId,
            timestamp,
            duration: timestamp.getTime() - session.startTime.getTime(),
            wordCount: session.wordCount,
          };

          return {
            sessions: { ...state.sessions, [sessionId]: endedSession },
            events: [...state.events, event],
          };
        }),

      updateMetrics: updates =>
        set(state => ({
          metrics: {
            ...state.metrics,
            ...updates,
          },
        })),

      takeSnapshot: () =>
        set(state => {
          const snapshot: ProgressSnapshot = {
            timestamp: new Date(),
            metrics: state.metrics,
            activeGoals: Object.values(state.goals).filter(g => !g.completed),
            recentSessions: Object.values(state.sessions)
              .filter(s => !s.endTime)
              .slice(-5),
          };

          return {
            history: [...state.history, snapshot],
          };
        }),
    }),
    {
      name: 'writing-progress',
      version: 1,
    }
  )
);
