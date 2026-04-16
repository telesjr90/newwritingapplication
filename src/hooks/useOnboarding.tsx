import { useState, useEffect, useCallback, useRef } from 'react';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useProgress } from '@/hooks/useProgress';

interface OnboardingOptions {
  steps: OnboardingStep[];
  enabled?: boolean;
  storageKey?: string;
  analyticsEnabled?: boolean;
  autoStart?: boolean;
  skipIfCompleted?: boolean;
  onComplete?: () => void;
  onStepComplete?: (step: OnboardingStep) => void;
  onSkip?: () => void;
}

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  target?: string;
  position?: 'top' | 'right' | 'bottom' | 'left';
  alignment?: 'start' | 'center' | 'end';
  offset?: number;
  highlight?: boolean;
  dismissable?: boolean;
  requiredAction?: {
    type: 'click' | 'input' | 'hover' | 'custom';
    validator?: (element: Element) => boolean;
  };
  content?: React.ReactNode;
  metadata?: Record<string, any>;
}

interface OnboardingState {
  active: boolean;
  currentStepIndex: number;
  completedSteps: string[];
  skipped: boolean;
  lastActive: number;
}

export function useOnboarding({
  steps,
  enabled = true,
  storageKey = 'user_onboarding',
  analyticsEnabled = true,
  autoStart = true,
  skipIfCompleted = true,
  onComplete,
  onStepComplete,
  onSkip,
}: OnboardingOptions) {
  const [state, setState] = useState<OnboardingState>(() => {
    const stored = localStorage.getItem(storageKey);
    return stored
      ? JSON.parse(stored)
      : {
          active: autoStart,
          currentStepIndex: 0,
          completedSteps: [],
          skipped: false,
          lastActive: Date.now(),
        };
  });

  const { trackEvent } = useAnalytics({ enabled: analyticsEnabled });
  const { updateProgress } = useProgress();
  const observerRef = useRef<MutationObserver>();
  const actionListenersRef = useRef<{ [key: string]: () => void }>({});

  // Save state to storage
  const saveState = useCallback(
    (newState: OnboardingState) => {
      localStorage.setItem(storageKey, JSON.stringify(newState));
    },
    [storageKey]
  );

  // Get current step
  const getCurrentStep = useCallback(() => {
    return steps[state.currentStepIndex];
  }, [steps, state.currentStepIndex]);

  // Check if all steps are completed
  const isCompleted = useCallback(() => {
    return state.completedSteps.length === steps.length;
  }, [steps.length, state.completedSteps]);

  // Start onboarding
  const start = useCallback(() => {
    if (!enabled) {return;}

    setState((prev) => {
      const newState = {
        ...prev,
        active: true,
        currentStepIndex: 0,
        skipped: false,
        lastActive: Date.now(),
      };
      saveState(newState);
      return newState;
    });

    if (analyticsEnabled) {
      trackEvent({
        type: 'onboarding',
        category: 'user_onboarding',
        action: 'start',
      });
    }
  }, [enabled, saveState, analyticsEnabled, trackEvent]);

  // Stop onboarding
  const stop = useCallback(() => {
    setState((prev) => {
      const newState = {
        ...prev,
        active: false,
        lastActive: Date.now(),
      };
      saveState(newState);
      return newState;
    });

    if (analyticsEnabled) {
      trackEvent({
        type: 'onboarding',
        category: 'user_onboarding',
        action: 'stop',
      });
    }
  }, [saveState, analyticsEnabled, trackEvent]);

  // Skip onboarding
  const skip = useCallback(() => {
    setState((prev) => {
      const newState = {
        ...prev,
        active: false,
        skipped: true,
        lastActive: Date.now(),
      };
      saveState(newState);
      return newState;
    });

    if (analyticsEnabled) {
      trackEvent({
        type: 'onboarding',
        category: 'user_onboarding',
        action: 'skip',
      });
    }

    onSkip?.();
  }, [saveState, analyticsEnabled, trackEvent, onSkip]);

  // Handle step completion
  const completeStep = useCallback(
    (stepId: string) => {
      setState((prev) => {
        if (prev.completedSteps.includes(stepId)) {return prev;}

        const newState = {
          ...prev,
          completedSteps: [...prev.completedSteps, stepId],
          lastActive: Date.now(),
        };
        saveState(newState);
        return newState;
      });

      const step = steps.find((s) => s.id === stepId);
      if (step) {
        onStepComplete?.(step);

        if (analyticsEnabled) {
          trackEvent({
            type: 'onboarding',
            category: 'user_onboarding',
            action: 'step_complete',
            label: step.title,
            metadata: step.metadata,
          });
        }

        updateProgress({
          step: steps.indexOf(step),
          completed: true,
          timestamp: Date.now(),
          metadata: step.metadata,
        });
      }

      if (isCompleted()) {
        stop();
        onComplete?.();

        if (analyticsEnabled) {
          trackEvent({
            type: 'onboarding',
            category: 'user_onboarding',
            action: 'complete',
          });
        }
      }
    },
    [
      steps,
      saveState,
      onStepComplete,
      analyticsEnabled,
      trackEvent,
      updateProgress,
      isCompleted,
      stop,
      onComplete,
    ]
  );

  // Navigate to next step
  const nextStep = useCallback(() => {
    setState((prev) => {
      if (prev.currentStepIndex >= steps.length - 1) {return prev;}

      const newState = {
        ...prev,
        currentStepIndex: prev.currentStepIndex + 1,
        lastActive: Date.now(),
      };
      saveState(newState);
      return newState;
    });
  }, [steps.length, saveState]);

  // Navigate to previous step
  const previousStep = useCallback(() => {
    setState((prev) => {
      if (prev.currentStepIndex <= 0) {return prev;}

      const newState = {
        ...prev,
        currentStepIndex: prev.currentStepIndex - 1,
        lastActive: Date.now(),
      };
      saveState(newState);
      return newState;
    });
  }, [saveState]);

  // Reset onboarding
  const reset = useCallback(() => {
    setState((prev) => {
      const newState = {
        ...prev,
        active: autoStart,
        currentStepIndex: 0,
        completedSteps: [],
        skipped: false,
        lastActive: Date.now(),
      };
      saveState(newState);
      return newState;
    });

    if (analyticsEnabled) {
      trackEvent({
        type: 'onboarding',
        category: 'user_onboarding',
        action: 'reset',
      });
    }
  }, [autoStart, saveState, analyticsEnabled, trackEvent]);

  // Handle required actions
  useEffect(() => {
    if (!state.active) {return;}

    const currentStep = getCurrentStep();
    if (!currentStep?.requiredAction) {return;}

    const { type, validator } = currentStep.requiredAction;
    const target = currentStep.target
      ? document.querySelector(currentStep.target)
      : null;

    if (!target) {return;}

    const handleAction = (event: Event) => {
      if (validator && !validator(event.target as Element)) {return;}
      completeStep(currentStep.id);
    };

    actionListenersRef.current[currentStep.id] = handleAction;

    switch (type) {
      case 'click':
        target.addEventListener('click', handleAction);
        break;
      case 'input':
        target.addEventListener('input', handleAction);
        break;
      case 'hover':
        target.addEventListener('mouseenter', handleAction);
        break;
      case 'custom':
        if (validator) {
          const observer = new MutationObserver(() => {
            if (validator(target)) {
              completeStep(currentStep.id);
              observer.disconnect();
            }
          });
          observer.observe(target, {
            attributes: true,
            childList: true,
            subtree: true,
          });
          observerRef.current = observer;
        }
        break;
    }

    return () => {
      switch (type) {
        case 'click':
          target.removeEventListener('click', handleAction);
          break;
        case 'input':
          target.removeEventListener('input', handleAction);
          break;
        case 'hover':
          target.removeEventListener('mouseenter', handleAction);
          break;
        case 'custom':
          observerRef.current?.disconnect();
          break;
      }
    };
  }, [state.active, getCurrentStep, completeStep]);

  // Cleanup
  useEffect(() => {
    return () => {
      observerRef.current?.disconnect();
      Object.values(actionListenersRef.current).forEach((listener) => {
        document.removeEventListener('click', listener);
        document.removeEventListener('input', listener);
        document.removeEventListener('mouseenter', listener);
      });
    };
  }, []);

  // Auto-start if enabled
  useEffect(() => {
    if (enabled && autoStart && !state.skipped && !isCompleted()) {
      start();
    }
  }, [enabled, autoStart, state.skipped, isCompleted, start]);

  return {
    active: state.active,
    currentStep: getCurrentStep(),
    currentStepIndex: state.currentStepIndex,
    completedSteps: state.completedSteps,
    isCompleted: isCompleted(),
    start,
    stop,
    skip,
    nextStep,
    previousStep,
    reset,
    completeStep,
  };
}

// Helper HOC for components that need onboarding
export function withOnboarding<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  options: OnboardingOptions
) {
  return function WithOnboardingWrapper(props: P) {
    const onboarding = useOnboarding(options);
    return <WrappedComponent {...props} onboarding={onboarding} />;
  };
} 