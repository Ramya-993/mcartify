// src/hooks/useProject.ts

import { useState, useCallback } from 'react';
import { Project } from '../types/project.types';
import { GeneratedFile } from '../types/ai.types';
import { Theme } from '../types/chat.types';
import { useLocalStorage } from './useLocalStorage';

interface UseProjectResult {
  currentProject: Project | null;
  projects: Project[];
  isLoading: boolean;
  error: string | null;
  createProject: (name: string, description: string) => Project;
  updateProject: (projectId: string, updates: Partial<Project>) => void;
  deleteProject: (projectId: string) => void;
  loadProject: (projectId: string) => void;
  saveProject: () => void;
  updateProjectFiles: (files: GeneratedFile[]) => void;
  updateProjectTheme: (theme: Theme) => void;
  updateProjectDependencies: (dependencies: string[]) => void;
}

export function useProject(): UseProjectResult {
  const { getItem, setItem, removeItem } = useLocalStorage();
  
  const [currentProject, setCurrentProject] = useState<Project | null>(() => {
    const saved = getItem('currentProject');
    return saved ? JSON.parse(saved) : null;
  });

  const [projects, setProjects] = useState<Project[]>(() => {
    const saved = getItem('projects');
    return saved ? JSON.parse(saved) : [];
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Create new project
  const createProject = useCallback((name: string, description: string): Project => {
    const newProject: Project = {
      id: Date.now().toString(),
      name,
      description,
      files: [],
      dependencies: ['react', 'react-dom', 'react-router-dom'],
      theme: {
        name: 'Default',
        primaryColor: '#3B82F6',
        secondaryColor: '#1E40AF',
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    setCurrentProject(newProject);
    setProjects(prev => [...prev, newProject]);
    
    // Save to localStorage
    setItem('currentProject', JSON.stringify(newProject));
    setItem('projects', JSON.stringify([...projects, newProject]));

    return newProject;
  }, [projects, setItem]);

  // Update existing project
  const updateProject = useCallback((projectId: string, updates: Partial<Project>) => {
    setProjects(prev => {
      const updated = prev.map(p => 
        p.id === projectId 
          ? { ...p, ...updates, updatedAt: new Date() }
          : p
      );
      setItem('projects', JSON.stringify(updated));
      return updated;
    });

    if (currentProject?.id === projectId) {
      const updatedProject = { ...currentProject, ...updates, updatedAt: new Date() };
      setCurrentProject(updatedProject);
      setItem('currentProject', JSON.stringify(updatedProject));
    }
  }, [currentProject, setItem]);

  // Delete project
  const deleteProject = useCallback((projectId: string) => {
    setProjects(prev => {
      const filtered = prev.filter(p => p.id !== projectId);
      setItem('projects', JSON.stringify(filtered));
      return filtered;
    });

    if (currentProject?.id === projectId) {
      setCurrentProject(null);
      removeItem('currentProject');
    }
  }, [currentProject, setItem, removeItem]);

  // Load project by ID
  const loadProject = useCallback((projectId: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const project = projects.find(p => p.id === projectId);
      
      if (!project) {
        throw new Error('Project not found');
      }

      setCurrentProject(project);
      setItem('currentProject', JSON.stringify(project));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load project';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [projects, setItem]);

  // Save current project
  const saveProject = useCallback(() => {
    if (!currentProject) return;

    const updatedProject = { ...currentProject, updatedAt: new Date() };
    
    setProjects(prev => {
      const updated = prev.map(p => 
        p.id === currentProject.id ? updatedProject : p
      );
      setItem('projects', JSON.stringify(updated));
      return updated;
    });

    setCurrentProject(updatedProject);
    setItem('currentProject', JSON.stringify(updatedProject));
  }, [currentProject, setItem]);

  // Update project files
  const updateProjectFiles = useCallback((files: GeneratedFile[]) => {
    if (!currentProject) return;

    updateProject(currentProject.id, { files });
  }, [currentProject, updateProject]);

  // Update project theme
  const updateProjectTheme = useCallback((theme: Theme) => {
    if (!currentProject) return;

    updateProject(currentProject.id, { theme });
  }, [currentProject, updateProject]);

  // Update project dependencies
  const updateProjectDependencies = useCallback((dependencies: string[]) => {
    if (!currentProject) return;

    updateProject(currentProject.id, { dependencies });
  }, [currentProject, updateProject]);

  return {
    currentProject,
    projects,
    isLoading,
    error,
    createProject,
    updateProject,
    deleteProject,
    loadProject,
    saveProject,
    updateProjectFiles,
    updateProjectTheme,
    updateProjectDependencies,
  };
}

export default useProject;