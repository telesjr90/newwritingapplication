export interface Scene {
  id: string; // Unique identifier for the scene
  title: string; // Title of the scene
  description: string; // Description of the scene
}

export interface Act {
  id: string; // Unique identifier for the act
  title: string; // Title of the act
  scenes: Scene[]; // List of scenes in the act
}

export interface StoryOutline {
  id: string; // Unique identifier for the outline
  title: string; // Title of the story
  acts: Act[]; // List of acts in the story
} 