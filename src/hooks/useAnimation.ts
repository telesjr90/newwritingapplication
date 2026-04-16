import { useEffect, useRef, useCallback } from 'react';
import { AnimationManager, AnimationConfig, AnimationMetrics } from '@/hooks/animation/AnimationManager';

export interface UseAnimationOptions extends AnimationConfig {
  elementId: string;
  keyframes: Keyframe[];
  autoStart?: boolean;
}

export interface UseAnimationReturn {
  start: () => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  getMetrics: () => AnimationMetrics | undefined;
  isRunning: boolean;
}

export const useAnimation = (options: UseAnimationOptions): UseAnimationReturn => {
  const manager = useRef<AnimationManager>(AnimationManager.getInstance());
  const isRunningRef = useRef<boolean>(false);

  const start = useCallback(() => {
    manager.current.startAnimation(
      options.elementId,
      options.keyframes,
      options
    );
    isRunningRef.current = true;
  }, [options]);

  const pause = useCallback(() => {
    manager.current.pauseAnimation(options.elementId);
    isRunningRef.current = false;
  }, [options.elementId]);

  const resume = useCallback(() => {
    manager.current.resumeAnimation(options.elementId);
    isRunningRef.current = true;
  }, [options.elementId]);

  const stop = useCallback(() => {
    manager.current.stopAnimation(options.elementId);
    isRunningRef.current = false;
  }, [options.elementId]);

  const getMetrics = useCallback(() => {
    return manager.current.getMetrics(options.elementId);
  }, [options.elementId]);

  useEffect(() => {
    if (options.autoStart) {
      start();
    }

    return () => {
      if (isRunningRef.current) {
        stop();
      }
    };
  }, [options.autoStart, start, stop]);

  return {
    start,
    pause,
    resume,
    stop,
    getMetrics,
    isRunning: isRunningRef.current,
  };
}; 
