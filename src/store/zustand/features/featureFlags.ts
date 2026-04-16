import create from 'zustand';
import { persist } from 'zustand/middleware';

export interface FeatureFlags {
  enabledFeatures: Set<string>;
  realTimeUpdates: {
    enabled: boolean;
    lastUpdate: string | null;
    updateInterval: number;
  };
  enableFeature: (featureId: string) => void;
  disableFeature: (featureId: string) => void;
  isFeatureEnabled: (featureId: string) => boolean;
  setRealTimeUpdates: (enabled: boolean) => void;
  setUpdateInterval: (interval: number) => void;
  updateLastUpdateTime: () => void;
}

export const useFeatureFlags = create<FeatureFlags>()(
  persist(
    (set, get) => ({
      enabledFeatures: new Set(),
      realTimeUpdates: {
        enabled: false,
        lastUpdate: null,
        updateInterval: 5000, // 5 seconds default
      },

      enableFeature: (featureId) =>
        set((state) => {
          const newFeatures = new Set(state.enabledFeatures);
          newFeatures.add(featureId);
          return { enabledFeatures: newFeatures };
        }),

      disableFeature: (featureId) =>
        set((state) => {
          const newFeatures = new Set(state.enabledFeatures);
          newFeatures.delete(featureId);
          return { enabledFeatures: newFeatures };
        }),

      isFeatureEnabled: (featureId) =>
        get().enabledFeatures.has(featureId),

      setRealTimeUpdates: (enabled) =>
        set((state) => ({
          realTimeUpdates: {
            ...state.realTimeUpdates,
            enabled,
            lastUpdate: enabled ? new Date().toISOString() : null,
          },
        })),

      setUpdateInterval: (interval) =>
        set((state) => ({
          realTimeUpdates: {
            ...state.realTimeUpdates,
            updateInterval: interval,
          },
        })),

      updateLastUpdateTime: () =>
        set((state) => ({
          realTimeUpdates: {
            ...state.realTimeUpdates,
            lastUpdate: new Date().toISOString(),
          },
        })),
    }),
    {
      name: 'feature-flags-storage',
      getStorage: () => localStorage,
    }
  )
);
