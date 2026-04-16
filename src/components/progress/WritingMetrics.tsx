import React, { useCallback, useMemo } from 'react';
import { WritingSession } from '@/components/progress/PredictiveAnalytics';

interface SessionStats {
  peakHours: string[];
  averageSessionLength: number;
  totalSessions: number;
  totalWords: number;
  averageWordsPerSession: number;
  qualityScores: {
    style: string;
    structure: string;
    overall: string;
  };
}

interface WritingMetricsProps {
  sessions: WritingSession[];
  onSessionClick?: (session: WritingSession) => void;
}

const calculateGrade = (score: number): string => {
  if (score >= 97) {return 'A+';}
  if (score >= 93) {return 'A';}
  if (score >= 90) {return 'A-';}
  if (score >= 87) {return 'B+';}
  if (score >= 83) {return 'B';}
  if (score >= 80) {return 'B-';}
  if (score >= 77) {return 'C+';}
  if (score >= 73) {return 'C';}
  if (score >= 70) {return 'C-';}
  if (score >= 67) {return 'D+';}
  if (score >= 63) {return 'D';}
  if (score >= 60) {return 'D-';}
  return 'F';
};

export const WritingMetrics: React.FC<WritingMetricsProps> = ({
  sessions,
  onSessionClick,
}) => {
  const stats = useMemo<SessionStats>(() => {
    if (sessions.length === 0) {
      return {
        peakHours: [],
        averageSessionLength: 0,
        totalSessions: 0,
        totalWords: 0,
        averageWordsPerSession: 0,
        qualityScores: {
          style: 'N/A',
          structure: 'N/A',
          overall: 'N/A',
        },
      };
    }

    // Calculate peak hours
    const hourCounts = new Map<number, number>();
    sessions.forEach(session => {
      const hour = new Date(session.startTime).getHours();
      hourCounts.set(hour, (hourCounts.get(hour) || 0) + 1);
    });

    const peakHours = Array.from(hourCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([hour]) => {
        const timeStr = new Date(0, 0, 0, hour).toLocaleTimeString('en-US', {
          hour: 'numeric',
          hour12: true,
        });
        return timeStr;
      });

    // Calculate session stats
    const totalSessions = sessions.length;
    const totalWords = sessions.reduce(
      (sum, session) => sum + session.wordCount,
      0
    );
    const totalMinutes = sessions.reduce(
      (sum, session) => sum + (session.endTime - session.startTime) / 60000,
      0
    );
    const averageSessionLength = totalMinutes / totalSessions;
    const averageWordsPerSession = totalWords / totalSessions;

    // Calculate quality scores
    const averageQuality =
      sessions.reduce((sum, session) => sum + session.quality, 0) /
      totalSessions;
    const styleScore = calculateGrade(averageQuality * 100);
    const structureScore = calculateGrade(averageQuality * 95); // Example calculation
    const overallScore = calculateGrade(averageQuality * 97); // Example calculation

    return {
      peakHours,
      averageSessionLength,
      totalSessions,
      totalWords,
      averageWordsPerSession,
      qualityScores: {
        style: styleScore,
        structure: structureScore,
        overall: overallScore,
      },
    };
  }, [sessions]);

  const formatDuration = useCallback((minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  }, []);

  return (
    <div className="writing-metrics">
      <div className="metrics-header">
        <h3>Writing Metrics</h3>
        <span className="session-count">{stats.totalSessions} Sessions</span>
      </div>

      <div className="metrics-grid">
        <div className="metric-item">
          <span className="label">Peak Writing Hours</span>
          <div className="peak-hours">
            {stats.peakHours.map((hour, index) => (
              <span key={index} className="peak-hour">
                {hour}
              </span>
            ))}
          </div>
        </div>

        <div className="metric-item">
          <span className="label">Average Session</span>
          <span className="value">
            {formatDuration(stats.averageSessionLength)}
          </span>
        </div>

        <div className="metric-item">
          <span className="label">Total Words</span>
          <span className="value">{stats.totalWords.toLocaleString()}</span>
        </div>

        <div className="metric-item">
          <span className="label">Words per Session</span>
          <span className="value">
            {Math.round(stats.averageWordsPerSession).toLocaleString()}
          </span>
        </div>
      </div>

      <div className="quality-scores">
        <h4>Quality Scores</h4>
        <div className="scores-grid">
          <div className="score-item">
            <span className="score-label">Style</span>
            <span className="score-value">{stats.qualityScores.style}</span>
          </div>
          <div className="score-item">
            <span className="score-label">Structure</span>
            <span className="score-value">{stats.qualityScores.structure}</span>
          </div>
          <div className="score-item">
            <span className="score-label">Overall</span>
            <span className="score-value">{stats.qualityScores.overall}</span>
          </div>
        </div>
      </div>

      <div className="recent-sessions">
        <h4>Recent Sessions</h4>
        <div className="sessions-list">
          {sessions
            .slice(-3)
            .reverse()
            .map((session, index) => (
              <div
                key={index}
                className="session-item"
                onClick={() => onSessionClick?.(session)}
              >
                <div className="session-header">
                  <span className="session-date">
                    {new Date(session.startTime).toLocaleDateString()}
                  </span>
                  <span className="session-duration">
                    {formatDuration(
                      (session.endTime - session.startTime) / 60000
                    )}
                  </span>
                </div>
                <div className="session-stats">
                  <span className="words-written">
                    {session.wordCount.toLocaleString()} words
                  </span>
                  <span className="words-per-minute">
                    {Math.round(session.averageWordsPerMinute)} WPM
                  </span>
                </div>
              </div>
            ))}
        </div>
      </div>

      <style jsx>{`
        .writing-metrics {
          background: #fff;
          border-radius: 8px;
          padding: 1.5rem;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .metrics-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .metrics-header h3 {
          margin: 0;
          color: #2c3e50;
          font-size: 1.2rem;
        }

        .session-count {
          color: #7f8c8d;
          font-size: 0.9rem;
        }

        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .metric-item {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .peak-hours {
          display: flex;
          gap: 0.5rem;
        }

        .peak-hour {
          background: #f8f9fa;
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          font-size: 0.9rem;
          color: #2c3e50;
        }

        .quality-scores {
          margin-bottom: 2rem;
        }

        .quality-scores h4 {
          margin: 0 0 1rem;
          color: #2c3e50;
          font-size: 1.1rem;
        }

        .scores-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
          gap: 1rem;
        }

        .score-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
          padding: 1rem;
          background: #f8f9fa;
          border-radius: 6px;
        }

        .score-label {
          color: #7f8c8d;
          font-size: 0.9rem;
        }

        .score-value {
          font-size: 1.5rem;
          font-weight: bold;
          color: #2c3e50;
        }

        .recent-sessions h4 {
          margin: 0 0 1rem;
          color: #2c3e50;
          font-size: 1.1rem;
        }

        .sessions-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .session-item {
          padding: 1rem;
          background: #f8f9fa;
          border-radius: 6px;
          cursor: pointer;
          transition: transform 0.2s;
        }

        .session-item:hover {
          transform: translateY(-2px);
        }

        .session-header {
          display: flex;
          justify-content: space-between;
          margin-bottom: 0.5rem;
        }

        .session-date {
          color: #2c3e50;
          font-weight: 500;
        }

        .session-duration {
          color: #7f8c8d;
        }

        .session-stats {
          display: flex;
          justify-content: space-between;
          font-size: 0.9rem;
        }

        .words-written {
          color: #2c3e50;
        }

        .words-per-minute {
          color: #7f8c8d;
        }

        .label {
          color: #7f8c8d;
          font-size: 0.9rem;
        }

        .value {
          font-size: 1.2rem;
          font-weight: 500;
          color: #2c3e50;
        }

        @media (max-width: 768px) {
          .metrics-grid,
          .scores-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};
