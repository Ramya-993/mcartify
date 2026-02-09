// src/types/project.types.ts

import { GeneratedFile } from './ai.types';
import { Theme } from './chat.types';

export interface Project {
  id: string;
  name: string;
  description: string;
  files: GeneratedFile[];
  dependencies: string[];
  theme: Theme;
  createdAt: Date;
  updatedAt: Date;
  metadata?: {
    websiteType?: string;
    features?: string[];
    pages?: string[];
  };
}

export interface ProjectState {
  currentProject: Project | null;
  projects: Project[];
  isLoading: boolean;
  error: string | null;
}

export interface CreateProjectInput {
  name: string;
  description: string;
  websiteType?: string;
}

export interface UpdateProjectInput {
  name?: string;
  description?: string;
  files?: GeneratedFile[];
  dependencies?: string[];
  theme?: Theme;
}