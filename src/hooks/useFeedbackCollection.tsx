import { useState, useCallback, useRef, useEffect } from 'react';
import { useAnalytics } from '@/hooks/useAnalytics';

interface FeedbackCollectionOptions {
  enabled?: boolean;
  storageKey?: string;
  maxStoredFeedback?: number;
  onFeedbackSubmit?: (feedback: FeedbackData) => Promise<void>;
  onFeedbackError?: (error: Error) => void;
  analyticsEnabled?: boolean;
  autoPromptDelay?: number;
  autoPromptInterval?: number;
  minSessionDuration?: number;
  maxPrompts?: number;
}

interface FeedbackData {
  id: string;
  type: 'bug' | 'feature' | 'improvement' | 'satisfaction' | 'other';
  category?: string;
  rating?: number;
  title: string;
  description: string;
  metadata?: Record<string, any>;
  timestamp: number;
  sessionId: string;
  userId?: string;
  url: string;
  browser: {
    name: string;
    version: string;
    os: string;
    device: string;
  };
  context?: {
    route?: string;
    component?: string;
    action?: string;
  };
}

interface StoredFeedback extends FeedbackData {
  status: 'pending' | 'submitted' | 'failed';
  retryCount: number;
}

interface FeedbackPromptState {
  shown: boolean;
  lastPrompt: number;
  promptCount: number;
}

