// src/hooks/useCodeExport.ts

import { useState, useCallback } from 'react';
import { GeneratedFile } from '../types/ai.types';

export type ExportFormat = 'zip' | 'github' | 'codesandbox';

interface UseCodeExportResult {
  isExporting: boolean;
  exportProgress: number;
  error: string | null;
  exportAsZip: (files: GeneratedFile[], projectName: string) => Promise<void>;
  exportToGitHub: (files: GeneratedFile[], repoName: string) => Promise<void>;
  exportToCodeSandbox: (files: GeneratedFile[]) => Promise<void>;
  copyToClipboard: (content: string) => Promise<boolean>;
  downloadFile: (content: string, filename: string) => void;
}

export function useCodeExport(): UseCodeExportResult {
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Export as ZIP file
  const exportAsZip = useCallback(async (files: GeneratedFile[], projectName: string) => {
    setIsExporting(true);
    setExportProgress(0);
    setError(null);

    try {
      // Note: In a real implementation, you'd use JSZip library
      // For now, we'll create a simple text representation
      
      setExportProgress(30);
      
      const fileContents = files.map(file => 
        `// ${file.path}\n${file.content}`
      ).join('\n\n' + '='.repeat(80) + '\n\n');

      setExportProgress(70);

      // Create a blob and download
      const blob = new Blob([fileContents], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${projectName}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setExportProgress(100);

      // Show success message
      console.log('Files exported successfully');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Export failed';
      setError(errorMessage);
      console.error('Export error:', err);
    } finally {
      setIsExporting(false);
      setTimeout(() => setExportProgress(0), 1000);
    }
  }, []);

  // Export to GitHub (placeholder - requires GitHub API integration)
  const exportToGitHub = useCallback(async (files: GeneratedFile[], repoName: string) => {
    setIsExporting(true);
    setError(null);

    try {
      // This would require GitHub OAuth and API integration
      console.log('GitHub export not yet implemented');
      alert('GitHub export feature coming soon! For now, please use ZIP export.');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'GitHub export failed';
      setError(errorMessage);
    } finally {
      setIsExporting(false);
    }
  }, []);

  // Export to CodeSandbox (placeholder)
  const exportToCodeSandbox = useCallback(async (files: GeneratedFile[]) => {
    setIsExporting(true);
    setError(null);

    try {
      // This would require CodeSandbox API integration
      console.log('CodeSandbox export not yet implemented');
      alert('CodeSandbox export feature coming soon!');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'CodeSandbox export failed';
      setError(errorMessage);
    } finally {
      setIsExporting(false);
    }
  }, []);

  // Copy text to clipboard
  const copyToClipboard = useCallback(async (content: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(content);
      return true;
    } catch (err) {
      console.error('Failed to copy to clipboard:', err);
      
      // Fallback method
      try {
        const textArea = document.createElement('textarea');
        textArea.value = content;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        return true;
      } catch (fallbackErr) {
        console.error('Fallback copy failed:', fallbackErr);
        return false;
      }
    }
  }, []);

  // Download single file
  const downloadFile = useCallback((content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, []);

  return {
    isExporting,
    exportProgress,
    error,
    exportAsZip,
    exportToGitHub,
    exportToCodeSandbox,
    copyToClipboard,
    downloadFile,
  };
}

export default useCodeExport;