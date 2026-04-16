import { useCallback, useEffect, useState } from 'react';

interface AutoSaveOptions {
  value: string;
  onSave?: (value: string) => void;
  delay?: number;
  enabled?: boolean;
}

export const useAutoSave = ({ value, onSave, delay = 3000, enabled = true }: AutoSaveOptions) => {
  const [isEditing, setIsEditing] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  const save = useCallback(() => {
    if (onSave && enabled) {
      onSave(value);
      setLastSaved(new Date());
      setIsEditing(false);
    }
  }, [value, onSave, enabled]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    setIsEditing(true);
    const timeoutId = setTimeout(save, delay);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [value, delay, enabled, save]);

  return {
    isEditing,
    lastSaved,
    save,
  };
};
