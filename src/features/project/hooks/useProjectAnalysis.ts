import { useCallback, useEffect, useMemo, useReducer } from 'react';
import type {
  AnalysisFilters,
  AnalysisState,
  AnalysisView,
  Character,
  LiteraryDevice,
  ProjectAnalysisData,
  Theme,
} from '../types/analysis';

interface UseProjectAnalysisProps {
  projectId: string;
  initialData?: ProjectAnalysisData;
  onAnalysisComplete?: (data: ProjectAnalysisData) => void;
}

interface UseProjectAnalysisReturn {
  state: AnalysisState;
  filters: AnalysisFilters;
  currentView: AnalysisView;
  setView: (view: AnalysisView) => void;
  setFilters: (filters: Partial<AnalysisFilters>) => void;
  selectTheme: (themeId: string | null) => void;
  selectCharacter: (characterId: string | null) => void;
  selectDevice: (deviceId: string | null) => void;
  refreshAnalysis: () => Promise<void>;
  filteredThemes: Theme[];
  filteredCharacters: Character[];
  filteredDevices: LiteraryDevice[];
  themeStrengthDistribution: number[];
  characterRoleDistribution: Record<string, number>;
  deviceTypeDistribution: Record<string, number>;
}

type AnalysisAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: Error | null }
  | { type: 'SET_DATA'; payload: ProjectAnalysisData }
  | { type: 'SET_PROGRESS'; payload: number }
  | { type: 'SELECT_THEME'; payload: string | null }
  | { type: 'SELECT_CHARACTER'; payload: string | null }
  | { type: 'SELECT_DEVICE'; payload: string | null }
  | { type: 'SET_VIEW'; payload: AnalysisView }
  | { type: 'SET_FILTERS'; payload: Partial<AnalysisFilters> };

const initialState: AnalysisState = {
  data: null,
  loading: false,
  error: null,
  selectedTheme: null,
  selectedCharacter: null,
  selectedDevice: null,
  analysisProgress: 0,
};

const initialFilters: AnalysisFilters = {
  themeStrength: 0,
  characterRole: [],
  deviceTypes: [],
  timeRange: null,
};

function analysisReducer(state: AnalysisState, action: AnalysisAction): AnalysisState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload, error: null };
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    case 'SET_DATA':
      return { ...state, data: action.payload, loading: false, error: null };
    case 'SET_PROGRESS':
      return { ...state, analysisProgress: action.payload };
    case 'SELECT_THEME':
      return { ...state, selectedTheme: action.payload };
    case 'SELECT_CHARACTER':
      return { ...state, selectedCharacter: action.payload };
    case 'SELECT_DEVICE':
      return { ...state, selectedDevice: action.payload };
    default:
      return state;
  }
}

export function useProjectAnalysis({
  projectId,
  initialData,
  onAnalysisComplete,
}: UseProjectAnalysisProps): UseProjectAnalysisReturn {
  const [state, dispatch] = useReducer(analysisReducer, {
    ...initialState,
    data: initialData || null,
  });

  const [filters, setFilters] = useState<AnalysisFilters>(initialFilters);
  const [currentView, setCurrentView] = useState<AnalysisView>('themes');

  // Load initial data
  useEffect(() => {
    if (initialData) {
      dispatch({ type: 'SET_DATA', payload: initialData });
    } else {
      refreshAnalysis();
    }
  }, [projectId, initialData]);

  // Filter themes based on current filters
  const filteredThemes = useMemo(() => {
    if (!state.data?.themes) {
      return [];
    }
    return state.data.themes.filter(theme => theme.strength >= filters.themeStrength);
  }, [state.data?.themes, filters.themeStrength]);

  // Filter characters based on current filters
  const filteredCharacters = useMemo(() => {
    if (!state.data?.characters) {
      return [];
    }
    return state.data.characters.filter(
      char => !filters.characterRole.length || filters.characterRole.includes(char.role)
    );
  }, [state.data?.characters, filters.characterRole]);

  // Filter literary devices based on current filters
  const filteredDevices = useMemo(() => {
    if (!state.data?.literaryDevices) {
      return [];
    }
    return state.data.literaryDevices.filter(
      device => !filters.deviceTypes.length || filters.deviceTypes.includes(device.type)
    );
  }, [state.data?.literaryDevices, filters.deviceTypes]);

  // Calculate distributions for visualizations
  const themeStrengthDistribution = useMemo(() => {
    if (!state.data?.themes) {
      return Array(10).fill(0);
    }
    return Array(10)
      .fill(0)
      .map((_, i) => {
        const threshold = i / 10;
        return state.data!.themes.filter(
          t => t.strength >= threshold && t.strength < threshold + 0.1
        ).length;
      });
  }, [state.data?.themes]);

  const characterRoleDistribution = useMemo(() => {
    if (!state.data?.characters) {
      return {};
    }
    return state.data.characters.reduce((acc, char) => {
      acc[char.role] = (acc[char.role] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }, [state.data?.characters]);

  const deviceTypeDistribution = useMemo(() => {
    if (!state.data?.literaryDevices) {
      return {};
    }
    return state.data.literaryDevices.reduce((acc, device) => {
      acc[device.type] = (acc[device.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }, [state.data?.literaryDevices]);

  // Action handlers
  const setView = useCallback((view: AnalysisView) => {
    setCurrentView(view);
  }, []);

  const updateFilters = useCallback((newFilters: Partial<AnalysisFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  const selectTheme = useCallback((themeId: string | null) => {
    dispatch({ type: 'SELECT_THEME', payload: themeId });
  }, []);

  const selectCharacter = useCallback((characterId: string | null) => {
    dispatch({ type: 'SELECT_CHARACTER', payload: characterId });
  }, []);

  const selectDevice = useCallback((deviceId: string | null) => {
    dispatch({ type: 'SELECT_DEVICE', payload: deviceId });
  }, []);

  const refreshAnalysis = useCallback(async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      // TODO: Implement actual analysis logic here
      // This would involve calling your backend API or processing the text
      const data: ProjectAnalysisData = await analyzeProject(projectId);
      dispatch({ type: 'SET_DATA', payload: data });
      onAnalysisComplete?.(data);
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error as Error });
    }
  }, [projectId, onAnalysisComplete]);

  return {
    state,
    filters,
    currentView,
    setView,
    setFilters: updateFilters,
    selectTheme,
    selectCharacter,
    selectDevice,
    refreshAnalysis,
    filteredThemes,
    filteredCharacters,
    filteredDevices,
    themeStrengthDistribution,
    characterRoleDistribution,
    deviceTypeDistribution,
  };
}
