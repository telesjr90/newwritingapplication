import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '@/features/analysis/store/store';

// Types
export interface Character {
  id: string;
  name: string;
  type: 'protagonist' | 'antagonist' | 'supporting' | 'minor';
  traits: string[];
  relationships: Array<{
    characterId: string;
    type: 'ally' | 'enemy' | 'neutral' | 'family' | 'romantic';
    strength: number;
    description: string;
  }>;
  arc: {
    startingState: string;
    currentState: string;
    goalState: string;
    progress: number;
    milestones: Array<{
      description: string;
      achieved: boolean;
      timestamp?: number;
    }>;
  };
  metadata: Record<string, any>;
}

export interface CharacterAnalysis {
  id: string;
  characterId: string;
  type: 'personality' | 'motivation' | 'development' | 'impact' | 'relationships';
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  findings: Array<{
    aspect: string;
    observation: string;
    evidence: string[];
    confidence: number;
  }>;
  startTime: number;
  endTime?: number;
  duration?: number;
  error?: string;
  metadata: Record<string, any>;
}

export interface CharacterMetrics {
  totalCharacters: number;
  charactersByType: Record<Character['type'], number>;
  averageRelationships: number;
  averageTraits: number;
  arcCompletionRate: number;
  analysisCompletionRate: number;
}

export interface CharacterAnalysisState {
  characters: Record<string, Character>;
  analyses: Record<string, CharacterAnalysis>;
  activeAnalyses: string[];
  metrics: CharacterMetrics;
  error: string | null;
  isAnalyzing: boolean;
}

// Initial state
const initialState: CharacterAnalysisState = {
  characters: {},
  analyses: {},
  activeAnalyses: [],
  metrics: {
    totalCharacters: 0,
    charactersByType: {
      protagonist: 0,
      antagonist: 0,
      supporting: 0,
      minor: 0,
    },
    averageRelationships: 0,
    averageTraits: 0,
    arcCompletionRate: 0,
    analysisCompletionRate: 0,
  },
  error: null,
  isAnalyzing: false,
};

