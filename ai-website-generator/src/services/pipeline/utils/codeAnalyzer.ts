// src/services/pipeline/utils/codeAnalyzer.ts
// Code Quality Analysis Utilities
// Static analysis tools for generated code

import { GeneratedFile } from '../../../types/ai.types';

export interface CodeMetrics {
  linesOfCode: number;
  fileCount: number;
  complexity: number;
  maintainability: number;
  quality: 'excellent' | 'good' | 'fair' | 'poor';
}

export interface FileAnalysis {
  file: GeneratedFile;
  issues: CodeIssue[];
  metrics: {
    lines: number;
    complexity: number;
    imports: number;
    exports: number;
  };
}

export interface CodeIssue {
  severity: 'error' | 'warning' | 'info';
  message: string;
  line?: number;
  suggestion?: string;
}

/**
 * Code Analyzer - Static Code Analysis
 * 
 * Analyzes generated code for:
 * - Code quality
 * - Potential bugs
 * - Best practice violations
 * - Complexity metrics
 */
export class CodeAnalyzer {
  /**
   * Analyze all files and return overall metrics
   */
  static analyzeAll(files: GeneratedFile[]): CodeMetrics {
    const totalLines = files.reduce(
      (sum, file) => sum + file.content.split('\n').length,
      0
    );

    const avgComplexity = files.reduce(
      (sum, file) => sum + this.calculateComplexity(file.content),
      0
    ) / files.length;

    const quality = this.determineQuality(avgComplexity, files.length);

    return {
      linesOfCode: totalLines,
      fileCount: files.length,
      complexity: Math.round(avgComplexity),
      maintainability: this.calculateMaintainability(files),
      quality,
    };
  }

  /**
   * Analyze individual file
   */
  static analyzeFile(file: GeneratedFile): FileAnalysis {
    const issues = this.findIssues(file);
    const metrics = {
      lines: file.content.split('\n').length,
      complexity: this.calculateComplexity(file.content),
      imports: this.countImports(file.content),
      exports: this.countExports(file.content),
    };

    return { file, issues, metrics };
  }

  /**
   * Find issues in code
   */
  private static findIssues(file: GeneratedFile): CodeIssue[] {
    const issues: CodeIssue[] = [];
    const lines = file.content.split('\n');

    lines.forEach((line, index) => {
      // Check for TODOs
      if (line.includes('TODO') || line.includes('FIXME')) {
        issues.push({
          severity: 'warning',
          message: 'Contains TODO/FIXME comment',
          line: index + 1,
          suggestion: 'Complete the implementation',
        });
      }

      // Check for console.logs
      if (line.includes('console.log') && !line.includes('console.error')) {
        issues.push({
          severity: 'info',
          message: 'Contains console.log (remove for production)',
          line: index + 1,
          suggestion: 'Remove or replace with proper logging',
        });
      }

      // Check for any in TypeScript
      if (file.language === 'typescript' && line.match(/:\s*any\b/)) {
        issues.push({
          severity: 'warning',
          message: 'Uses "any" type',
          line: index + 1,
          suggestion: 'Use specific type instead',
        });
      }

      // Check for commented code
      if (line.trim().startsWith('//') && line.length > 50) {
        issues.push({
          severity: 'info',
          message: 'Large commented code block',
          line: index + 1,
          suggestion: 'Remove if not needed',
        });
      }
    });

    return issues;
  }

  /**
   * Calculate cyclomatic complexity
   */
  private static calculateComplexity(code: string): number {
    let complexity = 1; // Base complexity

    // Count decision points
    const patterns = [
      /\bif\b/g,
      /\belse\b/g,
      /\bfor\b/g,
      /\bwhile\b/g,
      /\bcase\b/g,
      /\bcatch\b/g,
      /\&\&/g,
      /\|\|/g,
      /\?/g, // Ternary operator
    ];

    patterns.forEach(pattern => {
      const matches = code.match(pattern);
      if (matches) {
        complexity += matches.length;
      }
    });

    return complexity;
  }

