import create from 'zustand';
import { persist } from 'zustand/middleware';

export interface WritingGoal {
  id: string;
  type: 'daily' | 'weekly' | 'monthly' | 'project';
  target: number;
  current: number;
  unit: 'words' | 'pages' | 'chapters' | 'scenes';
  startDate: string;
  endDate?: string;
  completed: boolean;
}

export interface WritingSession {
  id: string;
  startTime: string;
  endTime?: string;
  wordCount: number;
  projectId: string;
  chapterId?: string;
  sceneId?: string;
}

export interface WritingProgress {
  // State
  goals: Record<string, WritingGoal>;
  sessions: Record<string, WritingSession>;
  currentSession: string | null;
  dailyWordCount: number;
  weeklyWordCount: number;
  monthlyWordCount: number;
  streakDays: number;
  lastWritingDay: string | null;

  // Actions
  addGoal: (goal: Omit<WritingGoal, 'id'>) => string;
  updateGoal: (id: string, updates: Partial<WritingGoal>) => void;
  deleteGoal: (id: string) => void;
  startSession: (projectId: string, chapterId?: string, sceneId?: string) => string;
  endSession: (wordCount: number) => void;
  updateWordCount: (count: number) => void;
  resetDailyCounts: () => void;
  updateStreak: () => void;
}

export const useWritingProgress = create<WritingProgress>()(
  persist(
    (set, get) => ({
      // Initial state
      goals: {},
      sessions: {},
      currentSession: null,
      dailyWordCount: 0,
      weeklyWordCount: 0,
      monthlyWordCount: 0,
      streakDays: 0,
      lastWritingDay: null,

      // Actions
      addGoal: (goal) => {
        const id = crypto.randomUUID();
        set((state) => ({
          goals: {
            ...state.goals,
            [id]: {
              ...goal,
              id,
              current: 0,
              completed: false,
            },
          },
        }));
        return id;
      },

      updateGoal: (id, updates) =>
        set((state) => ({
          goals: {
            ...state.goals,
            [id]: {
              ...state.goals[id],
              ...updates,
            },
          },
        })),

      deleteGoal: (id) =>
        set((state) => {
          const { [id]: _, ...remainingGoals } = state.goals;
          return { goals: remainingGoals };
        }),

      startSession: (projectId, chapterId, sceneId) => {
        const id = crypto.randomUUID();
        const session: WritingSession = {
          id,
          startTime: new Date().toISOString(),
          wordCount: 0,
          projectId,
          chapterId,
          sceneId,
        };

        set((state) => ({
          sessions: {
            ...state.sessions,
            [id]: session,
          },
          currentSession: id,
        }));

        return id;
      },

      endSession: (wordCount) =>
        set((state) => {
          if (!state.currentSession) {return state;}

          const session = state.sessions[state.currentSession];
          return {
            sessions: {
              ...state.sessions,
              [state.currentSession]: {
                ...session,
                endTime: new Date().toISOString(),
                wordCount,
              },
            },
            currentSession: null,
            dailyWordCount: state.dailyWordCount + wordCount,
            weeklyWordCount: state.weeklyWordCount + wordCount,
            monthlyWordCount: state.monthlyWordCount + wordCount,
          };
        }),

      updateWordCount: (count) =>
        set((state) => ({
          dailyWordCount: state.dailyWordCount + count,
          weeklyWordCount: state.weeklyWordCount + count,
          monthlyWordCount: state.monthlyWordCount + count,
        })),

      resetDailyCounts: () =>
        set((state) => ({
          dailyWordCount: 0,
          lastWritingDay: new Date().toISOString().split('T')[0],
        })),

      updateStreak: () =>
        set((state) => {
          const today = new Date().toISOString().split('T')[0];
          const lastDay = state.lastWritingDay;

          if (!lastDay) {
            return {
              streakDays: 1,
              lastWritingDay: today,
            };
          }

          const dayDiff = Math.floor(
            (new Date(today).getTime() - new Date(lastDay).getTime()) / (1000 * 60 * 60 * 24)
          );

          return {
            streakDays: dayDiff === 1 ? state.streakDays + 1 : 1,
            lastWritingDay: today,
          };
        }),
    }),
    {
      name: 'writing-progress-storage',
      getStorage: () => localStorage,
    }
  )
);
