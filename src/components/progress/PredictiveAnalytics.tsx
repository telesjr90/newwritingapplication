import React, { useCallback, useEffect, useState } from 'react';

export interface WritingSession {
  startTime: number;
  endTime: number;
  wordCount: number;
  averageWordsPerMinute: number;
  quality: number;
}

export interface ProjectGoals {
  targetWordCount: number;
  targetCompletionDate: Date;
  dailyWordGoal: number;
}

export interface ProjectPredictions {
  estimatedCompletion: Date;
  currentPace: number;
  projectedWordCount: number;
  timeToGoal: number;
}

interface PredictiveAnalyticsProps {
  historicalData: WritingSession[];
  goals: ProjectGoals;
  onPredictionUpdate?: (predictions: ProjectPredictions) => void;
}

export const PredictiveAnalytics: React.FC<PredictiveAnalyticsProps> = ({
  historicalData,
  goals,
  onPredictionUpdate,
}) => {
  const [predictions, setPredictions] = useState<ProjectPredictions>({
    estimatedCompletion: new Date(),
    currentPace: 0,
    projectedWordCount: 0,
    timeToGoal: 0,
  });

  const calculateEstimates = useCallback(() => {
    if (historicalData.length === 0) {return predictions;}

    // Calculate average words per minute
    const totalWords = historicalData.reduce(
      (sum, session) => sum + session.wordCount,
      0
    );
    const totalMinutes = historicalData.reduce(
      (sum, session) => sum + (session.endTime - session.startTime) / 60000,
      0
    );
    const averageWPM = totalWords / totalMinutes;

    // Calculate current pace (words per day)
    const currentPace = averageWPM * 60 * goals.dailyWordGoal;

    // Project completion date
    const remainingWords = goals.targetWordCount - totalWords;
    const daysToCompletion = remainingWords / currentPace;
    const estimatedCompletion = new Date();
    estimatedCompletion.setDate(
      estimatedCompletion.getDate() + daysToCompletion
    );

    // Calculate projected word count
    const daysUntilTarget =
      (goals.targetCompletionDate.getTime() - Date.now()) /
      (1000 * 60 * 60 * 24);
    const projectedWordCount = totalWords + currentPace * daysUntilTarget;

    return {
      estimatedCompletion,
      currentPace,
      projectedWordCount,
      timeToGoal: daysToCompletion,
    };
  }, [historicalData, goals, predictions]);

  useEffect(() => {
    const newPredictions = calculateEstimates();
    setPredictions(newPredictions);
    onPredictionUpdate?.(newPredictions);
  }, [historicalData, goals, calculateEstimates, onPredictionUpdate]);

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="predictive-analytics">
      <div className="predictions-header">
        <h3>Predictive Analytics</h3>
        <span className="update-time">
          Last updated: {new Date().toLocaleTimeString()}
        </span>
      </div>

      <div className="predictions-grid">
        <div className="prediction-item">
          <span className="label">Estimated Completion</span>
          <span className="value">
            {formatDate(predictions.estimatedCompletion)}
          </span>
          <span className="comparison">
            {predictions.estimatedCompletion <= goals.targetCompletionDate ? (
              <span className="on-track">On Track</span>
            ) : (
              <span className="delayed">Delayed</span>
            )}
          </span>
        </div>

        <div className="prediction-item">
          <span className="label">Current Pace</span>
          <span className="value">
            {Math.round(predictions.currentPace)} words/day
          </span>
          <span className="comparison">
            {predictions.currentPace >= goals.dailyWordGoal ? (
              <span className="on-track">Above Goal</span>
            ) : (
              <span className="delayed">Below Goal</span>
            )}
          </span>
        </div>

        <div className="prediction-item">
          <span className="label">Projected Final</span>
          <span className="value">
            {Math.round(predictions.projectedWordCount)} words
          </span>
          <span className="comparison">
            {predictions.projectedWordCount >= goals.targetWordCount ? (
              <span className="on-track">Target Met</span>
            ) : (
              <span className="delayed">Under Target</span>
            )}
          </span>
        </div>

        <div className="prediction-item">
          <span className="label">Time to Goal</span>
          <span className="value">
            {Math.ceil(predictions.timeToGoal)} days
          </span>
          <span className="comparison">
            {predictions.timeToGoal <=
            (goals.targetCompletionDate.getTime() - Date.now()) /
              (1000 * 60 * 60 * 24) ? (
              <span className="on-track">Ahead</span>
            ) : (
              <span className="delayed">Behind</span>
            )}
          </span>
        </div>
      </div>

      <style jsx>{`
        .predictive-analytics {
          background: #fff;
          border-radius: 8px;
          padding: 1.5rem;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .predictions-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .predictions-header h3 {
          margin: 0;
          color: #2c3e50;
          font-size: 1.2rem;
        }

        .update-time {
          color: #7f8c8d;
          font-size: 0.9rem;
        }

        .predictions-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1.5rem;
        }

        .prediction-item {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          padding: 1rem;
          background: #f8f9fa;
          border-radius: 6px;
          transition: transform 0.2s;
        }

        .prediction-item:hover {
          transform: translateY(-2px);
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

        .comparison {
          font-size: 0.9rem;
        }

        .on-track {
          color: #2ecc71;
        }

        .delayed {
          color: #e74c3c;
        }

        @media (max-width: 768px) {
          .predictions-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};
