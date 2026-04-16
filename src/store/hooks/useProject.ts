import { useCallback } from 'react';
import type { Character, Relationship } from '@/store/hooks/types/character';
import type { Theme } from '@/store/hooks/types/dramatica';
import {
  addCharacter,
  addProject,
  addRelationship,
  addTheme,
  deleteCharacter,
  deleteProject,
  deleteRelationship,
  deleteTheme,
  setError,
  setLoading,
  setProject,
  setProjects,
  updateCharacter,
  updateProject,
  updateRelationship,
  updateTheme,
} from '@/store/hooks/slices/projectSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks/store';

export const useProject = () => {
  const dispatch = useAppDispatch();
  const { currentProject, projects, loading, error } = useAppSelector(
    state => state.project
  );

  // Project actions
  const handleSetProject = useCallback(
    (project: any) => {
      dispatch(setProject(project));
    },
    [dispatch]
  );

  const handleSetProjects = useCallback(
    (projects: any[]) => {
      dispatch(setProjects(projects));
    },
    [dispatch]
  );

  const handleAddProject = useCallback(
    (project: any) => {
      dispatch(addProject(project));
    },
    [dispatch]
  );

  const handleUpdateProject = useCallback(
    (project: any) => {
      dispatch(updateProject(project));
    },
    [dispatch]
  );

  const handleDeleteProject = useCallback(
    (projectId: string) => {
      dispatch(deleteProject(projectId));
    },
    [dispatch]
  );

  // Character actions
  const handleAddCharacter = useCallback(
    (character: Character) => {
      dispatch(addCharacter(character));
    },
    [dispatch]
  );

  const handleUpdateCharacter = useCallback(
    (character: Character) => {
      dispatch(updateCharacter(character));
    },
    [dispatch]
  );

  const handleDeleteCharacter = useCallback(
    (characterId: string) => {
      dispatch(deleteCharacter(characterId));
    },
    [dispatch]
  );

  // Relationship actions
  const handleAddRelationship = useCallback(
    (relationship: Relationship) => {
      dispatch(addRelationship(relationship));
    },
    [dispatch]
  );

  const handleUpdateRelationship = useCallback(
    (relationship: Relationship) => {
      dispatch(updateRelationship(relationship));
    },
    [dispatch]
  );

  const handleDeleteRelationship = useCallback(
    (relationshipId: string) => {
      dispatch(deleteRelationship(relationshipId));
    },
    [dispatch]
  );

  // Theme actions
  const handleAddTheme = useCallback(
    (theme: Theme) => {
      dispatch(addTheme(theme));
    },
    [dispatch]
  );

  const handleUpdateTheme = useCallback(
    (theme: Theme) => {
      dispatch(updateTheme(theme));
    },
    [dispatch]
  );

  const handleDeleteTheme = useCallback(
    (themeId: string) => {
      dispatch(deleteTheme(themeId));
    },
    [dispatch]
  );

  // Loading and error actions
  const handleSetLoading = useCallback(
    (isLoading: boolean) => {
      dispatch(setLoading(isLoading));
    },
    [dispatch]
  );

  const handleSetError = useCallback(
    (error: string | null) => {
      dispatch(setError(error));
    },
    [dispatch]
  );

  return {
    // State
    currentProject,
    projects,
    loading,
    error,

    // Project actions
    setProject: handleSetProject,
    setProjects: handleSetProjects,
    addProject: handleAddProject,
    updateProject: handleUpdateProject,
    deleteProject: handleDeleteProject,

    // Character actions
    addCharacter: handleAddCharacter,
    updateCharacter: handleUpdateCharacter,
    deleteCharacter: handleDeleteCharacter,

    // Relationship actions
    addRelationship: handleAddRelationship,
    updateRelationship: handleUpdateRelationship,
    deleteRelationship: handleDeleteRelationship,

    // Theme actions
    addTheme: handleAddTheme,
    updateTheme: handleUpdateTheme,
    deleteTheme: handleDeleteTheme,

    // Loading and error actions
    setLoading: handleSetLoading,
    setError: handleSetError,
  };
};
