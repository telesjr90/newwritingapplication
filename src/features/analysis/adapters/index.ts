import {
    AnalysisType,
    Character,
    CharacterAnalysisResult, CharacterMetric,
    CharacterRelationship, CharacterTrait, ServiceAnalysisResponse, Theme,
    ThemeAnalysisResult, ThemeMetric, ThemeOccurrence
} from '@/features/analysis/adapters/types';

export interface RawCharacterData {
  id: string;
  name: string;
  role: string;
  traits: Array<{
    name: string;
    value: number;
    category: string;
  }>;
  appearances: Array<{
    chapter: number;
    text: string;
  }>;
  relationships: Array<{
    target: string;
    type: string;
    strength: number;
  }>;
}

export interface RawThemeData {
  id: string;
  name: string;
  description: string;
  strength: number;
  occurrences: Array<{
    chapter: number;
    text: string;
    strength: number;
  }>;
  related: Array<{
    theme: string;
    type: string;
    strength: number;
  }>;
}

export function adaptCharacterAnalysis(
  response: ServiceAnalysisResponse<RawCharacterData[]>
): CharacterAnalysisResult {
  const characters = response.data.map((raw: RawCharacterData): Character => ({
    id: raw.id,
    name: raw.name,
    role: raw.role as Character['role'],
    traits: raw.traits.map((t): CharacterTrait => ({
      id: `${raw.id}-${t.name}`,
      name: t.name,
      category: t.category,
      value: t.value,
      strength: t.value,
      evidence: [],
      description: undefined
    })),
    appearances: raw.appearances.map((a) => ({
      chapter: a.chapter,
      context: a.text,
      significance: 1
    })),
    development: [],
    relationships: raw.relationships.map((r): CharacterRelationship => ({
      id: `${raw.id}-${r.target}`,
      targetId: r.target,
      type: r.type,
      strength: r.strength,
      dynamics: [],
      interactions: 0,
      sentiment: 0
    })),
    metrics: [] as CharacterMetric[],
    trends: {}
  }));

  return {
    type: AnalysisType.Character,
    characters,
    relationships: [],
    arcs: [],
    metrics: {
      screenTime: 0,
      relationshipCount: 0,
      developmentScore: 0,
      consistency: 0
    }
  };
}

export function adaptThemeAnalysis(
  response: ServiceAnalysisResponse<RawThemeData[]>
): ThemeAnalysisResult {
  const themes = response.data.map((raw: RawThemeData): Theme => ({
    id: raw.id,
    name: raw.name,
    description: raw.description,
    strength: raw.strength,
    relatedThemes: raw.related.map((r) => ({
      themeId: r.theme,
      relationship: r.type,
      strength: r.strength
    })),
    occurrences: raw.occurrences.map((o): ThemeOccurrence => ({
      id: `${raw.id}-${o.chapter}`,
      themeId: raw.id,
      chapter: o.chapter,
      context: o.text,
      strength: o.strength,
      characters: [],
      evidence: []
    })),
    metrics: [] as ThemeMetric[]
  }));

  return {
    type: AnalysisType.Theme,
    themes,
    themeOccurrences: themes.flatMap((t) => t.occurrences),
    metrics: {
      themeCount: themes.length,
      averageStrength: themes.reduce((acc: number, t: Theme) => acc + t.strength, 0) / themes.length,
      thematicCohesion: 0,
      complexity: 0,
      consistency: 0
    },
    relationships: themes.flatMap((t) =>
      t.relatedThemes.map((r) => ({
        source: t.id,
        target: r.themeId,
        type: r.relationship,
        strength: r.strength
      }))
    )
  };
}

