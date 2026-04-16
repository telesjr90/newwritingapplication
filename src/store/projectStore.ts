import { create } from 'zustand';

interface Character {
  id: string;
  name: string;
  description: string;
}

interface Throughline {
  id: string;
  title: string;
  description: string;
}

interface Project {
  id: string;
  title: string;
  description: string;
  characters: Character[];
  throughlines: Throughline[];
}

interface ProjectState {
  currentProject: Project | null;
  setCurrentProject: (project: Project) => void;
}

export const useProjectStore = create<ProjectState>(set => ({
  currentProject: null,
  setCurrentProject: project => set({ currentProject: project }),
}));
