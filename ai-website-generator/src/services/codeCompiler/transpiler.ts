// src/services/codeCompiler/transpiler.ts

import { GeneratedFile } from '../../types/ai.types';

export interface TranspileOptions {
  jsx?: boolean;
  typescript?: boolean;
  removeComments?: boolean;
  addSourceMaps?: boolean;
}

export interface TranspiledFile extends GeneratedFile {
  originalContent?: string;
  transpiled: boolean;
}

export class CodeTranspiler {
  /**
   * Transpile all files
   */
  static transpileFiles(
    files: GeneratedFile[],
    options: TranspileOptions = {}
  ): TranspiledFile[] {
    return files.map(file => this.transpileFile(file, options));
  }

  /**
   * Transpile a single file
   */
  static transpileFile(
    file: GeneratedFile,
    options: TranspileOptions = {}
  ): TranspiledFile {
    let content = file.content;
    const originalContent = content;
    let transpiled = false;

    // TypeScript to JavaScript conversion (basic)
    if (options.typescript && this.isTypeScriptFile(file)) {
      content = this.removeTypeAnnotations(content);
      transpiled = true;
    }

    // Remove comments if requested
    if (options.removeComments) {
      content = this.removeComments(content);
      transpiled = true;
    }

    // Process JSX if needed
    if (options.jsx && this.hasJSX(content)) {
      // JSX transformation is handled by the browser/bundler
      // We just mark it for proper handling
      transpiled = true;
    }

    return {
      ...file,
      content,
      originalContent,
      transpiled,
    };
  }

  /**
   * Remove TypeScript type annotations
   */
  private static removeTypeAnnotations(code: string): string {
    let result = code;

    // Remove type annotations from variables: let x: number = 5
    result = result.replace(/:\s*[\w<>[\]|&,\s]+(?=\s*[=;,)])/g, '');

