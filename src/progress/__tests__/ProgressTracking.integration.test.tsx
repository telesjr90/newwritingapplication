import { render, screen, waitFor } from '@testing-library/react';
import { ProgressDashboard } from '../ProgressDashboard';
import { useProgressStore } from '../store';
import { WritingGoal, WritingSession } from '../types';

// Mock store initial state
const mockGoal: WritingGoal = {
  id: 'goal-1',
  title: 'Write Chapter 1',
  description: 'Complete the first chapter draft',
  wordCount: 2000,
  completed: false,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
};

const mockSession: WritingSession = {
  id: 'session-1',
  projectId: 'project-1',
  goalIds: ['goal-1'],
  startTime: new Date('2024-01-01T10:00:00'),
  wordCount: 500,
};

describe('Progress Tracking Integration', () => {
  beforeEach(() => {
    const store = useProgressStore.getState();
    store.addGoal({
      title: mockGoal.title,
      description: mockGoal.description,
      wordCount: mockGoal.wordCount,
    });

    const session = store.startSession(
      mockSession.projectId,
      mockSession.goalIds
    );
    store.updateSession(session.id, mockSession.wordCount);
  });

  afterEach(() => {
    useProgressStore.destroy();
  });

  it('displays goal progress and updates when session changes', async () => {
    render(<ProgressDashboard />);

    // Verify initial goal display
    expect(screen.getByText(mockGoal.title)).toBeInTheDocument();
    expect(
      screen.getByText(`${mockSession.wordCount} / ${mockGoal.wordCount} words`)
    ).toBeInTheDocument();

    // Update session word count
    const store = useProgressStore.getState();
    const sessions = Object.values(store.sessions);
    const currentSession = sessions[0];
    store.updateSession(currentSession.id, 1000);

    // Verify updated progress
    await waitFor(() => {
      expect(screen.getByText('1000 / 2000 words')).toBeInTheDocument();
    });
  });

  it('updates metrics when completing a goal', async () => {
    render(<ProgressDashboard />);

    const store = useProgressStore.getState();
    const goals = Object.values(store.goals);
    const goal = goals[0];

    // Complete the goal
    store.completeGoal(goal.id);

    // Verify metrics update
    await waitFor(() => {
      const completedGoals = screen.getByText(/Completed Goals: 1/i);
      expect(completedGoals).toBeInTheDocument();
    });
  });

  it('maintains session history and calculates focus time', async () => {
    render(<ProgressDashboard />);

    const store = useProgressStore.getState();
    const sessions = Object.values(store.sessions);
    const currentSession = sessions[0];

    // Simulate session progress
    store.updateSession(currentSession.id, 750);
    store.pauseSession(currentSession.id);

    // Wait 1 second
    await new Promise(resolve => setTimeout(resolve, 1000));

    store.resumeSession(currentSession.id);
    store.updateSession(currentSession.id, 1000);
    store.endSession(currentSession.id);

    // Verify focus time tracking
    await waitFor(() => {
      const focusTime = screen.getByText(/Focus Time/i);
      expect(focusTime).toBeInTheDocument();
      expect(screen.getByText(/1000 words/i)).toBeInTheDocument();
    });
  });

  it('generates and displays progress snapshots', async () => {
    render(<ProgressDashboard />);

    const store = useProgressStore.getState();
    store.takeSnapshot();

    // Verify snapshot display
    await waitFor(() => {
      const history = screen.getByTestId('progress-history');
      expect(history).toBeInTheDocument();
      expect(history).toHaveTextContent(mockGoal.title);
      expect(history).toHaveTextContent(`${mockSession.wordCount}`);
    });
  });

  it('handles multiple active goals and sessions', async () => {
    const store = useProgressStore.getState();

    // Add second goal
    store.addGoal({
      title: 'Write Chapter 2',
      description: 'Complete the second chapter draft',
      wordCount: 2500,
    });

    // Start new session for second goal
    const secondSession = store.startSession('project-1', [
      Object.keys(store.goals)[1],
    ]);
    store.updateSession(secondSession.id, 300);

    render(<ProgressDashboard />);

    // Verify both goals and sessions are displayed
    expect(screen.getByText('Write Chapter 1')).toBeInTheDocument();
    expect(screen.getByText('Write Chapter 2')).toBeInTheDocument();
    expect(screen.getByText('500 / 2000 words')).toBeInTheDocument();
    expect(screen.getByText('300 / 2500 words')).toBeInTheDocument();
  });

  it('updates visualization when progress changes', async () => {
    render(<ProgressDashboard />);

    const store = useProgressStore.getState();
    const sessions = Object.values(store.sessions);
    const currentSession = sessions[0];

    // Update progress
    store.updateSession(currentSession.id, 1500);

    // Verify chart update
    await waitFor(() => {
      const chart = screen.getByTestId('progress-chart');
      expect(chart).toBeInTheDocument();
      expect(chart).toHaveTextContent('75%'); // 1500/2000 = 75%
    });
  });
});
