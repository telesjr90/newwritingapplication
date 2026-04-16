export interface ServiceCharacter {
  id: string;
  name: string;
  description: string;
  traits: string[];
  relationships: Array<{
    targetId: string;
    relationshipType: string;
    strength: number;
  }>;
  characterArc: {
    type: string;
    completionPercentage: number;
    milestones: Array<{
      description: string;
      chapterNumber: number;
    }>;
  };
  appearances: Array<{
    chapterNumber: number;
    sceneNumbers: number[];
    importance: number;
  }>;
}

export interface ServiceTheme {
  id: string;
  name: string;
  description: string;
  strength: number;
  occurrences: Array<{
    chapterNumber: number;
    textContext: string;
    importance: number;
  }>;
  relatedThemes: Array<{
    targetId: string;
    correlationStrength: number;
  }>;
}

export interface ServiceTextAnalysis {
  readability: {
    fleschKincaid: number;
    gunningFog: number;
    smog: number;
  };
  style: {
    sentenceVariety: number;
    vocabularyRichness: number;
    dialogueToNarration: number;
  };
  structure: {
    paragraphLength: number;
    sentenceLength: number;
    chapterBalance: number;
  };
  suggestions: Array<{
    type: string;
    description: string;
    severity: 'low' | 'medium' | 'high';
    location?: {
      chapter: number;
      paragraph: number;
    };
  }>;
}

export interface ServiceNarrativeAnalysis {
  plotPoints: Array<{
    id: string;
    type: string;
    description: string;
    chapter: number;
    significance: number;
    connectedPoints: string[];
  }>;
  structure: {
    pacing: number;
    tension: number;
    coherence: number;
  };
  arcs: Array<{
    type: string;
    resolution: number;
    keyPoints: string[];
  }>;
}

export interface ServiceTextAnalysisResult {
  wordCount: number;
  readingTime: number;
  readabilityScore: number;
  complexity: {
    sentences: number;
    avgWordLength: number;
    readabilityScore: number;
  };
  styleMetrics: {
    vocabulary: {
      uniqueWords: number;
      complexity: number;
      diversity: number;
      repeated: string[];
    };
    sentenceStructure: {
      avgLength: number;
      variety: number;
      complexity: number;
      patterns: string[];
    };
    dialogueMetrics: {
      frequency: number;
      distribution: number;
      characterVoices: string[];
    };
    descriptiveMetrics: {
      sensoryDetails: number;
      showVsTell: number;
      imageryDensity: number;
    };
  };
  processingTimeMs: number;
  version: string;
}

export interface ServiceNarrativeAnalysisResult {
  plotStructure: {
    structure: Array<{
      type: string;
      position: number;
      description: string;
    }>;
    arcs: Array<{
      type: string;
      progression: number[];
      description: string;
    }>;
    tension: Array<{
      chapter: number;
      value: number;
      event: string;
    }>;
    pacing: Array<{
      chapter: number;
      value: number;
      description: string;
    }>;
  };
  throughlines: Array<{
    id: string;
    type: string;
    description: string;
    progression: number[];
  }>;
  characterArcs: Array<{
    characterId: string;
    type: string;
    progression: number[];
    milestones: Array<{
      chapter: number;
      description: string;
    }>;
  }>;
  plotPoints: Array<{
    id: string;
    type: string;
    chapter: number;
    description: string;
    significance: number;
    connectedCharacters: string[];
  }>;
  processingTimeMs: number;
  version: string;
}