  /**
   * Calculate maintainability index (0-100)
   */
  private static calculateMaintainability(files: GeneratedFile[]): number {
    let score = 100;

    files.forEach(file => {
      const lines = file.content.split('\n').length;
      const complexity = this.calculateComplexity(file.content);

      // Penalize for large files
      if (lines > 300) score -= 5;
      if (lines > 500) score -= 10;

      // Penalize for high complexity
      if (complexity > 20) score -= 10;
      if (complexity > 50) score -= 20;

      // Penalize for missing types in TypeScript
      if (file.language === 'typescript') {
        const anyCount = (file.content.match(/:\s*any\b/g) || []).length;
        score -= anyCount * 2;
      }
    });

    return Math.max(0, Math.min(100, score));
  }

  /**
   * Determine overall quality
   */
  private static determineQuality(
    complexity: number,
    fileCount: number
  ): 'excellent' | 'good' | 'fair' | 'poor' {
    if (complexity < 10 && fileCount < 30) return 'excellent';
    if (complexity < 20 && fileCount < 50) return 'good';
    if (complexity < 40) return 'fair';
    return 'poor';
  }

  /**
   * Count import statements
   */
  private static countImports(code: string): number {
    const matches = code.match(/^import\s+/gm);
    return matches ? matches.length : 0;
  }

  /**
   * Count export statements
   */
  private static countExports(code: string): number {
    const matches = code.match(/^export\s+/gm);
    return matches ? matches.length : 0;
  }

  /**
   * Check if code is complete (no placeholders)
   */
  static isComplete(file: GeneratedFile): boolean {
    const content = file.content.toLowerCase();
    
    const placeholders = [
      'todo',
      'fixme',
      'implement',
      'add code here',
      'your code here',
      'placeholder',
    ];

    return !placeholders.some(placeholder => content.includes(placeholder));
  }

  /**
   * Validate imports (check if imported files exist)
   */
  static validateImports(
    file: GeneratedFile,
    allFiles: GeneratedFile[]
  ): string[] {
    const missingImports: string[] = [];
    const importRegex = /import\s+.*?\s+from\s+['"](\..*?)['"];/g;
    let match;

    while ((match = importRegex.exec(file.content)) !== null) {
      const importPath = match[1];
      
      // Resolve relative path
      const fileDir = file.path.substring(0, file.path.lastIndexOf('/'));
      let resolvedPath = importPath;

      if (importPath.startsWith('./')) {
        resolvedPath = `${fileDir}/${importPath.substring(2)}`;
      } else if (importPath.startsWith('../')) {
        const upLevels = importPath.match(/\.\.\//g)?.length || 0;
        const dirParts = fileDir.split('/');
        const newDir = dirParts.slice(0, -upLevels).join('/');
        resolvedPath = `${newDir}/${importPath.replace(/\.\.\//g, '')}`;
      }

      // Add extensions if missing
      const extensions = ['.tsx', '.ts', '.jsx', '.js'];
      const exists = extensions.some(ext => 
        allFiles.some(f => f.path === resolvedPath + ext || f.path === resolvedPath)
      );

      if (!exists) {
        missingImports.push(resolvedPath);
      }
    }

    return missingImports;
  }

  /**
   * Generate quality report
   */
  static generateReport(files: GeneratedFile[]): string {
    const metrics = this.analyzeAll(files);
    const fileAnalyses = files.map(f => this.analyzeFile(f));
    
    const totalIssues = fileAnalyses.reduce(
      (sum, analysis) => sum + analysis.issues.length,
      0
    );

    return `
CODE QUALITY REPORT
==================

Overall Metrics:
- Files: ${metrics.fileCount}
- Lines of Code: ${metrics.linesOfCode}
- Avg Complexity: ${metrics.complexity}
- Maintainability: ${metrics.maintainability}/100
- Quality: ${metrics.quality.toUpperCase()}

Issues Found: ${totalIssues}
${fileAnalyses
  .filter(a => a.issues.length > 0)
  .map(a => `  - ${a.file.path}: ${a.issues.length} issues`)
  .join('\n')}

Recommendations:
${metrics.quality === 'poor' ? '- Consider refactoring complex files' : ''}
${metrics.maintainability < 70 ? '- Improve code maintainability' : ''}
${totalIssues > 10 ? '- Address identified issues' : ''}
${metrics.complexity > 30 ? '- Reduce code complexity' : ''}
    `.trim();
  }
}

export default CodeAnalyzer;