export function useFeedbackCollection({
  enabled = true,
  storageKey = 'user_feedback',
  maxStoredFeedback = 50,
  onFeedbackSubmit,
  onFeedbackError,
  analyticsEnabled = true,
  autoPromptDelay = 60000, // 1 minute
  autoPromptInterval = 1800000, // 30 minutes
  minSessionDuration = 300000, // 5 minutes
  maxPrompts = 3,
}: FeedbackCollectionOptions = {}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const { trackEvent } = useAnalytics({ enabled: analyticsEnabled });
  const sessionStartRef = useRef(Date.now());
  const promptStateRef = useRef<FeedbackPromptState>({
    shown: false,
    lastPrompt: 0,
    promptCount: 0,
  });
  const autoPromptTimeoutRef = useRef<NodeJS.Timeout>();

  // Load stored feedback from localStorage
  const loadStoredFeedback = useCallback((): StoredFeedback[] => {
    try {
      const stored = localStorage.getItem(storageKey);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to load stored feedback:', error);
      return [];
    }
  }, [storageKey]);

  // Save feedback to localStorage
  const saveStoredFeedback = useCallback(
    (feedback: StoredFeedback[]) => {
      try {
        // Keep only the most recent feedback items up to maxStoredFeedback
        const trimmedFeedback = feedback.slice(-maxStoredFeedback);
        localStorage.setItem(storageKey, JSON.stringify(trimmedFeedback));
      } catch (error) {
        console.error('Failed to save feedback:', error);
      }
    },
    [storageKey, maxStoredFeedback]
  );

  // Get browser information
  const getBrowserInfo = useCallback(() => {
    const ua = navigator.userAgent;
    const browserRegex = /(chrome|safari|firefox|msie|trident(?=\/))\/?\s*(\d+)/i;
    const match = ua.match(browserRegex) || [];
    const device = /Mobile|Tablet|iPad|iPhone|Android/.test(ua) ? 'mobile' : 'desktop';

    return {
      name: match[1] || 'unknown',
      version: match[2] || 'unknown',
      os: navigator.platform,
      device,
    };
  }, []);

  // Submit feedback
  const submitFeedback = useCallback(
    async (data: Omit<FeedbackData, 'id' | 'timestamp' | 'sessionId' | 'browser' | 'url'>) => {
      if (!enabled) {return;}

      setIsSubmitting(true);
      setError(null);

      const feedbackId = Math.random().toString(36).substring(2) + Date.now().toString(36);
      const fullFeedback: FeedbackData = {
        ...data,
        id: feedbackId,
        timestamp: Date.now(),
        sessionId: sessionStartRef.current.toString(),
        browser: getBrowserInfo(),
        url: window.location.href,
      };

      try {
        if (onFeedbackSubmit) {
          await onFeedbackSubmit(fullFeedback);
        }

        // Store the successful feedback
        const storedFeedback = loadStoredFeedback();
        const newStoredFeedback: StoredFeedback = {
          ...fullFeedback,
          status: 'submitted',
          retryCount: 0,
        };
        saveStoredFeedback([...storedFeedback, newStoredFeedback]);

        if (analyticsEnabled) {
          trackEvent({
            type: 'feedback',
            category: 'user_feedback',
            action: 'submit',
            label: data.type,
            metadata: {
              feedbackId,
              feedbackType: data.type,
              category: data.category,
              rating: data.rating,
            },
          });
        }

        setIsSubmitting(false);
        return newStoredFeedback;
      } catch (error) {
        const errorObj = error instanceof Error ? error : new Error(String(error));
        setError(errorObj);
        onFeedbackError?.(errorObj);

        // Store the failed feedback for retry
        const storedFeedback = loadStoredFeedback();
        const newStoredFeedback: StoredFeedback = {
          ...fullFeedback,
          status: 'failed',
          retryCount: 0,
        };
        saveStoredFeedback([...storedFeedback, newStoredFeedback]);

        setIsSubmitting(false);
        throw errorObj;
      }
    },
    [
      enabled,
      getBrowserInfo,
      onFeedbackSubmit,
      onFeedbackError,
      analyticsEnabled,
      trackEvent,
      loadStoredFeedback,
      saveStoredFeedback,
    ]
  );

  // Retry failed feedback submissions
  const retryFailedFeedback = useCallback(async () => {
    const storedFeedback = loadStoredFeedback();
    const failedFeedback = storedFeedback.filter(
      (feedback) => feedback.status === 'failed' && feedback.retryCount < 3
    );

    const results = await Promise.allSettled(
      failedFeedback.map(async (feedback) => {
        try {
          if (onFeedbackSubmit) {
            await onFeedbackSubmit(feedback);
          }
          return { ...feedback, status: 'submitted' as const };
        } catch (error) {
          return {
            ...feedback,
            status: 'failed' as const,
            retryCount: feedback.retryCount + 1,
          };
        }
      })
    );

    const updatedFeedback = storedFeedback.map((feedback) => {
      const result = results.find(
        (r) =>
          r.status === 'fulfilled' &&
          'id' in r.value &&
          r.value.id === feedback.id
      );
      return result && result.status === 'fulfilled'
        ? result.value
        : feedback;
    });

    saveStoredFeedback(updatedFeedback);
  }, [onFeedbackSubmit, loadStoredFeedback, saveStoredFeedback]);

  // Show feedback prompt
  const showFeedbackPrompt = useCallback(() => {
    if (
      !enabled ||
      promptStateRef.current.shown ||
      promptStateRef.current.promptCount >= maxPrompts ||
      Date.now() - sessionStartRef.current < minSessionDuration ||
      Date.now() - promptStateRef.current.lastPrompt < autoPromptInterval
    ) {
      return false;
    }

    promptStateRef.current = {
      shown: true,
      lastPrompt: Date.now(),
      promptCount: promptStateRef.current.promptCount + 1,
    };

    if (analyticsEnabled) {
      trackEvent({
        type: 'feedback',
        category: 'user_feedback',
        action: 'prompt_shown',
        metadata: {
          promptCount: promptStateRef.current.promptCount,
          sessionDuration: Date.now() - sessionStartRef.current,
        },
      });
    }

    return true;
  }, [enabled, maxPrompts, minSessionDuration, autoPromptInterval, analyticsEnabled, trackEvent]);

  // Schedule next auto prompt
  const scheduleAutoPrompt = useCallback(() => {
    if (autoPromptTimeoutRef.current) {
      clearTimeout(autoPromptTimeoutRef.current);
    }

    if (promptStateRef.current.promptCount < maxPrompts) {
      autoPromptTimeoutRef.current = setTimeout(() => {
        showFeedbackPrompt();
        scheduleAutoPrompt();
      }, autoPromptInterval);
    }
  }, [maxPrompts, autoPromptInterval, showFeedbackPrompt]);

  // Initialize auto prompting
  useEffect(() => {
    if (!enabled) {return;}

    const initialTimeout = setTimeout(() => {
      showFeedbackPrompt();
      scheduleAutoPrompt();
    }, autoPromptDelay);

    return () => {
      clearTimeout(initialTimeout);
      if (autoPromptTimeoutRef.current) {
        clearTimeout(autoPromptTimeoutRef.current);
      }
    };
  }, [enabled, autoPromptDelay, showFeedbackPrompt, scheduleAutoPrompt]);

  return {
    submitFeedback,
    retryFailedFeedback,
    showFeedbackPrompt,
    isSubmitting,
    error,
    loadStoredFeedback,
  };
}

// Helper HOC for components that need feedback collection
export function withFeedbackCollection<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  options: FeedbackCollectionOptions = {}
) {
  return function WithFeedbackCollectionWrapper(props: P) {
    const feedback = useFeedbackCollection(options);
    return <WrappedComponent {...props} feedback={feedback} />;
  };
} 