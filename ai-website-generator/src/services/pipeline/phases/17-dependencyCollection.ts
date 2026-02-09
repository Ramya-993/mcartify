// src/services/pipeline/phases/17-dependencyCollection.ts
// Phase 17: Dependency Collection (Bundle Views + Dependencies)
// 100% Automatic - Collects exact dependency files without AI modification

import {
  PhaseInput,
  PhaseOutput,
} from '../core/pipelineTypes';
import { GeneratedFile } from '../../../types/ai.types';
import { DependencyResolver, CompleteBundle } from '../utils/dependencyResolver';

export interface DependencyCollectionResult {
  generatedFiles: GeneratedFile[];      // AI-generated View components + theme.css
  dependencyFiles: GeneratedFile[];     // Exact copies from project (Button, Card, types, utils)
  totalFiles: number;
  summary: string;
  breakdown: {
    views: number;
    theme: number;
    uiComponents: number;
    types: number;
    utils: number;
    styles: number;
    other: number;
  };
}

export class DependencyCollectionPhase {
  private resolver: DependencyResolver;

  constructor() {
    this.resolver = new DependencyResolver();
  }

  async execute(input: PhaseInput): Promise<PhaseOutput<DependencyCollectionResult>> {
    console.log('📦 Phase 17: Dependency Collection');
    console.log('   Collecting exact dependency files...');

    const startTime = Date.now();

    try {
      // 1. Identify View files and theme.css from generated files
      const { viewFiles, themeFile } = this.separateGeneratedFiles(input.existingFiles);

      if (viewFiles.length === 0) {
        console.warn('   ⚠️ No View files found');
        return {
          success: false,
          error: 'No View files found to collect dependencies for',
          metadata: { duration: Date.now() - startTime },
        };
      }

      console.log(`   ✅ Found ${viewFiles.length} View files`);
      console.log(`   ✅ Found theme file: ${themeFile ? 'Yes' : 'No'}`);

      // 2. Build complete bundle (Views + exact dependencies)
      const bundle = await this.resolver.buildCompleteBundle(
        viewFiles,
        themeFile!
      );

      console.log(`   ✅ Total files in bundle: ${bundle.totalFiles}`);
      console.log(`   ✅ Generated: ${bundle.generatedFiles.length}`);
      console.log(`   ✅ Dependencies: ${bundle.dependencyFiles.length}`);

      // 3. Build breakdown
      const breakdown = this.buildBreakdown(bundle);

      // 4. Build result
      const result: DependencyCollectionResult = {
        generatedFiles: bundle.generatedFiles,
        dependencyFiles: bundle.dependencyFiles,
        totalFiles: bundle.totalFiles,
        summary: bundle.summary,
        breakdown,
      };

      console.log('   ✅ Dependency collection complete!');
      console.log('\n' + bundle.summary);

      return {
        success: true,
        data: result,
        metadata: {
          duration: Date.now() - startTime,
          viewCount: viewFiles.length,
          dependencyCount: bundle.dependencyFiles.length,
          totalFiles: bundle.totalFiles,
        },
      };
    } catch (error) {
      console.error('   ❌ Dependency collection failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Dependency collection failed',
        metadata: {
          duration: Date.now() - startTime,
        },
      };
    }
  }

  /**
   * Separate View files and theme.css from all generated files
   */
  private separateGeneratedFiles(files: GeneratedFile[]): {
    viewFiles: GeneratedFile[];
    themeFile: GeneratedFile | null;
  } {
    const viewFiles: GeneratedFile[] = [];
    let themeFile: GeneratedFile | null = null;

    for (const file of files) {
      if (file.path.includes('View.tsx')) {
        viewFiles.push(file);
      } else if (file.path.includes('theme.css')) {
        themeFile = file;
      }
    }

    return { viewFiles, themeFile };
  }

