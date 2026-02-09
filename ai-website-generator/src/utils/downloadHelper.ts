// src/utils/downloadHelper.ts

import { GeneratedFile } from '../types/ai.types';
import { Project } from '../types/project.types';
import { FileGenerator } from './fileGenerator';

export class DownloadHelper {
  static async downloadAsZip(project: Project): Promise<void> {
    // Note: In production, use JSZip library
    // For now, we'll create a text file with all content
    const allFiles = [...project.files, ...FileGenerator.getAllConfigFiles(project)];
    
    const content = this.createFileStructure(allFiles);
    const blob = new Blob([content], { type: 'text/plain' });
    
    this.downloadBlob(blob, `${project.name}.txt`);
  }

  static downloadSingleFile(file: GeneratedFile): void {
    const blob = new Blob([file.content], { type: 'text/plain' });
    const filename = file.path.split('/').pop() || 'file.txt';
    
    this.downloadBlob(blob, filename);
  }

  static async copyToClipboard(content: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(content);
      return true;
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      
      // Fallback method
      return this.fallbackCopyToClipboard(content);
    }
  }

  static async copyFileToClipboard(file: GeneratedFile): Promise<boolean> {
    return this.copyToClipboard(file.content);
  }

  static async copyAllFilesToClipboard(files: GeneratedFile[]): Promise<boolean> {
    const content = this.createFileStructure(files);
    return this.copyToClipboard(content);
  }

  static downloadAsJSON(data: any, filename: string): void {
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    
    this.downloadBlob(blob, filename.endsWith('.json') ? filename : `${filename}.json`);
  }

  static exportProject(project: Project): void {
    this.downloadAsJSON(project, `${project.name}-export.json`);
  }

  private static downloadBlob(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
  }

  private static createFileStructure(files: GeneratedFile[]): string {
    let content = '# Generated Website Files\n\n';
    
    files.forEach(file => {
      content += `${'='.repeat(80)}\n`;
      content += `File: ${file.path}\n`;
      content += `Language: ${file.language}\n`;
      content += `${'='.repeat(80)}\n\n`;
      content += file.content;
      content += '\n\n';
    });
    
    return content;
  }

  private static fallbackCopyToClipboard(content: string): boolean {
    try {
      const textArea = document.createElement('textarea');
      textArea.value = content;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      
      return successful;
    } catch (error) {
      console.error('Fallback copy failed:', error);
      return false;
    }
  }

  static createDownloadLink(content: string, filename: string, mimeType: string = 'text/plain'): string {
    const blob = new Blob([content], { type: mimeType });
    return URL.createObjectURL(blob);
  }

  static getFileSizeString(content: string): string {
    const bytes = new Blob([content]).size;
    
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
}

export default DownloadHelper;