// src/services/codeCompiler/compiler.ts

import { GeneratedFile } from '../../types/ai.types';
import { CodeValidator, ValidationResult } from './validator';
import { CodeTranspiler, TranspileOptions, TranspiledFile } from './transpiler';

export interface CompilationOptions {
  validate?: boolean;
  transpile?: boolean;
  transpileOptions?: TranspileOptions;
  strict?: boolean;
}

export interface CompilationResult {
  success: boolean;
  files: TranspiledFile[];
  validation?: ValidationResult;
  errors: string[];
  warnings: string[];
  metadata: {
    totalFiles: number;
    validFiles: number;
    componentsFound: string[];
    dependencies: string[];
  };
}

export class CodeCompiler {
  /**
   * Compile generated files
   */
  static compile(
    files: GeneratedFile[],
    options: CompilationOptions = {}
  ): CompilationResult {
    const {
      validate = true,
      transpile = true,
      transpileOptions = {},
      strict = false,
    } = options;

    const errors: string[] = [];
    const warnings: string[] = [];
    let validation: ValidationResult | undefined;

    // Step 1: Validate files
    if (validate) {
      validation = CodeValidator.validateFiles(files);
      
      if (!validation.valid) {
        errors.push(...validation.errors.map(e => `${e.file}: ${e.message}`));
      }
      
      warnings.push(...validation.warnings.map(w => `${w.file}: ${w.message}`));

      // In strict mode, stop on validation errors
      if (strict && !validation.valid) {
        return {
          success: false,
          files: [],
          validation,
          errors,
          warnings,
          metadata: {
            totalFiles: files.length,
            validFiles: 0,
            componentsFound: [],
            dependencies: [],
          },
        };
      }
    }

    // Step 2: Transpile files
    let processedFiles: TranspiledFile[] = files.map(f => ({
      ...f,
      transpiled: false,
    }));

    if (transpile) {
      try {
        processedFiles = CodeTranspiler.transpileFiles(files, transpileOptions);
      } catch (error) {
        errors.push(`Transpilation error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    // Step 3: Extract metadata
    const componentsFound = Array.from(
      CodeTranspiler.extractComponentNames(files).values()
    );

    const dependencies = this.extractDependencies(files);

    // Step 4: Normalize imports
    processedFiles = processedFiles.map(file => ({
      ...file,
      content: CodeTranspiler.normalizeImports(file, files),
    }));

    // Step 5: Add missing imports
    processedFiles = processedFiles.map(file => ({
      ...file,
      content: CodeTranspiler.addMissingImports(file),
    }));

    // Step 6: Format code
    processedFiles = processedFiles.map(file => ({
      ...file,
      content: CodeTranspiler.formatCode(file.content),
    }));

    return {
      success: errors.length === 0,
      files: processedFiles,
      validation,
      errors,
      warnings,
      metadata: {
        totalFiles: files.length,
        validFiles: validation 
          ? files.length - validation.errors.length 
          : files.length,
        componentsFound,
        dependencies,
      },
    };
  }

  /**
   * Quick compile (skip validation for performance)
   */
  static quickCompile(files: GeneratedFile[]): CompilationResult {
    return this.compile(files, {
      validate: false,
      transpile: true,
      strict: false,
    });
  }

  /**
   * Strict compile (fail on any error)
   */
  static strictCompile(files: GeneratedFile[]): CompilationResult {
    return this.compile(files, {
      validate: true,
      transpile: true,
      strict: true,
    });
  }

  /**
   * Extract dependencies from import statements
   */
  private static extractDependencies(files: GeneratedFile[]): string[] {
    const dependencies = new Set<string>();

    files.forEach(file => {
      const importRegex = /import\s+.*?\s+from\s+['"]([^'"]+)['"]/g;
      let match;

      while ((match = importRegex.exec(file.content)) !== null) {
        const importPath = match[1];

        // Skip relative imports
        if (importPath.startsWith('.') || importPath.startsWith('/')) {
          continue;
        }

        // Extract package name (handle scoped packages)
        const packageName = importPath.startsWith('@')
          ? importPath.split('/').slice(0, 2).join('/')
          : importPath.split('/')[0];

        dependencies.add(packageName);
      }
    });

    return Array.from(dependencies).sort();
  }

  /**
   * Generate import map for module resolution
   */
  static generateImportMap(files: GeneratedFile[]): Record<string, string> {
    const importMap: Record<string, string> = {};

    files.forEach(file => {
      // Create a mapping of file paths to module names
      const moduleName = file.path
        .replace(/^src\//, '')
        .replace(/\.(tsx?|jsx?)$/, '');

      importMap[moduleName] = file.path;
    });

    return importMap;
  }

  /**
   * Build executable code bundle
   */
  static buildBundle(files: GeneratedFile[]): string {
    // Compile files first
    const compiled = this.compile(files);

    if (!compiled.success) {
      throw new Error(`Compilation failed:\n${compiled.errors.join('\n')}`);
    }

    // Create bundle
    const bundle = CodeTranspiler.bundleFiles(compiled.files);

    return bundle;
  }

  /**
   * Generate package.json content
   */
  static generatePackageJson(
    files: GeneratedFile[],
    projectName: string = 'my-website'
  ): string {
    const dependencies = this.extractDependencies(files);

    const packageJson = {
      name: projectName.toLowerCase().replace(/\s+/g, '-'),
      version: '0.1.0',
      private: true,
      type: 'module',
      scripts: {
        dev: 'vite',
        build: 'vite build',
        preview: 'vite preview',
      },
      dependencies: {
        react: '^18.2.0',
        'react-dom': '^18.2.0',
        ...dependencies.reduce((acc, dep) => {
          // Add version for known packages
          const versions: Record<string, string> = {
            'react-router-dom': '^6.20.0',
            'lucide-react': '^0.263.1',
            '@radix-ui/react-dialog': '^1.0.5',
            '@radix-ui/react-dropdown-menu': '^2.0.6',
          };

          acc[dep] = versions[dep] || 'latest';
          return acc;
        }, {} as Record<string, string>),
      },
      devDependencies: {
        '@types/react': '^18.2.0',
        '@types/react-dom': '^18.2.0',
        '@vitejs/plugin-react': '^4.2.0',
        typescript: '^5.3.0',
        vite: '^5.0.0',
        tailwindcss: '^3.4.0',
        autoprefixer: '^10.4.16',
        postcss: '^8.4.32',
      },
    };

    return JSON.stringify(packageJson, null, 2);
  }

  /**
   * Generate tsconfig.json
   */
  static generateTsConfig(): string {
    const tsconfig = {
      compilerOptions: {
        target: 'ES2020',
        useDefineForClassFields: true,
        lib: ['ES2020', 'DOM', 'DOM.Iterable'],
        module: 'ESNext',
        skipLibCheck: true,
        moduleResolution: 'bundler',
        allowImportingTsExtensions: true,
        resolveJsonModule: true,
        isolatedModules: true,
        noEmit: true,
        jsx: 'react-jsx',
        strict: true,
        noUnusedLocals: true,
        noUnusedParameters: true,
        noFallthroughCasesInSwitch: true,
      },
      include: ['src'],
      references: [{ path: './tsconfig.node.json' }],
    };

    return JSON.stringify(tsconfig, null, 2);
  }

  /**
   * Generate vite.config.ts
   */
  static generateViteConfig(): string {
    return `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: true,
  },
})`;
  }

  /**
   * Generate tailwind.config.js
   */
  static generateTailwindConfig(): string {
    return `/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}`;
  }

  /**
   * Get compilation statistics
   */
  static getStats(result: CompilationResult): string {
    const stats = [
      `Compilation ${result.success ? 'Successful' : 'Failed'}`,
      `─────────────────────────────────────`,
      `Total Files: ${result.metadata.totalFiles}`,
      `Valid Files: ${result.metadata.validFiles}`,
      `Components: ${result.metadata.componentsFound.length}`,
      `Dependencies: ${result.metadata.dependencies.length}`,
      `Errors: ${result.errors.length}`,
      `Warnings: ${result.warnings.length}`,
    ];

    if (result.errors.length > 0) {
      stats.push('');
      stats.push('Errors:');
      result.errors.forEach(err => stats.push(`  ✗ ${err}`));
    }

    if (result.warnings.length > 0) {
      stats.push('');
      stats.push('Warnings:');
      result.warnings.forEach(warn => stats.push(`  ⚠ ${warn}`));
    }

    return stats.join('\n');
  }
}

export default CodeCompiler;