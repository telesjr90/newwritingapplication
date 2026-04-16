import { renderHook } from '@testing-library/react-hooks';
import { act } from 'react-dom/test-utils';
import { useProgressStore } from './store';
import { WritingGoal, WritingSession } from './types';

describe('useProgressStore', () => {
  beforeEach(() => {
    // Clear the store before each test
    const { result } = renderHook(() => useProgressStore());
    act(() => {
      result.current.goals = {};
      result.current.sessions = {};
      result.current.events = [];
      result.current.history = [];
    });
  });

  describe('goal management', () => {
    it('adds a new goal', () => {
      const { result } = renderHook(() => useProgressStore());
      const newGoal = {
        title: 'Test Goal',
        description: 'Test Description',
        targetWordCount: 1000,
        deadline: new Date('2024-02-01'),
        category: 'daily' as const,
      };

      act(() => {
        result.current.addGoal(newGoal);
      });

      const goals = Object.values(result.current.goals) as WritingGoal[];
      expect(goals).toHaveLength(1);
      expect(goals[0]).toMatchObject({
        ...newGoal,
        completed: false,
        progress: 0,
      });
      expect(goals[0].id).toBeDefined();
      expect(goals[0].createdAt).toBeDefined();
      expect(goals[0].updatedAt).toBeDefined();
    });

    it('updates an existing goal', () => {
      const { result } = renderHook(() => useProgressStore());
      let goalId = '';

      act(() => {
        result.current.addGoal({
          title: 'Original Title',
          description: 'Original Description',
          targetWordCount: 1000,
          deadline: new Date('2024-02-01'),
          category: 'daily' as const,
        });
        goalId = Object.keys(result.current.goals)[0];
      });

      act(() => {
        result.current.updateGoal(goalId, {
          title: 'Updated Title',
          progress: 50,
        });
      });

      const updatedGoal = result.current.goals[goalId] as WritingGoal;
      expect(updatedGoal.title).toBe('Updated Title');
      expect(updatedGoal.progress).toBe(50);
      expect(updatedGoal.description).toBe('Original Description');
    });

    it('completes a goal', () => {
      const { result } = renderHook(() => useProgressStore());
      let goalId = '';

      act(() => {
        result.current.addGoal({
          title: 'Test Goal',
          description: 'Test Description',
          targetWordCount: 1000,
          deadline: new Date('2024-02-01'),
          category: 'daily' as const,
        });
        goalId = Object.keys(result.current.goals)[0];
      });

      act(() => {
        result.current.completeGoal(goalId);
      });

      const completedGoal = result.current.goals[goalId] as WritingGoal;
      expect(completedGoal.completed).toBe(true);
      expect(completedGoal.progress).toBe(100);
    });

    it('deletes a goal', () => {
      const { result } = renderHook(() => useProgressStore());
      let goalId = '';

      act(() => {
        result.current.addGoal({
          title: 'Test Goal',
          description: 'Test Description',
          targetWordCount: 1000,
          deadline: new Date('2024-02-01'),
          category: 'daily' as const,
        });
        goalId = Object.keys(result.current.goals)[0];
      });

      act(() => {
        result.current.deleteGoal(goalId);
      });

      expect(Object.keys(result.current.goals)).toHaveLength(0);
    });
  });

  describe('session management', () => {
    it('starts a new session', () => {
      const { result } = renderHook(() => useProgressStore());

      act(() => {
        result.current.startSession('project-1', ['goal-1']);
      });

      const sessions = Object.values(
        result.current.sessions
      ) as WritingSession[];
      expect(sessions).toHaveLength(1);
      expect(sessions[0]).toMatchObject({
        projectId: 'project-1',
        goals: ['goal-1'],
        wordCount: 0,
      });
      expect(sessions[0].id).toBeDefined();
      expect(sessions[0].startTime).toBeDefined();
      expect(sessions[0].endTime).toBeUndefined();
    });

    it('updates session word count', () => {
      const { result } = renderHook(() => useProgressStore());
      let sessionId = '';

      act(() => {
        result.current.startSession('project-1', ['goal-1']);
        sessionId = Object.keys(result.current.sessions)[0];
      });

      act(() => {
        result.current.updateSession(sessionId, 500);
      });

      const session = result.current.sessions[sessionId] as WritingSession;
      expect(session.wordCount).toBe(500);
    });

    it('ends a session', () => {
      const { result } = renderHook(() => useProgressStore());
      let sessionId = '';

      act(() => {
        result.current.startSession('project-1', ['goal-1']);
        sessionId = Object.keys(result.current.sessions)[0];
      });

      act(() => {
        result.current.endSession(sessionId);
      });

      const session = result.current.sessions[sessionId] as WritingSession;
      expect(session.endTime).toBeDefined();
    });
  });

  describe('metrics and snapshots', () => {
    it('updates metrics', () => {
      const { result } = renderHook(() => useProgressStore());

      act(() => {
        result.current.updateMetrics({
          dailyWordCount: {
            target: 2000,
            current: 1000,
            history: [],
          },
        });
      });

      expect(result.current.metrics.dailyWordCount.target).toBe(2000);
      expect(result.current.metrics.dailyWordCount.current).toBe(1000);
    });

    it('takes a snapshot of current progress', () => {
      const { result } = renderHook(() => useProgressStore());

      act(() => {
        result.current.addGoal({
          title: 'Test Goal',
          description: 'Test Description',
          targetWordCount: 1000,
          deadline: new Date('2024-02-01'),
          category: 'daily' as const,
        });

        result.current.startSession('project-1', ['goal-1']);
        result.current.takeSnapshot();
      });

      expect(result.current.history).toHaveLength(1);
      expect(result.current.history[0].timestamp).toBeDefined();
      expect(result.current.history[0].metrics).toBeDefined();
      expect(result.current.history[0].activeGoals).toBeDefined();
      expect(result.current.history[0].recentSessions).toBeDefined();
    });
  });
});
