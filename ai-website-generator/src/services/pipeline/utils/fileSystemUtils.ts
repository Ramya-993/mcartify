// src/services/pipeline/utils/fileSystemUtils.ts
// File System Utilities for Pipeline
// Helper functions for file operations

import { GeneratedFile } from '../../../types/ai.types';

/**
 * File System Utilities
 * 
 * Helper functions for working with generated files
 */
export class FileSystemUtils {
  /**
   * Normalize file path
   */
  static normalizePath(path: string): string {
    // Remove leading ./
    if (path.startsWith('./')) {
      path = path.substring(2);
    }

    // Ensure starts with src/
    if (!path.startsWith('src/')) {
      path = `src/${path}`;
    }

    // Add extension if missing
    if (!path.match(/\.(tsx?|jsx?|css|json)$/)) {
      // Guess extension based on path
      if (path.includes('/components/') || path.includes('/pages/')) {
        path += '.tsx';
      } else if (path.includes('/types/')) {
        path += '.ts';
      } else if (path.includes('/utils/') || path.includes('/services/')) {
        path += '.ts';
      } else {
        path += '.tsx'; // Default to .tsx
      }
    }

    return path;
  }

  /**
   * Get file directory
   */
  static getDirectory(path: string): string {
    const lastSlash = path.lastIndexOf('/');
    return lastSlash >= 0 ? path.substring(0, lastSlash) : '';
  }

  /**
   * Get file name without extension
   */
  static getFileName(path: string): string {
    const lastSlash = path.lastIndexOf('/');
    const fileName = lastSlash >= 0 ? path.substring(lastSlash + 1) : path;
    const lastDot = fileName.lastIndexOf('.');
    return lastDot >= 0 ? fileName.substring(0, lastDot) : fileName;
  }

  /**
   * Get file extension
   */
  static getExtension(path: string): string {
    const lastDot = path.lastIndexOf('.');
    return lastDot >= 0 ? path.substring(lastDot) : '';
  }

  /**
   * Group files by directory
   */
  static groupByDirectory(files: GeneratedFile[]): Map<string, GeneratedFile[]> {
    const grouped = new Map<string, GeneratedFile[]>();

    files.forEach(file => {
      const dir = this.getDirectory(file.path);
      if (!grouped.has(dir)) {
        grouped.set(dir, []);
      }
      grouped.get(dir)!.push(file);
    });

    return grouped;
  }

  /**
   * Sort files by path
   */
  static sortFiles(files: GeneratedFile[]): GeneratedFile[] {
    return [...files].sort((a, b) => a.path.localeCompare(b.path));
  }

  /**
   * Find file by path
   */
  static findFile(files: GeneratedFile[], path: string): GeneratedFile | undefined {
    return files.find(f => f.path === path || f.path === this.normalizePath(path));
  }

  /**
   * Check if file exists
   */
  static fileExists(files: GeneratedFile[], path: string): boolean {
    return this.findFile(files, path) !== undefined;
  }

  /**
   * Get all TypeScript files
   */
  static getTypeScriptFiles(files: GeneratedFile[]): GeneratedFile[] {
    return files.filter(f => f.language === 'typescript' || f.path.endsWith('.tsx') || f.path.endsWith('.ts'));
  }

  /**
   * Get all component files
   */
  static getComponentFiles(files: GeneratedFile[]): GeneratedFile[] {
    return files.filter(f => 
      f.path.includes('/components/') || 
      f.path.includes('/pages/') ||
      f.path.endsWith('.tsx')
    );
  }

  /**
   * Build file tree structure
   */
  static buildFileTree(files: GeneratedFile[]): FileTreeNode {
    const root: FileTreeNode = {
      name: 'root',
      path: '',
      type: 'directory',
      children: [],
    };

    files.forEach(file => {
      const parts = file.path.split('/');
      let current = root;

      parts.forEach((part, index) => {
        const isFile = index === parts.length - 1;
        const path = parts.slice(0, index + 1).join('/');

        let child = current.children?.find(c => c.name === part);

        if (!child) {
          child = {
            name: part,
            path,
            type: isFile ? 'file' : 'directory',
            children: isFile ? undefined : [],
            file: isFile ? file : undefined,
          };
          current.children!.push(child);
        }

        if (!isFile) {
          current = child;
        }
      });
    });

    return root;
  }

