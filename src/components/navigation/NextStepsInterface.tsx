import React from 'react';
import { useNavigation } from '@/components/navigation/providers/NavigationProvider';
import { useAnalytics } from '@/components/navigation/providers/AnalyticsProvider';
import { Step } from '@/components/navigation/types/navigation';

interface StepCardProps {
  step: Step;
  onSelect: (stepId: string) => void;
}

const StepCard: React.FC<StepCardProps> = ({ step, onSelect }) => {
  return (
    <div
      className="step-card"
      onClick={() => onSelect(step.id)}
      role="button"
      tabIndex={0}
      onKeyPress={(e) => e.key === 'Enter' && onSelect(step.id)}
    >
      <h3>{step.title}</h3>
      <p>{step.description}</p>
      <div className="progress-bar">
        <div
          className="progress-fill"
          style={{ width: `${step.progress}%` }}
        />
      </div>
      {step.estimatedTime && (
        <span className="estimated-time">
          Estimated time: {step.estimatedTime} minutes
        </span>
      )}
    </div>
  );
};

export const NextStepsInterface: React.FC = () => {
  const {
    currentStep,
    nextSteps,
    progressMetrics,
    navigateToStep,
    completeCurrentStep,
  } = useNavigation();

  const { trackInteraction, submitFeedback } = useAnalytics();

  const handleStepSelect = (stepId: string) => {
    trackInteraction({
      stepId,
      action: 'start',
    });
    navigateToStep(stepId);
  };

  const handleComplete = () => {
    if (currentStep) {
      trackInteraction({
        stepId: currentStep.id,
        action: 'complete',
      });
      completeCurrentStep();
    }
  };

  const handleFeedback = (rating: number, comment?: string) => {
    if (currentStep) {
      submitFeedback({
        stepId: currentStep.id,
        rating,
        comment,
        userId: 'current-user-id', // Replace with actual user ID
        category: 'usability',
      });
    }
  };

  return (
    <div className="next-steps-interface">
      <div className="progress-overview">
        <h2>Your Progress</h2>
        <div className="progress-stats">
          <div className="stat">
            <label>Completed Steps</label>
            <span>{progressMetrics.completedSteps} / {progressMetrics.totalSteps}</span>
          </div>
          <div className="stat">
            <label>Overall Progress</label>
            <span>{Math.round(progressMetrics.currentProgress)}%</span>
          </div>
          <div className="stat">
            <label>Estimated Time Remaining</label>
            <span>{progressMetrics.estimatedTimeRemaining} minutes</span>
          </div>
        </div>
      </div>

      {currentStep && (
        <div className="current-step">
          <h2>Current Step</h2>
          <StepCard
            step={currentStep}
            onSelect={() => {}} // Current step is not clickable
          />
          <button
            className="complete-button"
            onClick={handleComplete}
            disabled={currentStep.progress < 100}
          >
            Complete Step
          </button>
          <div className="feedback-section">
            <h3>Provide Feedback</h3>
            <div className="rating-buttons">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  onClick={() => handleFeedback(rating)}
                  className="rating-button"
                >
                  {rating}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {nextSteps.length > 0 && (
        <div className="next-steps">
          <h2>Next Steps</h2>
          <div className="steps-grid">
            {nextSteps.map((step) => (
              <StepCard
                key={step.id}
                step={step}
                onSelect={handleStepSelect}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}; 