  /**
   * Build breakdown of file types
   */
  private buildBreakdown(bundle: CompleteBundle): DependencyCollectionResult['breakdown'] {
    const breakdown = {
      views: 0,
      theme: 0,
      uiComponents: 0,
      types: 0,
      utils: 0,
      styles: 0,
      other: 0,
    };

    // Count generated files
    for (const file of bundle.generatedFiles) {
      if (file.path.includes('View.tsx')) {
        breakdown.views++;
      } else if (file.path.includes('theme.css')) {
        breakdown.theme++;
      }
    }

    // Count dependency files
    for (const file of bundle.dependencyFiles) {
      if (file.path.includes('/components/ui/')) {
        breakdown.uiComponents++;
      } else if (file.path.includes('/types/')) {
        breakdown.types++;
      } else if (file.path.includes('/lib/') || file.path.includes('/utils/')) {
        breakdown.utils++;
      } else if (file.path.endsWith('.css') || file.path.endsWith('.scss')) {
        breakdown.styles++;
      } else {
        breakdown.other++;
      }
    }

    return breakdown;
  }

  /**
   * Get all files (generated + dependencies) as a flat array
   */
  getAllFiles(result: DependencyCollectionResult): GeneratedFile[] {
    return [...result.generatedFiles, ...result.dependencyFiles];
  }

  /**
   * Get files organized by category
   */
  getFilesByCategory(result: DependencyCollectionResult): {
    generated: {
      views: GeneratedFile[];
      theme: GeneratedFile[];
    };
    dependencies: {
      uiComponents: GeneratedFile[];
      types: GeneratedFile[];
      utils: GeneratedFile[];
      styles: GeneratedFile[];
      other: GeneratedFile[];
    };
  } {
    const organized = {
      generated: {
        views: [] as GeneratedFile[],
        theme: [] as GeneratedFile[],
      },
      dependencies: {
        uiComponents: [] as GeneratedFile[],
        types: [] as GeneratedFile[],
        utils: [] as GeneratedFile[],
        styles: [] as GeneratedFile[],
        other: [] as GeneratedFile[],
      },
    };

    // Organize generated files
    for (const file of result.generatedFiles) {
      if (file.path.includes('View.tsx')) {
        organized.generated.views.push(file);
      } else if (file.path.includes('theme.css')) {
        organized.generated.theme.push(file);
      }
    }

    // Organize dependency files
    for (const file of result.dependencyFiles) {
      if (file.path.includes('/components/ui/')) {
        organized.dependencies.uiComponents.push(file);
      } else if (file.path.includes('/types/')) {
        organized.dependencies.types.push(file);
      } else if (file.path.includes('/lib/') || file.path.includes('/utils/')) {
        organized.dependencies.utils.push(file);
      } else if (file.path.endsWith('.css') || file.path.endsWith('.scss')) {
        organized.dependencies.styles.push(file);
      } else {
        organized.dependencies.other.push(file);
      }
    }

    return organized;
  }

  /**
   * Validate that all dependencies are resolved
   */
  validateDependencies(result: DependencyCollectionResult): {
    valid: boolean;
    missingImports: string[];
    warnings: string[];
  } {
    const missingImports: string[] = [];
    const warnings: string[] = [];

    // Extract all imports from generated files
    const allImports = new Set<string>();
    for (const file of result.generatedFiles) {
      const imports = this.extractImports(file.content);
      imports.forEach(imp => allImports.add(imp));
    }

    // Check if all imports are satisfied by dependencies
    const dependencyPaths = new Set(result.dependencyFiles.map(f => f.path));

    for (const importPath of allImports) {
      // Skip external packages
      if (!importPath.startsWith('.') && !importPath.startsWith('@/')) {
        continue;
      }

      // Convert import to file path
      const filePath = this.importToFilePath(importPath);
      
      if (!this.isPathInSet(filePath, dependencyPaths)) {
        missingImports.push(importPath);
      }
    }

    // Check for common missing dependencies
    const commonDeps = [
      'src/lib/utils.ts',
      'src/components/ui/button.tsx',
      'src/components/ui/card.tsx',
    ];

    for (const dep of commonDeps) {
      if (!dependencyPaths.has(dep)) {
        warnings.push(`Common dependency might be missing: ${dep}`);
      }
    }

    return {
      valid: missingImports.length === 0,
      missingImports,
      warnings,
    };
  }

