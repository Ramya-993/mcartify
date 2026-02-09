// src/services/pipeline/utils/dependencyResolver.ts
// Smart dependency resolution for theme generation - UPDATED WITH 4 NEW METHODS

import { GeneratedFile } from '../../../types/ai.types';
import { TypeExtractor } from './typeExtractor-enhanced';

export interface DependencyNode {
  file: GeneratedFile;
  imports: string[];
  dependencies: DependencyNode[];
  depth: number;
  category: 'view' | 'component' | 'type' | 'ui' | 'style' | 'util' | 'other';
}

export interface DependencyBundle {
  viewFiles: GeneratedFile[];
  dependencies: Map<string, GeneratedFile>;
  extractionStrategy: Map<string, 'full' | 'types' | 'css-vars'>;
  totalSize: number;
  compressedSize: number;
}

// NEW: Complete bundle with Views + exact dependencies
export interface CompleteBundle {
  generatedFiles: GeneratedFile[];  // 7 AI-generated files
  dependencyFiles: GeneratedFile[]; // Exact copies from project
  totalFiles: number;
  summary: string;
}

export class DependencyResolver {
  private typeExtractor: TypeExtractor;
  private projectRoot: string = 'src'; // Default project root

  // Common dependencies that are always needed
  private readonly ALWAYS_NEEDED = [
    'src/lib/utils.ts',
    'src/lib/cn.ts',
  ];

  constructor(projectRoot?: string) {
    this.typeExtractor = new TypeExtractor();
    if (projectRoot) {
      this.projectRoot = projectRoot;
    }
  }

  /**
   * NEW METHOD 1: Get exact file content from project templates
   * Reads the actual file from the project without any AI modification
   */
  async getProjectFile(relativePath: string): Promise<GeneratedFile | null> {
    try {
      // Try to read from uploaded files or templates
      const response = await fetch(`/templates/${relativePath}`);
      
      if (!response.ok) {
        console.warn(`Could not find project file: ${relativePath}`);
        return null;
      }

      const content = await response.text();
      
      // Determine language from extension
      const extension = relativePath.split('.').pop() || 'tsx';
      const languageMap: Record<string, string> = {
        'ts': 'typescript',
        'tsx': 'tsx',
        'js': 'javascript',
        'jsx': 'jsx',
        'css': 'css',
        'scss': 'scss',
        'json': 'json',
      };

      return {
        path: relativePath,
        content,
        language: languageMap[extension] || 'typescript',
        purpose: 'dependency',
      };
    } catch (error) {
      console.error(`Error reading project file ${relativePath}:`, error);
      return null;
    }
  }

  /**
   * NEW METHOD 2: Scan View components for all imports
   * Extracts all import statements from generated View files
   */
  scanViewImports(viewFiles: GeneratedFile[]): string[] {
    const allImports = new Set<string>();

    for (const file of viewFiles) {
      const imports = this.extractImportPaths(file.content);
      imports.forEach(imp => allImports.add(imp));
    }

    return Array.from(allImports);
  }

  /**
   * Extract import paths from file content
   */
  private extractImportPaths(content: string): string[] {
    const imports: string[] = [];
    
    // Match various import patterns
    const patterns = [
      // import { X } from "path"
      /import\s+{[^}]+}\s+from\s+['"]([^'"]+)['"]/g,
      // import X from "path"
      /import\s+\w+\s+from\s+['"]([^'"]+)['"]/g,
      // import * as X from "path"
      /import\s+\*\s+as\s+\w+\s+from\s+['"]([^'"]+)['"]/g,
      // import "path"
      /import\s+['"]([^'"]+)['"]/g,
    ];

    for (const pattern of patterns) {
      let match;
      while ((match = pattern.exec(content)) !== null) {
        const importPath = match[1];
        
        // Skip external packages (not starting with . or @/)
        if (!importPath.startsWith('.') && !importPath.startsWith('@/')) {
          continue;
        }
        
        imports.push(importPath);
      }
    }