  /**
   * Calculate total size of files
   */
  static calculateTotalSize(files: GeneratedFile[]): number {
    return files.reduce((total, file) => total + file.content.length, 0);
  }

  /**
   * Format file size
   */
  static formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  /**
   * Get file statistics
   */
  static getStatistics(files: GeneratedFile[]): FileStatistics {
    const byLanguage = new Map<string, number>();
    const byDirectory = new Map<string, number>();
    
    files.forEach(file => {
      // By language
      byLanguage.set(file.language, (byLanguage.get(file.language) || 0) + 1);

      // By directory
      const dir = this.getDirectory(file.path) || 'root';
      byDirectory.set(dir, (byDirectory.get(dir) || 0) + 1);
    });

    return {
      totalFiles: files.length,
      totalSize: this.calculateTotalSize(files),
      byLanguage: Object.fromEntries(byLanguage),
      byDirectory: Object.fromEntries(byDirectory),
      averageFileSize: this.calculateTotalSize(files) / files.length,
    };
  }

  /**
   * Resolve relative import path
   */
  static resolveImportPath(fromFile: string, importPath: string): string {
    if (!importPath.startsWith('.')) {
      return importPath; // External package
    }

    const fromDir = this.getDirectory(fromFile);
    let resolved = importPath;

    if (importPath.startsWith('./')) {
      resolved = `${fromDir}/${importPath.substring(2)}`;
    } else if (importPath.startsWith('../')) {
      const upLevels = (importPath.match(/\.\.\//g) || []).length;
      const dirParts = fromDir.split('/');
      const newDir = dirParts.slice(0, -upLevels).join('/');
      resolved = `${newDir}/${importPath.replace(/\.\.\//g, '')}`;
    }

    return this.normalizePath(resolved);
  }

  /**
   * Extract all imports from file
   */
  static extractImports(file: GeneratedFile): string[] {
    const importRegex = /import\s+.*?\s+from\s+['"](.*?)['"];/g;
    const imports: string[] = [];
    let match;

    while ((match = importRegex.exec(file.content)) !== null) {
      imports.push(match[1]);
    }

    return imports;
  }

  /**
   * Check for circular dependencies
   */
  static findCircularDependencies(files: GeneratedFile[]): string[][] {
    const graph = new Map<string, Set<string>>();

    // Build dependency graph
    files.forEach(file => {
      const imports = this.extractImports(file).filter(imp => imp.startsWith('.'));
      const resolvedImports = imports.map(imp => this.resolveImportPath(file.path, imp));
      graph.set(file.path, new Set(resolvedImports));
    });

    // Find cycles
    const cycles: string[][] = [];
    const visited = new Set<string>();
    const recursionStack = new Set<string>();

    const dfs = (node: string, path: string[]): void => {
      if (recursionStack.has(node)) {
        // Found a cycle
        const cycleStart = path.indexOf(node);
        cycles.push([...path.slice(cycleStart), node]);
        return;
      }

      if (visited.has(node)) return;

      visited.add(node);
      recursionStack.add(node);

      const neighbors = graph.get(node) || new Set();
      neighbors.forEach(neighbor => {
        dfs(neighbor, [...path, node]);
      });

      recursionStack.delete(node);
    };

    files.forEach(file => {
      if (!visited.has(file.path)) {
        dfs(file.path, []);
      }
    });

    return cycles;
  }
}

export interface FileTreeNode {
  name: string;
  path: string;
  type: 'file' | 'directory';
  children?: FileTreeNode[];
  file?: GeneratedFile;
}

export interface FileStatistics {
  totalFiles: number;
  totalSize: number;
  byLanguage: Record<string, number>;
  byDirectory: Record<string, number>;
  averageFileSize: number;
}

export default FileSystemUtils;