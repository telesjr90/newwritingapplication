import { throughlineAnalysisService } from '@/services/throughlineAnalysis';
import { Throughline, ThroughlineAnalysis } from '@/types/throughline';
import { create, StateCreator } from 'zustand';

type State = {
  throughlines: Throughline[];
  selectedThroughlineId: string | null;
  analyzing: boolean;
  error: string | null;
  analysis: ThroughlineAnalysis | null;
};

type Actions = {
  addThroughline: (throughline: Throughline) => void;
  updateThroughline: (id: string, updates: Partial<Throughline>) => void;
  selectThroughline: (id: string | null) => void;
  analyzeThroughlines: (context: string) => Promise<void>;
};

type ThroughlineStore = State & Actions;

const createThroughlineStore: StateCreator<ThroughlineStore> = set => ({
  // State
  throughlines: [],
  selectedThroughlineId: null,
  analyzing: false,
  error: null,
  analysis: null,

  // Actions
  addThroughline: (throughline: Throughline): void =>
    set((state: State) => ({
      throughlines: [...state.throughlines, throughline],
    })),

  updateThroughline: (id: string, updates: Partial<Throughline>): void =>
    set((state: State) => ({
      throughlines: state.throughlines.map((t: Throughline) =>
        t.id === id ? { ...t, ...updates } : t
      ),
    })),

  selectThroughline: (id: string | null): void => set({ selectedThroughlineId: id }),

  analyzeThroughlines: async (context: string): Promise<void> => {
    set({ analyzing: true, error: null });

    try {
      const analysis = await throughlineAnalysisService.analyzeStory(context);
      set({
        analysis: analysis.overall,
        throughlines: Object.values(analysis).map(a => ({
          id: a.arcs[0]?.id ?? '',
          type: 'main',
          title: a.arcs[0]?.title ?? '',
          description: a.arcs[0]?.description ?? '',
          points:
            a.arcs[0]?.storyPoints.map(p => ({
              id: p.id,
              title: p.title,
              description: p.description,
              position: p.timestamp / 100,
              type: 'main',
              connections: p.themes.map(t => t.themeId),
              characters: p.characters,
            })) ?? [],
          characters: a.arcs[0]?.characters ?? [],
        })),
      });
    } catch (error) {
      set({ error: 'Failed to analyze throughlines' });
    } finally {
      set({ analyzing: false });
    }
  },
});

const useThroughlineStore = create<ThroughlineStore>(createThroughlineStore);

export default useThroughlineStore;