    return imports;
  }

  /**
   * NEW METHOD 3: Copy dependency files exactly (no modification)
   * Takes import paths and returns exact file copies from project
   */
  async copyDependencyFiles(importPaths: string[]): Promise<GeneratedFile[]> {
    const dependencyFiles: GeneratedFile[] = [];
    const processed = new Set<string>();

    // Add always-needed dependencies
    for (const alwaysNeeded of this.ALWAYS_NEEDED) {
      importPaths.push(alwaysNeeded);
    }

    for (const importPath of importPaths) {
      // Convert import path to file path
      const filePaths = this.resolveImportToFilePath(importPath);

      for (const filePath of filePaths) {
        if (processed.has(filePath)) continue;
        processed.add(filePath);

        const file = await this.getProjectFile(filePath);
        
        if (file) {
          dependencyFiles.push(file);
          
          // Recursively get dependencies of this file
          const nestedImports = this.extractImportPaths(file.content);
          const nestedFiles = await this.copyDependencyFiles(nestedImports);
          
          for (const nested of nestedFiles) {
            if (!processed.has(nested.path)) {
              processed.add(nested.path);
              dependencyFiles.push(nested);
            }
          }
        }
      }
    }

    return dependencyFiles;
  }

  /**
   * Resolve import path to actual file path(s)
   */
  private resolveImportToFilePath(importPath: string): string[] {
    const paths: string[] = [];

    // Handle @/ alias
    if (importPath.startsWith('@/')) {
      const withoutAlias = importPath.replace('@/', 'src/');
      paths.push(...this.tryExtensions(withoutAlias));
      return paths;
    }

    // Handle relative imports (relative to src/)
    if (importPath.startsWith('./') || importPath.startsWith('../')) {
      // For now, assume relative to src/
      const resolved = importPath.replace('./', 'src/').replace('../', 'src/');
      paths.push(...this.tryExtensions(resolved));
      return paths;
    }

    // If no prefix, assume it's in src/
    paths.push(...this.tryExtensions(`src/${importPath}`));
    return paths;
  }

  /**
   * Try different file extensions
   */
  private tryExtensions(basePath: string): string[] {
    // If already has extension, return as-is
    if (/\.(ts|tsx|js|jsx|css|scss)$/.test(basePath)) {
      return [basePath];
    }

    // Try different extensions
    return [
      `${basePath}.tsx`,
      `${basePath}.ts`,
      `${basePath}.jsx`,
      `${basePath}.js`,
      `${basePath}/index.tsx`,
      `${basePath}/index.ts`,
    ];
  }

  /**
   * NEW METHOD 4: Build complete bundle (Views + Dependencies)
   * Main method that orchestrates everything
   */
  async buildCompleteBundle(
    viewFiles: GeneratedFile[],
    themeFile: GeneratedFile
  ): Promise<CompleteBundle> {
    console.log('🔧 Building complete bundle...');
    
    // 1. Combine generated files
    const generatedFiles = [...viewFiles, themeFile];
    console.log(`   ✅ Generated files: ${generatedFiles.length}`);

    // 2. Scan for imports
    const imports = this.scanViewImports(generatedFiles);
    console.log(`   ✅ Found ${imports.length} imports`);

    // 3. Copy dependency files (exact copies, no AI)
    const dependencyFiles = await this.copyDependencyFiles(imports);
    console.log(`   ✅ Collected ${dependencyFiles.length} dependency files`);

    // 4. Remove duplicates
    const uniqueDependencies = this.removeDuplicates(dependencyFiles);
    console.log(`   ✅ Unique dependencies: ${uniqueDependencies.length}`);

    // 5. Build summary
    const summary = this.buildBundleSummary(generatedFiles, uniqueDependencies);

    return {
      generatedFiles,
      dependencyFiles: uniqueDependencies,
      totalFiles: generatedFiles.length + uniqueDependencies.length,
      summary,
    };
  }

  /**
   * Remove duplicate files
   */
  private removeDuplicates(files: GeneratedFile[]): GeneratedFile[] {
    const seen = new Map<string, GeneratedFile>();
    
    for (const file of files) {
      if (!seen.has(file.path)) {
        seen.set(file.path, file);
      }
    }

    return Array.from(seen.values());
  }

  /**
   * Build summary of the bundle
   */
  private buildBundleSummary(
    generated: GeneratedFile[],
    dependencies: GeneratedFile[]
  ): string {
    const byCategory = this.categorizeDependencies(dependencies);

    let summary = '═══════════════════════════════════════\n';
    summary += '       COMPLETE BUNDLE SUMMARY\n';
    summary += '═══════════════════════════════════════\n\n';

    summary += '📦 GENERATED FILES (AI):\n';
    generated.forEach(f => {
      summary += `   ✅ ${f.path}\n`;
    });

    summary += '\n📚 DEPENDENCY FILES (Exact Copies):\n';
    
    if (byCategory.ui.length > 0) {
      summary += '\n   🎨 UI Components:\n';
      byCategory.ui.forEach(f => summary += `      📦 ${f.path}\n`);
    }

    if (byCategory.component.length > 0) {
      summary += '\n   🧩 Components:\n';
      byCategory.component.forEach(f => summary += `      📦 ${f.path}\n`);
    }

    if (byCategory.type.length > 0) {
      summary += '\n   📋 Types:\n';
      byCategory.type.forEach(f => summary += `      📦 ${f.path}\n`);
    }

    if (byCategory.util.length > 0) {
      summary += '\n   🔧 Utils:\n';
      byCategory.util.forEach(f => summary += `      📦 ${f.path}\n`);
    }

    if (byCategory.style.length > 0) {
      summary += '\n   🎨 Styles:\n';
      byCategory.style.forEach(f => summary += `      📦 ${f.path}\n`);
    }

    summary += '\n═══════════════════════════════════════\n';
    summary += `TOTAL: ${generated.length} generated + ${dependencies.length} dependencies = ${generated.length + dependencies.length} files\n`;
    summary += '═══════════════════════════════════════\n';

    return summary;
  }

  /**
   * Categorize dependencies by type
   */
  private categorizeDependencies(files: GeneratedFile[]): Record<string, GeneratedFile[]> {
    const categories: Record<string, GeneratedFile[]> = {
      ui: [],
      component: [],
      type: [],
      util: [],
      style: [],
      other: [],
    };

    for (const file of files) {
      if (file.path.includes('/components/ui/')) {
        categories.ui.push(file);
      } else if (file.path.includes('/components/')) {
        categories.component.push(file);
      } else if (file.path.includes('/types/')) {
        categories.type.push(file);
      } else if (file.path.includes('/lib/') || file.path.includes('/utils/')) {
        categories.util.push(file);
      } else if (file.path.endsWith('.css') || file.path.endsWith('.scss')) {
        categories.style.push(file);
      } else {
        categories.other.push(file);
      }
    }

    return categories;
  }

  // ========== EXISTING METHODS (UNCHANGED) ==========

  /**
   * Build dependency graph starting from View files
   */
  buildDependencyGraph(viewFiles: GeneratedFile[], allFiles: GeneratedFile[]): DependencyNode[] {
    const graph: DependencyNode[] = [];
    const processed = new Set<string>();

    for (const viewFile of viewFiles) {
      const node = this.buildNode(viewFile, allFiles, processed, 0);
      if (node) {
        graph.push(node);
      }
    }

    return graph;
  }

  /**
   * Build a single dependency node recursively
   */
  private buildNode(
    file: GeneratedFile,
    allFiles: GeneratedFile[],
    processed: Set<string>,
    depth: number
  ): DependencyNode | null {
    if (processed.has(file.path)) {
      return null;
    }

    processed.add(file.path);

    const imports = this.typeExtractor.extractImports(file.content);
    const dependencies: DependencyNode[] = [];

    // Resolve imports
    for (const importPath of imports) {
      const resolvedFile = this.resolveImport(importPath, file.path, allFiles);
      if (resolvedFile && !processed.has(resolvedFile.path)) {
        const depNode = this.buildNode(resolvedFile, allFiles, processed, depth + 1);
        if (depNode) {
          dependencies.push(depNode);
        }
      }
    }

    return {
      file,
      imports,
      dependencies,
      depth,
      category: this.categorizeFile(file.path),
    };
  }

  /**
   * Resolve import path to actual file
   */
  private resolveImport(
    importPath: string,
    fromFile: string,
    allFiles: GeneratedFile[]
  ): GeneratedFile | null {
    // Handle relative imports
    if (importPath.startsWith('.')) {
      const fromDir = fromFile.substring(0, fromFile.lastIndexOf('/'));
      const resolved = this.resolveRelativePath(fromDir, importPath);
      return this.findFile(resolved, allFiles);
    }

    // Handle absolute imports (@/)
    if (importPath.startsWith('@/')) {
      const resolved = importPath.replace('@/', 'src/');
      return this.findFile(resolved, allFiles);
    }

    // Skip external packages
    return null;
  }

  /**
   * Resolve relative path
   */
  private resolveRelativePath(fromDir: string, importPath: string): string {
    const parts = fromDir.split('/');
    const importParts = importPath.split('/');

    for (const part of importParts) {
      if (part === '..') {
        parts.pop();
      } else if (part !== '.') {
        parts.push(part);
      }
    }

    return parts.join('/');
  }

  /**
   * Find file by path (with extension handling)
   */
  private findFile(path: string, allFiles: GeneratedFile[]): GeneratedFile | null {
    // Try exact match
    let file = allFiles.find(f => f.path === path);
    if (file) return file;

    // Try with extensions
    const extensions = ['.ts', '.tsx', '.js', '.jsx', '.css', '.scss'];
    for (const ext of extensions) {
      file = allFiles.find(f => f.path === path + ext);
      if (file) return file;
    }

    // Try index files
    for (const ext of extensions) {
      file = allFiles.find(f => f.path === `${path}/index${ext}`);
      if (file) return file;
    }

    return null;
  }

  /**
   * Categorize file by path
   */
  private categorizeFile(path: string): DependencyNode['category'] {
    if (path.includes('View.tsx')) return 'view';
    if (path.includes('/components/ui/')) return 'ui';
    if (path.includes('/components/')) return 'component';
    if (path.includes('/types/')) return 'type';
    if (path.endsWith('.css') || path.endsWith('.scss')) return 'style';
    if (path.includes('/lib/') || path.includes('/utils/')) return 'util';
    return 'other';
  }

  /**
   * Build dependency bundle with smart extraction
   */
  buildDependencyBundle(
    viewFiles: GeneratedFile[],
    allFiles: GeneratedFile[]
  ): DependencyBundle {
    const graph = this.buildDependencyGraph(viewFiles, allFiles);
    const dependencies = new Map<string, GeneratedFile>();
    const extractionStrategy = new Map<string, 'full' | 'types' | 'css-vars'>();

    // Collect all dependencies
    this.collectDependencies(graph, dependencies, extractionStrategy);

    // Calculate sizes
    const totalSize = Array.from(dependencies.values()).reduce(
      (sum, file) => sum + file.content.length,
      0
    );

    let compressedSize = 0;
    for (const [path, file] of dependencies) {
      const strategy = extractionStrategy.get(path) || 'full';
      
      if (strategy === 'full') {
        compressedSize += file.content.length;
      } else if (strategy === 'types') {
        const extraction = this.typeExtractor.extractFromFile(file);
        compressedSize += extraction.compressedSize;
      } else if (strategy === 'css-vars') {
        const extraction = this.typeExtractor.extractFromFile(file);
        compressedSize += extraction.compressedSize;
      }
    }

    return {
      viewFiles,
      dependencies,
      extractionStrategy,
      totalSize,
      compressedSize,
    };
  }

  /**
   * Recursively collect dependencies and determine extraction strategy
   */
  private collectDependencies(
    nodes: DependencyNode[],
    dependencies: Map<string, GeneratedFile>,
    extractionStrategy: Map<string, 'full' | 'types' | 'css-vars'>
  ): void {
    for (const node of nodes) {
      if (!dependencies.has(node.file.path)) {
        dependencies.set(node.file.path, node.file);
        
        // Determine extraction strategy
        const strategy = this.determineExtractionStrategy(node);
        extractionStrategy.set(node.file.path, strategy);
      }

      // Recurse
      if (node.dependencies.length > 0) {
        this.collectDependencies(node.dependencies, dependencies, extractionStrategy);
      }
    }
  }

  /**
   * Determine extraction strategy for a file
   */
  private determineExtractionStrategy(node: DependencyNode): 'full' | 'types' | 'css-vars' {
    // View files: always full
    if (node.category === 'view') {
      return 'full';
    }

    // CSS files: extract variables
    if (node.category === 'style') {
      return 'css-vars';
    }

    // Type files: full (already small)
    if (node.category === 'type') {
      return 'full';
    }

    // UI components: types only (shadcn components)
    if (node.category === 'ui') {
      return 'types';
    }

    // Base components: types only
    if (node.category === 'component') {
      return 'types';
    }

    // Utils: types only
    if (node.category === 'util') {
      return 'types';
    }

    // Default: types
    return 'types';
  }

  /**
   * Get flat list of dependencies for a View file
   */
  getDependenciesForView(
    viewFile: GeneratedFile,
    allFiles: GeneratedFile[],
    maxDepth: number = 3
  ): GeneratedFile[] {
    const graph = this.buildDependencyGraph([viewFile], allFiles);
    const dependencies: GeneratedFile[] = [];
    const visited = new Set<string>();

    const collectFlat = (nodes: DependencyNode[], currentDepth: number) => {
      if (currentDepth > maxDepth) return;

      for (const node of nodes) {
        if (!visited.has(node.file.path)) {
          visited.add(node.file.path);
          dependencies.push(node.file);
          collectFlat(node.dependencies, currentDepth + 1);
        }
      }
    };

    collectFlat(graph, 0);
    return dependencies;
  }

  /**
   * Get essential imports only (direct dependencies)
   */
  getDirectDependencies(file: GeneratedFile, allFiles: GeneratedFile[]): GeneratedFile[] {
    const imports = this.typeExtractor.extractImports(file.content);
    const dependencies: GeneratedFile[] = [];

    for (const importPath of imports) {
      const resolved = this.resolveImport(importPath, file.path, allFiles);
      if (resolved) {
        dependencies.push(resolved);
      }
    }

    return dependencies;
  }

  /**
   * Analyze dependency complexity
   */
  analyzeDependencyComplexity(viewFiles: GeneratedFile[], allFiles: GeneratedFile[]): {
    totalDependencies: number;
    byCategory: Record<string, number>;
    maxDepth: number;
    circularDependencies: string[][];
  } {
    const graph = this.buildDependencyGraph(viewFiles, allFiles);
    
    const byCategory: Record<string, number> = {
      view: 0,
      component: 0,
      type: 0,
      ui: 0,
      style: 0,
      util: 0,
      other: 0,
    };

    let maxDepth = 0;
    const allNodes: DependencyNode[] = [];

    const collectNodes = (nodes: DependencyNode[]) => {
      for (const node of nodes) {
        allNodes.push(node);
        byCategory[node.category]++;
        maxDepth = Math.max(maxDepth, node.depth);
        collectNodes(node.dependencies);
      }
    };

    collectNodes(graph);

    // Detect circular dependencies (simple check)
    const circularDependencies: string[][] = [];
    // TODO: Implement circular dependency detection

    return {
      totalDependencies: allNodes.length,
      byCategory,
      maxDepth,
      circularDependencies,
    };
  }

  /**
   * Get summary of dependencies
   */
  getDependencySummary(bundle: DependencyBundle): string {
    const compressionRatio = ((bundle.totalSize - bundle.compressedSize) / bundle.totalSize) * 100;

    let summary = '=== DEPENDENCY BUNDLE SUMMARY ===\n';
    summary += `View Files: ${bundle.viewFiles.length}\n`;
    summary += `Dependencies: ${bundle.dependencies.size}\n`;
    summary += `Original Size: ${(bundle.totalSize / 1024).toFixed(2)} KB\n`;
    summary += `Compressed Size: ${(bundle.compressedSize / 1024).toFixed(2)} KB\n`;
    summary += `Compression: ${compressionRatio.toFixed(1)}%\n\n`;

    summary += 'Extraction Strategy:\n';
    const strategyCount = {
      full: 0,
      types: 0,
      'css-vars': 0,
    };

    for (const strategy of bundle.extractionStrategy.values()) {
      strategyCount[strategy]++;
    }

    summary += `  Full: ${strategyCount.full} files\n`;
    summary += `  Types Only: ${strategyCount.types} files\n`;
    summary += `  CSS Vars: ${strategyCount['css-vars']} files\n`;

    return summary;
  }
}

export const dependencyResolver = new DependencyResolver();

export default DependencyResolver;