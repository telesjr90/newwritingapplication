import { useCallback, useEffect, useRef } from 'react';

interface AutoSaveOptions {
  onSave: (value: string) => void | Promise<void>;
  value: string;
  delay?: number;
  enabled?: boolean;
}

export const useAutoSave = ({
  onSave,
  value,
  delay = 1000,
  enabled = true,
}: AutoSaveOptions) => {
  const timeoutRef = useRef<NodeJS.Timeout>();
  const valueRef = useRef(value);
  const savedValueRef = useRef(value);

  // Update the ref when value changes
  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  const save = useCallback(async () => {
    if (!enabled || valueRef.current === savedValueRef.current) {return;}

    try {
      await onSave(valueRef.current);
      savedValueRef.current = valueRef.current;
    } catch (error) {
      console.error('Auto-save failed:', error);
    }
  }, [enabled, onSave]);

  // Set up auto-save with debounce
  useEffect(() => {
    if (!enabled) {return;}

    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Set new timeout
    timeoutRef.current = setTimeout(save, delay);

    // Cleanup
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [value, delay, enabled, save]);

  // Force save function for manual saving
  const forceSave = useCallback(async () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    await save();
  }, [save]);

  return {
    forceSave,
    isSaved: valueRef.current === savedValueRef.current,
  };
};

export default useAutoSave;