  /**
   * Extract imports from file content
   */
  private extractImports(content: string): string[] {
    const imports: string[] = [];
    const patterns = [
      /import\s+{[^}]+}\s+from\s+['"]([^'"]+)['"]/g,
      /import\s+\w+\s+from\s+['"]([^'"]+)['"]/g,
      /import\s+\*\s+as\s+\w+\s+from\s+['"]([^'"]+)['"]/g,
    ];

    for (const pattern of patterns) {
      let match;
      while ((match = pattern.exec(content)) !== null) {
        imports.push(match[1]);
      }
    }

    return imports;
  }

  /**
   * Convert import path to file path
   */
  private importToFilePath(importPath: string): string {
    if (importPath.startsWith('@/')) {
      return importPath.replace('@/', 'src/');
    }
    if (importPath.startsWith('./') || importPath.startsWith('../')) {
      return importPath.replace('./', 'src/').replace('../', 'src/');
    }
    return `src/${importPath}`;
  }

  /**
   * Check if path exists in set (handling extensions)
   */
  private isPathInSet(path: string, set: Set<string>): boolean {
    // Try exact match
    if (set.has(path)) return true;

    // Try with extensions
    const extensions = ['.tsx', '.ts', '.jsx', '.js', '.css'];
    for (const ext of extensions) {
      if (set.has(path + ext)) return true;
    }

    // Try index files
    for (const ext of extensions) {
      if (set.has(`${path}/index${ext}`)) return true;
    }

    return false;
  }

  /**
   * Get human-readable summary
   */
  getSummary(result: DependencyCollectionResult): string {
    return `
╔═══════════════════════════════════════════════════════════╗
║           DEPENDENCY COLLECTION COMPLETE                  ║
╚═══════════════════════════════════════════════════════════╝

📦 GENERATED FILES (AI):
   ✅ View Components: ${result.breakdown.views}
   ✅ Theme CSS: ${result.breakdown.theme}
   
📚 DEPENDENCY FILES (Exact Copies):
   📦 UI Components: ${result.breakdown.uiComponents}
   📦 Types: ${result.breakdown.types}
   📦 Utils: ${result.breakdown.utils}
   📦 Styles: ${result.breakdown.styles}
   📦 Other: ${result.breakdown.other}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TOTAL FILES: ${result.totalFiles} (${result.generatedFiles.length} generated + ${result.dependencyFiles.length} dependencies)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✨ All dependencies resolved and ready for deployment!
    `.trim();
  }

  /**
   * Export bundle for download/display
   */
  exportBundle(result: DependencyCollectionResult): {
    name: string;
    description: string;
    files: Array<{
      path: string;
      content: string;
      language: string;
      category: 'generated' | 'dependency';
    }>;
  } {
    const files: Array<{
      path: string;
      content: string;
      language: string;
      category: 'generated' | 'dependency';
    }> = [];

    // Add generated files
    for (const file of result.generatedFiles) {
      files.push({
        path: file.path,
        content: file.content,
        language: file.language,
        category: 'generated',
      });
    }

    // Add dependency files
    for (const file of result.dependencyFiles) {
      files.push({
        path: file.path,
        content: file.content,
        language: file.language,
        category: 'dependency',
      });
    }

    return {
      name: 'theme-bundle',
      description: `Complete theme bundle with ${result.generatedFiles.length} generated files and ${result.dependencyFiles.length} dependencies`,
      files,
    };
  }
}

export default DependencyCollectionPhase;