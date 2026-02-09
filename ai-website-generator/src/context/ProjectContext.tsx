// src/context/ProjectContext.tsx

import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { Project } from '../types/project.types';
import { GeneratedFile } from '../types/ai.types';
import { Theme } from '../types/chat.types';
import { projectManager } from '../services/storage/projectManager';

interface ProjectContextType {
  currentProject: Project | null;
  projects: Project[];
  createProject: (name: string, description: string) => Project;
  loadProject: (id: string) => void;
  saveProject: () => void;
  deleteProject: (id: string) => void;
  updateProjectFiles: (files: GeneratedFile[]) => void;
  updateProjectTheme: (theme: Theme) => void;
  updateProjectDependencies: (dependencies: string[]) => void;
  clearCurrentProject: () => void;
  refreshProjects: () => void;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

interface ProjectProviderProps {
  children: ReactNode;
}

export function ProjectProvider({ children }: ProjectProviderProps) {
  const [currentProject, setCurrentProject] = useState<Project | null>(() => {
    return projectManager.getCurrentProject();
  });

  const [projects, setProjects] = useState<Project[]>(() => {
    return projectManager.getAllProjects();
  });

  const createProject = useCallback((name: string, description: string): Project => {
    const newProject = projectManager.createProject(name, description);
    setCurrentProject(newProject);
    setProjects(projectManager.getAllProjects());
    return newProject;
  }, []);

  const loadProject = useCallback((id: string) => {
    const project = projectManager.getProject(id);
    if (project) {
      setCurrentProject(project);
      projectManager.setCurrentProject(project);
    }
  }, []);

  const saveProject = useCallback(() => {
    if (currentProject) {
      projectManager.saveProject(currentProject);
      setProjects(projectManager.getAllProjects());
    }
  }, [currentProject]);

  const deleteProject = useCallback((id: string) => {
    projectManager.deleteProject(id);
    setProjects(projectManager.getAllProjects());
    
    if (currentProject?.id === id) {
      setCurrentProject(null);
    }
  }, [currentProject]);

  const updateProjectFiles = useCallback((files: GeneratedFile[]) => {
    if (currentProject) {
      const updated = {
        ...currentProject,
        files,
        updatedAt: new Date(),
      };
      setCurrentProject(updated);
      projectManager.saveProject(updated);
    }
  }, [currentProject]);

  const updateProjectTheme = useCallback((theme: Theme) => {
    if (currentProject) {
      const updated = {
        ...currentProject,
        theme,
        updatedAt: new Date(),
      };
      setCurrentProject(updated);
      projectManager.saveProject(updated);
    }
  }, [currentProject]);

  const updateProjectDependencies = useCallback((dependencies: string[]) => {
    if (currentProject) {
      const updated = {
        ...currentProject,
        dependencies,
        updatedAt: new Date(),
      };
      setCurrentProject(updated);
      projectManager.saveProject(updated);
    }
  }, [currentProject]);

  const clearCurrentProject = useCallback(() => {
    setCurrentProject(null);
    projectManager.clearCurrentProject();
  }, []);

  const refreshProjects = useCallback(() => {
    setProjects(projectManager.getAllProjects());
    const current = projectManager.getCurrentProject();
    setCurrentProject(current);
  }, []);

  const value: ProjectContextType = {
    currentProject,
    projects,
    createProject,
    loadProject,
    saveProject,
    deleteProject,
    updateProjectFiles,
    updateProjectTheme,
    updateProjectDependencies,
    clearCurrentProject,
    refreshProjects,
  };

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
}

export function useProject(): ProjectContextType {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProject must be used within ProjectProvider');
  }
  return context;
}

export default ProjectContext;