    // Remove interface declarations
    result = result.replace(/interface\s+\w+\s*\{[^}]*\}/g, '');

    // Remove type declarations
    result = result.replace(/type\s+\w+\s*=\s*[^;]+;/g, '');

    // Remove generic type parameters: function<T>
    result = result.replace(/<[\w,\s]+>(?=\()/g, '');

    // Remove as type assertions
    result = result.replace(/as\s+[\w<>[\]|&\s]+/g, '');

    // Remove return type annotations: ): ReturnType {
    result = result.replace(/\):\s*[\w<>[\]|&\s]+(?=\s*\{)/g, ')');

    // Clean up extra whitespace
    result = result.replace(/\s{2,}/g, ' ');

    return result;
  }

  /**
   * Remove comments from code
   */
  private static removeComments(code: string): string {
    // Remove single-line comments
    let result = code.replace(/\/\/.*$/gm, '');

    // Remove multi-line comments
    result = result.replace(/\/\*[\s\S]*?\*\//g, '');

    // Clean up empty lines
    result = result.replace(/^\s*\n/gm, '');

    return result;
  }

  /**
   * Check if file is TypeScript
   */
  private static isTypeScriptFile(file: GeneratedFile): boolean {
    return file.path.endsWith('.ts') || file.path.endsWith('.tsx');
  }

  /**
   * Check if code contains JSX
   */
  private static hasJSX(code: string): boolean {
    // Simple JSX detection
    return code.includes('<') && code.includes('/>') || code.includes('</');
  }

  /**
   * Convert imports to relative paths
   */
  static normalizeImports(file: GeneratedFile, allFiles: GeneratedFile[]): string {
    let content = file.content;

    // Find all import statements
    const importRegex = /import\s+(.*?)\s+from\s+['"](.+?)['"]/g;
    let match;

    while ((match = importRegex.exec(file.content)) !== null) {
      const importedItems = match[1];
      const importPath = match[2];

      // Skip external packages
      if (!importPath.startsWith('.') && !importPath.startsWith('/')) {
        continue;
      }

      // Resolve and normalize the path
      const normalizedPath = this.resolveImportPath(file.path, importPath);
      
      // Replace in content
      content = content.replace(
        `from '${importPath}'`,
        `from '${normalizedPath}'`
      );
      content = content.replace(
        `from "${importPath}"`,
        `from "${normalizedPath}"`
      );
    }

    return content;
  }

  /**
   * Resolve import path relative to current file
   */
  private static resolveImportPath(currentFile: string, importPath: string): string {
    // Get directory of current file
    const currentDir = currentFile.split('/').slice(0, -1);

    // Split import path
    const importParts = importPath.split('/');

    // Resolve relative path
    const resolved = [...currentDir];
    
    for (const part of importParts) {
      if (part === '..') {
        resolved.pop();
      } else if (part !== '.') {
        resolved.push(part);
      }
    }

    return resolved.join('/');
  }

  /**
   * Bundle files into a single executable module
   */
  static bundleFiles(files: GeneratedFile[]): string {
    const modules: string[] = [];

    files.forEach(file => {
      const modulePath = file.path;
      const moduleContent = file.content;

      // Wrap each file in a module
      const wrappedModule = `
// Module: ${modulePath}
(function() {
  ${moduleContent}
})();
`;

      modules.push(wrappedModule);
    });

    return modules.join('\n\n');
  }

  /**
   * Extract component names from files
   */
  static extractComponentNames(files: GeneratedFile[]): Map<string, string> {
    const components = new Map<string, string>();

    files.forEach(file => {
      // Match function component declarations
      const functionMatch = file.content.match(/export\s+(?:default\s+)?function\s+(\w+)/);
      if (functionMatch) {
        components.set(file.path, functionMatch[1]);
      }

      // Match arrow function components
      const arrowMatch = file.content.match(/export\s+(?:default\s+)?const\s+(\w+)\s*=/);
      if (arrowMatch) {
        components.set(file.path, arrowMatch[1]);
      }

      // Match class components
      const classMatch = file.content.match(/export\s+(?:default\s+)?class\s+(\w+)/);
      if (classMatch) {
        components.set(file.path, classMatch[1]);
      }
    });

    return components;
  }

  /**
   * Add import statements for missing dependencies
   */
  static addMissingImports(file: GeneratedFile): string {
    let content = file.content;

    // Check for React usage without import
    if ((content.includes('useState') || content.includes('useEffect')) && 
        !content.includes("import React") && 
        !content.includes("import { useState")) {
      content = `import React, { useState, useEffect } from 'react';\n${content}`;
    }

    // Check for React Router usage
    if ((content.includes('useNavigate') || content.includes('useParams')) &&
        !content.includes('react-router-dom')) {
      const routerImports = [];
      if (content.includes('useNavigate')) routerImports.push('useNavigate');
      if (content.includes('useParams')) routerImports.push('useParams');
      if (content.includes('Link')) routerImports.push('Link');
      
      content = `import { ${routerImports.join(', ')} } from 'react-router-dom';\n${content}`;
    }

    return content;
  }

  /**
   * Format code for better readability
   */
  static formatCode(code: string): string {
    // Basic formatting (in production, use prettier)
    let formatted = code;

    // Normalize line endings
    formatted = formatted.replace(/\r\n/g, '\n');

    // Remove trailing whitespace
    formatted = formatted.replace(/[ \t]+$/gm, '');

    // Ensure single empty line between blocks
    formatted = formatted.replace(/\n{3,}/g, '\n\n');

    // Trim start and end
    formatted = formatted.trim();

    return formatted;
  }

  /**
   * Minify code (basic minification)
   */
  static minifyCode(code: string): string {
    let minified = code;

    // Remove comments
    minified = this.removeComments(minified);

    // Remove unnecessary whitespace
    minified = minified.replace(/\s+/g, ' ');

    // Remove spaces around operators (be careful)
    minified = minified.replace(/\s*([=+\-*/<>!&|])\s*/g, '$1');

    return minified.trim();
  }
}

export default CodeTranspiler;