import { render, screen } from '@testing-library/react';
import { ProgressDashboard } from './ProgressDashboard';
import { useProgressStore } from './store';

// Mock the store
jest.mock('./store', () => ({
  useProgressStore: jest.fn(),
}));

const mockMetrics = {
  dailyWordCount: {
    target: 1000,
    current: 500,
    history: [
      { date: new Date('2024-01-01'), count: 800 },
      { date: new Date('2024-01-02'), count: 1200 },
    ],
  },
  weeklyProgress: {
    target: 5000,
    current: 2500,
    completedGoals: 3,
    totalGoals: 5,
  },
  focusTime: {
    daily: 3600, // 1 hour in seconds
    weekly: 18000, // 5 hours in seconds
    average: 7200, // 2 hours in seconds
  },
  consistency: {
    streakDays: 5,
    daysActive: 20,
    totalDays: 30,
  },
};

const mockGoals = {
  'goal-1': {
    id: 'goal-1',
    title: 'Complete Chapter 1',
    description: 'Write the first chapter of the novel',
    targetWordCount: 2000,
    deadline: new Date('2024-02-01'),
    completed: false,
    progress: 75,
    category: 'project' as const,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-15'),
  },
};

const mockSessions = {
  'session-1': {
    id: 'session-1',
    startTime: new Date('2024-01-15T10:00:00'),
    wordCount: 500,
    projectId: 'project-1',
    goals: ['goal-1'],
  },
};

describe('ProgressDashboard', () => {
  beforeEach(() => {
    (useProgressStore as jest.Mock).mockReturnValue({
      metrics: mockMetrics,
      goals: mockGoals,
      sessions: mockSessions,
    });
  });

  it('renders daily progress section', () => {
    render(<ProgressDashboard />);

    expect(screen.getByText('Daily Progress')).toBeInTheDocument();
    expect(screen.getByText(/Word Count: 500 \/ 1000/)).toBeInTheDocument();
  });

  it('renders weekly progress section', () => {
    render(<ProgressDashboard />);

    expect(screen.getByText('Weekly Progress')).toBeInTheDocument();
    expect(screen.getByText(/Goals Completed: 3 \/ 5/)).toBeInTheDocument();
    expect(screen.getByText(/Total Words: 2500 \/ 5000/)).toBeInTheDocument();
  });

  it('renders focus time section', () => {
    render(<ProgressDashboard />);

    expect(screen.getByText('Focus Time')).toBeInTheDocument();
    expect(screen.getByText('60 min')).toBeInTheDocument(); // daily
    expect(screen.getByText('300 min')).toBeInTheDocument(); // weekly
    expect(screen.getByText('120 min')).toBeInTheDocument(); // average
  });

  it('renders writing consistency section', () => {
    render(<ProgressDashboard />);

    expect(screen.getByText('Writing Consistency')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument(); // streak days
    expect(screen.getByText('20')).toBeInTheDocument(); // days active
    expect(screen.getByText('67%')).toBeInTheDocument(); // consistency percentage
  });

  it('renders active goals section', () => {
    render(<ProgressDashboard />);

    expect(screen.getByText('Active Goals')).toBeInTheDocument();
    expect(screen.getByText('Complete Chapter 1')).toBeInTheDocument();
    expect(
      screen.getByText('Write the first chapter of the novel')
    ).toBeInTheDocument();
    expect(screen.getByText(/Due: Jan 1/)).toBeInTheDocument();
  });

  it('handles empty data gracefully', () => {
    (useProgressStore as jest.Mock).mockReturnValue({
      metrics: {
        dailyWordCount: { target: 0, current: 0, history: [] },
        weeklyProgress: {
          target: 0,
          current: 0,
          completedGoals: 0,
          totalGoals: 0,
        },
        focusTime: { daily: 0, weekly: 0, average: 0 },
        consistency: { streakDays: 0, daysActive: 0, totalDays: 0 },
      },
      goals: {},
      sessions: {},
    });

    render(<ProgressDashboard />);

    expect(screen.getByText('Daily Progress')).toBeInTheDocument();
    expect(screen.getByText(/Word Count: 0 \/ 0/)).toBeInTheDocument();
    expect(screen.getByText(/Goals Completed: 0 \/ 0/)).toBeInTheDocument();
  });
});
