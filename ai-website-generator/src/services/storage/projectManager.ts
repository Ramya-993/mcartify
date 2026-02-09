// src/services/storage/projectManager.ts

import { Project } from '../../types/project.types';
import { localStorageService } from './localStorage';

const PROJECTS_KEY = 'projects';
const CURRENT_PROJECT_KEY = 'current_project';

class ProjectManager {
  getAllProjects(): Project[] {
    return localStorageService.get<Project[]>(PROJECTS_KEY) || [];
  }

  getProject(id: string): Project | null {
    const projects = this.getAllProjects();
    return projects.find(p => p.id === id) || null;
  }

  saveProject(project: Project): void {
    const projects = this.getAllProjects();
    const index = projects.findIndex(p => p.id === project.id);
    
    if (index !== -1) {
      projects[index] = { ...project, updatedAt: new Date() };
    } else {
      projects.push(project);
    }
    
    localStorageService.set(PROJECTS_KEY, projects);
  }

  deleteProject(id: string): void {
    const projects = this.getAllProjects();
    const filtered = projects.filter(p => p.id !== id);
    localStorageService.set(PROJECTS_KEY, filtered);
    
    const current = this.getCurrentProject();
    if (current?.id === id) {
      this.clearCurrentProject();
    }
  }

  getCurrentProject(): Project | null {
    return localStorageService.get<Project>(CURRENT_PROJECT_KEY);
  }

  setCurrentProject(project: Project): void {
    localStorageService.set(CURRENT_PROJECT_KEY, project);
    this.saveProject(project);
  }

  clearCurrentProject(): void {
    localStorageService.remove(CURRENT_PROJECT_KEY);
  }

  createProject(name: string, description: string): Project {
    const newProject: Project = {
      id: `project_${Date.now()}`,
      name,
      description,
      files: [],
      dependencies: ['react', 'react-dom', 'react-router-dom', 'lucide-react'],
      theme: {
        name: 'Modern Blue',
        primaryColor: '#3B82F6',
        secondaryColor: '#1E40AF',
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.saveProject(newProject);
    this.setCurrentProject(newProject);
    return newProject;
  }

  exportProject(project: Project): string {
    return JSON.stringify(project, null, 2);
  }

  importProject(jsonString: string): Project {
    const project = JSON.parse(jsonString) as Project;
    project.id = `project_${Date.now()}`;
    project.createdAt = new Date();
    project.updatedAt = new Date();
    
    this.saveProject(project);
    return project;
  }

  getProjectCount(): number {
    return this.getAllProjects().length;
  }

  clearAllProjects(): void {
    localStorageService.remove(PROJECTS_KEY);
    this.clearCurrentProject();
  }
}

export const projectManager = new ProjectManager();
export default projectManager;