// Async thunks
export const startCharacterAnalysis = createAsyncThunk(
  'characterAnalysis/startAnalysis',
  async (
    {
      characterId,
      type,
      metadata,
    }: {
      characterId: string;
      type: CharacterAnalysis['type'];
      metadata?: Record<string, any>;
    },
    { rejectWithValue }
  ) => {
    try {
      const id = `analysis_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      return {
        id,
        characterId,
        type,
        startTime: Date.now(),
        metadata: metadata || {},
      };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to start character analysis');
    }
  }
);

export const updateCharacterAnalysis = createAsyncThunk(
  'characterAnalysis/updateAnalysis',
  async (
    {
      id,
      status,
      findings,
      error,
    }: {
      id: string;
      status: CharacterAnalysis['status'];
      findings?: CharacterAnalysis['findings'];
      error?: string;
    },
    { rejectWithValue }
  ) => {
    try {
      return {
        id,
        status,
        findings,
        error,
        timestamp: Date.now(),
      };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to update character analysis');
    }
  }
);

// Slice
const characterAnalysisSlice = createSlice({
  name: 'characterAnalysis',
  initialState,
  reducers: {
    addCharacter: (state, action: PayloadAction<Omit<Character, 'id'>>) => {
      const id = `character_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      state.characters[id] = {
        ...action.payload,
        id,
      };
      state.metrics.totalCharacters++;
      state.metrics.charactersByType[action.payload.type]++;
    },
    updateCharacter: (state, action: PayloadAction<{ id: string } & Partial<Character>>) => {
      const character = state.characters[action.payload.id];
      if (character) {
        const oldType = character.type;
        state.characters[action.payload.id] = {
          ...character,
          ...action.payload,
        };
        if (action.payload.type && action.payload.type !== oldType) {
          state.metrics.charactersByType[oldType]--;
          state.metrics.charactersByType[action.payload.type]++;
        }
      }
    },
    removeCharacter: (state, action: PayloadAction<string>) => {
      const character = state.characters[action.payload];
      if (character) {
        state.metrics.charactersByType[character.type]--;
        state.metrics.totalCharacters--;
        delete state.characters[action.payload];
      }
    },
    updateCharacterArc: (state, action: PayloadAction<{ id: string; arc: Partial<Character['arc']> }>) => {
      const character = state.characters[action.payload.id];
      if (character) {
        character.arc = {
          ...character.arc,
          ...action.payload.arc,
        };
      }
    },
    addRelationship: (state, action: PayloadAction<{ characterId: string; relationship: Character['relationships'][0] }>) => {
      const character = state.characters[action.payload.characterId];
      if (character) {
        character.relationships.push(action.payload.relationship);
      }
    },
    updateMetrics: (state) => {
      const characters = Object.values(state.characters);
      const analyses = Object.values(state.analyses);
      const completedAnalyses = analyses.filter(analysis => analysis.status === 'completed');
      
      const totalRelationships = characters.reduce((sum, char) => sum + char.relationships.length, 0);
      const totalTraits = characters.reduce((sum, char) => sum + char.traits.length, 0);
      const totalArcProgress = characters.reduce((sum, char) => sum + char.arc.progress, 0);
      
      state.metrics = {
        ...state.metrics,
        averageRelationships: characters.length > 0 ? totalRelationships / characters.length : 0,
        averageTraits: characters.length > 0 ? totalTraits / characters.length : 0,
        arcCompletionRate: characters.length > 0 ? totalArcProgress / (characters.length * 100) : 0,
        analysisCompletionRate: analyses.length > 0 ? completedAnalyses.length / analyses.length : 0,
      };
    },
    startAnalyzing: (state) => {
      state.isAnalyzing = true;
    },
    stopAnalyzing: (state) => {
      state.isAnalyzing = false;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(startCharacterAnalysis.fulfilled, (state, action) => {
        state.analyses[action.payload.id] = {
          ...action.payload,
          status: 'pending',
          findings: [],
          metadata: action.payload.metadata || {},
        };
        state.activeAnalyses.push(action.payload.id);
      })
      .addCase(startCharacterAnalysis.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      .addCase(updateCharacterAnalysis.fulfilled, (state, action) => {
        const analysis = state.analyses[action.payload.id];
        if (analysis) {
          analysis.status = action.payload.status;
          if (action.payload.findings) {
            analysis.findings = action.payload.findings;
          }
          if (action.payload.error) {
            analysis.error = action.payload.error;
          }
          if (action.payload.status === 'completed' || action.payload.status === 'failed') {
            analysis.endTime = action.payload.timestamp;
            analysis.duration = analysis.endTime - analysis.startTime;
            state.activeAnalyses = state.activeAnalyses.filter(id => id !== action.payload.id);
          }
        }
      })
      .addCase(updateCharacterAnalysis.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

// Actions
export const {
  addCharacter,
  updateCharacter,
  removeCharacter,
  updateCharacterArc,
  addRelationship,
  updateMetrics,
  startAnalyzing,
  stopAnalyzing,
  clearError,
} = characterAnalysisSlice.actions;

// Selectors
export const selectCharacters = (state: RootState) => state.characterAnalysis.characters;
export const selectAnalyses = (state: RootState) => state.characterAnalysis.analyses;
export const selectActiveAnalyses = (state: RootState) => state.characterAnalysis.activeAnalyses;
export const selectMetrics = (state: RootState) => state.characterAnalysis.metrics;
export const selectError = (state: RootState) => state.characterAnalysis.error;
export const selectIsAnalyzing = (state: RootState) => state.characterAnalysis.isAnalyzing;

export const selectCharacterById = (id: string) => (state: RootState) =>
  state.characterAnalysis.characters[id];

export const selectAnalysisById = (id: string) => (state: RootState) =>
  state.characterAnalysis.analyses[id];

export const selectCharactersByType = (type: Character['type']) => (state: RootState) =>
  Object.values(state.characterAnalysis.characters).filter(char => char.type === type);

export const selectAnalysesByCharacter = (characterId: string) => (state: RootState) =>
  Object.values(state.characterAnalysis.analyses).filter(analysis => analysis.characterId === characterId);

export const selectCharacterRelationships = (characterId: string) => (state: RootState) => {
  const character = state.characterAnalysis.characters[characterId];
  return character ? character.relationships.map(rel => ({
    ...rel,
    character: state.characterAnalysis.characters[rel.characterId],
  })) : [];
};

export default characterAnalysisSlice.reducer; 
