// src/services/codeCompiler/validator.ts

import { GeneratedFile } from '../../types/ai.types';

export interface ValidationError {
  file: string;
  line?: number;
  column?: number;
  message: string;
  severity: 'error' | 'warning';
  code?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
}

export class CodeValidator {
  /**
   * Validate all generated files
   */
  static validateFiles(files: GeneratedFile[]): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: ValidationError[] = [];

    files.forEach(file => {
      const fileErrors = this.validateFile(file);
      errors.push(...fileErrors.errors);
      warnings.push(...fileErrors.warnings);
    });

    // Check for structural issues
    const structuralErrors = this.validateStructure(files);
    errors.push(...structuralErrors);

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }

  /**
   * Validate a single file
   */
  static validateFile(file: GeneratedFile): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: ValidationError[] = [];

    // Check file has content
    if (!file.content || file.content.trim().length === 0) {
      errors.push({
        file: file.path,
        message: 'File is empty',
        severity: 'error',
      });
      return { valid: false, errors, warnings };
    }

    // Validate based on file type
    if (file.language === 'typescript' || file.language === 'javascript') {
      const tsErrors = this.validateTypeScript(file);
      errors.push(...tsErrors.errors);
      warnings.push(...tsErrors.warnings);
    }

    // Check for common issues
    const commonIssues = this.checkCommonIssues(file);
    errors.push(...commonIssues.errors);
    warnings.push(...commonIssues.warnings);

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }

  /**
   * Validate TypeScript/JavaScript code
   */
  private static validateTypeScript(file: GeneratedFile): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: ValidationError[] = [];
    const content = file.content;

    // Check for syntax errors (basic checks)
    
    // 1. Unclosed brackets
    const openBrackets = (content.match(/\{/g) || []).length;
    const closeBrackets = (content.match(/\}/g) || []).length;
    if (openBrackets !== closeBrackets) {
      errors.push({
        file: file.path,
        message: `Mismatched curly braces: ${openBrackets} opening, ${closeBrackets} closing`,
        severity: 'error',
      });
    }

    // 2. Unclosed parentheses
    const openParens = (content.match(/\(/g) || []).length;
    const closeParens = (content.match(/\)/g) || []).length;
    if (openParens !== closeParens) {
      errors.push({
        file: file.path,
        message: `Mismatched parentheses: ${openParens} opening, ${closeParens} closing`,
        severity: 'error',
      });
    }

    // 3. Check for required imports in React files
    if (file.path.endsWith('.tsx') || file.path.endsWith('.jsx')) {
      if (!content.includes('import') && !content.includes('React')) {
        warnings.push({
          file: file.path,
          message: 'React component file missing import statements',
          severity: 'warning',
        });
      }

      // Check for export
      if (!content.includes('export')) {
        errors.push({
          file: file.path,
          message: 'Component file missing export statement',
          severity: 'error',
        });
      }
    }

    // 4. Check for TypeScript-specific issues
    if (file.language === 'typescript') {
      // Check for any types (warning)
      const anyTypeCount = (content.match(/:\s*any/g) || []).length;
      if (anyTypeCount > 3) {
        warnings.push({
          file: file.path,
          message: `File contains ${anyTypeCount} 'any' types. Consider using specific types.`,
          severity: 'warning',
        });
      }
    }

    // 5. Check for TODO/FIXME comments (warnings)
    const todoMatches = content.match(/\/\/\s*(TODO|FIXME|HACK)/gi);
    if (todoMatches && todoMatches.length > 0) {
      warnings.push({
        file: file.path,
        message: `File contains ${todoMatches.length} TODO/FIXME comments`,
        severity: 'warning',
      });
    }

    return { valid: errors.length === 0, errors, warnings };
  }

  /**
   * Check for common code issues
   */
  private static checkCommonIssues(file: GeneratedFile): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: ValidationError[] = [];
    const content = file.content;

    // 1. Check for placeholder code
    const placeholders = [
      '// placeholder',
      '// TODO',
      '// IMPLEMENT',
      'throw new Error("Not implemented")',
    ];

    placeholders.forEach(placeholder => {
      if (content.toLowerCase().includes(placeholder.toLowerCase())) {
        warnings.push({
          file: file.path,
          message: `File contains placeholder code: "${placeholder}"`,
          severity: 'warning',
        });
      }
    });

    // 2. Check for console statements (warning in production)
    const consoleCount = (content.match(/console\.(log|warn|error|debug)/g) || []).length;
    if (consoleCount > 5) {
      warnings.push({
        file: file.path,
        message: `File contains ${consoleCount} console statements`,
        severity: 'warning',
      });
    }

    // 3. Check for missing semicolons (if using semicolons style)
    const lines = content.split('\n');
    const codeLinesWithoutSemicolon = lines.filter(line => {
      const trimmed = line.trim();
      return (
        trimmed.length > 0 &&
        !trimmed.startsWith('//') &&
        !trimmed.startsWith('/*') &&
        !trimmed.endsWith('{') &&
        !trimmed.endsWith('}') &&
        !trimmed.endsWith(';') &&
        !trimmed.endsWith(',')
      );
    });

    // Only warn if most lines are missing semicolons
    if (codeLinesWithoutSemicolon.length > lines.length * 0.7) {
      // Probably intentional (no semicolon style)
    }

    return { valid: true, errors, warnings };
  }

  /**
   * Validate overall project structure
   */
  private static validateStructure(files: GeneratedFile[]): ValidationError[] {
    const errors: ValidationError[] = [];

    // 1. Check for essential files
    const hasAppFile = files.some(f => f.path.includes('App.tsx') || f.path.includes('App.jsx'));
    const hasMainFile = files.some(f => f.path.includes('main.tsx') || f.path.includes('index.tsx'));

    if (!hasAppFile) {
      errors.push({
        file: 'Project Structure',
        message: 'Missing App.tsx or App.jsx entry component',
        severity: 'error',
      });
    }

    if (!hasMainFile) {
      errors.push({
        file: 'Project Structure',
        message: 'Missing main.tsx or index.tsx entry point',
        severity: 'error',
      });
    }

    // 2. Check for duplicate file paths
    const pathCounts = new Map<string, number>();
    files.forEach(file => {
      pathCounts.set(file.path, (pathCounts.get(file.path) || 0) + 1);
    });

    pathCounts.forEach((count, path) => {
      if (count > 1) {
        errors.push({
          file: path,
          message: `Duplicate file path found (${count} times)`,
          severity: 'error',
        });
      }
    });

    // 3. Validate import paths
    files.forEach(file => {
      const importErrors = this.validateImports(file, files);
      errors.push(...importErrors);
    });

    return errors;
  }

  /**
   * Validate import statements
   */
  private static validateImports(file: GeneratedFile, allFiles: GeneratedFile[]): ValidationError[] {
    const errors: ValidationError[] = [];
    const content = file.content;

    // Extract import statements
    const importRegex = /import\s+.*?\s+from\s+['"](.+?)['"]/g;
    let match;

    while ((match = importRegex.exec(content)) !== null) {
      const importPath = match[1];

      // Skip external packages (not starting with . or /)
      if (!importPath.startsWith('.') && !importPath.startsWith('/')) {
        continue;
      }

      // Resolve relative path
      const resolvedPath = this.resolveImportPath(file.path, importPath);

      // Check if imported file exists
      const importedFileExists = allFiles.some(f => {
        const filePath = f.path.replace(/\.(tsx?|jsx?)$/, '');
        const normalizedResolved = resolvedPath.replace(/\.(tsx?|jsx?)$/, '');
        return filePath === normalizedResolved || filePath.endsWith(normalizedResolved);
      });

      if (!importedFileExists) {
        errors.push({
          file: file.path,
          message: `Import not found: "${importPath}" (resolved to: ${resolvedPath})`,
          severity: 'error',
          code: importPath,
        });
      }
    }

    return errors;
  }

  /**
   * Resolve relative import path
   */
  private static resolveImportPath(currentFile: string, importPath: string): string {
    const currentDir = currentFile.split('/').slice(0, -1).join('/');
    
    // Handle relative paths
    if (importPath.startsWith('./')) {
      return `${currentDir}/${importPath.slice(2)}`;
    } else if (importPath.startsWith('../')) {
      const parts = currentDir.split('/');
      const importParts = importPath.split('/');
      
      let upLevels = 0;
      for (const part of importParts) {
        if (part === '..') {
          upLevels++;
        } else {
          break;
        }
      }
      
      const newPath = parts.slice(0, -upLevels).join('/');
      const remainingImport = importParts.slice(upLevels).join('/');
      
      return `${newPath}/${remainingImport}`;
    }
    
    return importPath;
  }

  /**
   * Quick validation check (for performance)
   */
  static quickValidate(file: GeneratedFile): boolean {
    if (!file.content || file.content.trim().length === 0) {
      return false;
    }

    // Basic bracket matching
    const openBrackets = (file.content.match(/\{/g) || []).length;
    const closeBrackets = (file.content.match(/\}/g) || []).length;
    
    return openBrackets === closeBrackets;
  }
}

export default CodeValidator;