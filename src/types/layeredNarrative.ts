export interface Plotline {
  id: string; // Unique identifier for the plotline
  title: string; // Title of the plotline
  description: string; // Description of the plotline
}

export interface Theme {
  id: string; // Unique identifier for the theme
  title: string; // Title of the theme
  description: string; // Description of the theme
}

export interface CharacterArc {
  id: string; // Unique identifier for the character arc
  characterId: string; // ID of the character
  description: string; // Description of the character arc
}

export interface LayeredNarrativeAnalysis {
  plotlines: Plotline[]; // List of plotlines
  themes: Theme[]; // List of themes
  characterArcs: CharacterArc[]; // List of character arcs
} 