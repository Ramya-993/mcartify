// src/services/pipeline/utils/typeExtractor.ts
// ENHANCED: Now extracts types, constants, CSS variables, and exported values

import { GeneratedFile } from '../../../types/ai.types';

export interface ExtractedType {
  name: string;
  definition: string;
  file: string;
  category: 'interface' | 'type' | 'enum' | 'props' | 'constant' | 'export' | 'css-variable';
}

export interface CSSVariable {
  name: string;
  value: string;
  category: 'color' | 'spacing' | 'typography' | 'shadow' | 'border' | 'animation' | 'layout' | 'other';
}

export interface TypeExtractionResult {
  types: ExtractedType[];
  cssVariables?: CSSVariable[];
  compactContent: string;
  originalSize: number;
  compressedSize: number;
  compressionRatio: number;
}

export class TypeExtractor {
  /**
   * Extract all TypeScript type definitions + constants + exports from files
   */
  extractTypes(files: GeneratedFile[]): ExtractedType[] {
    const types: ExtractedType[] = [];

    for (const file of files) {
      if (this.isCSSFile(file.path)) {
        // CSS files: extract variables
        const cssVars = this.extractCSSVariablesAsTypes(file.content, file.path);
        types.push(...cssVars);
      } else if (this.isTypeScriptFile(file.path)) {
        // TypeScript files: extract types + constants + exports
        const interfaces = this.extractInterfaces(file.content, file.path);
        const typeAliases = this.extractTypeAliases(file.content, file.path);
        const enums = this.extractEnums(file.content, file.path);
        const propsTypes = this.extractPropsTypes(file.content, file.path);
        const constants = this.extractConstants(file.content, file.path);
        const exports = this.extractExportedValues(file.content, file.path);

        types.push(...interfaces, ...typeAliases, ...enums, ...propsTypes, ...constants, ...exports);
      }
    }

    return types;
  }

  /**
   * Extract types from a single file and create compact representation
   */
  extractFromFile(file: GeneratedFile): TypeExtractionResult {
    if (this.isCSSFile(file.path)) {
      return this.extractFromCSSFile(file);
    }

    const types = this.extractTypes([file]);
    const compactContent = this.createCompactTypeDefinition(types, file.path);
    
    const originalSize = file.content.length;
    const compressedSize = compactContent.length;
    const compressionRatio = originalSize > 0 
      ? ((originalSize - compressedSize) / originalSize) * 100 
      : 0;

    return {
      types,
      compactContent,
      originalSize,
      compressedSize,
      compressionRatio,
    };
  }

  /**
   * Extract from CSS file - special handling
   */
  private extractFromCSSFile(file: GeneratedFile): TypeExtractionResult {
    const cssVariables = this.extractCSSVariables(file.content);
    const compactContent = this.createCompactCSSVariables(cssVariables, file.path);
    
    const originalSize = file.content.length;
    const compressedSize = compactContent.length;
    const compressionRatio = originalSize > 0 
      ? ((originalSize - compressedSize) / originalSize) * 100 
      : 0;

    return {
      types: [],
      cssVariables,
      compactContent,
      originalSize,
      compressedSize,
      compressionRatio,
    };
  }

  /**
   * NEW: Extract CSS variables from CSS content
   */
  extractCSSVariables(content: string): CSSVariable[] {
    const variables: CSSVariable[] = [];
    
    // Match: --variable-name: value;
    const varRegex = /--([\w-]+)\s*:\s*([^;]+);/g;
    let match;

    while ((match = varRegex.exec(content)) !== null) {
      const name = match[1];
      const value = match[2].trim();
      
      variables.push({
        name,
        value,
        category: this.categorizeCSSVariable(name),
      });
    }

    return variables;
  }

  /**
   * Categorize CSS variable by name pattern
   */
  private categorizeCSSVariable(name: string): CSSVariable['category'] {
    const lower = name.toLowerCase();
    
    if (lower.includes('color') || lower.includes('bg') || lower.includes('foreground') || 
        lower.includes('primary') || lower.includes('secondary') || lower.includes('accent') ||
        lower.includes('destructive') || lower.includes('muted') || lower.includes('border')) {
      return 'color';
    }
    if (lower.includes('spacing') || lower.includes('padding') || lower.includes('margin') || 
        lower.includes('gap')) {
      return 'spacing';
    }
    if (lower.includes('font') || lower.includes('fs-') || lower.includes('fw-') || 
        lower.includes('lh-') || lower.includes('text')) {
      return 'typography';
    }
    if (lower.includes('shadow')) {
      return 'shadow';
    }
    if (lower.includes('radius') || lower.includes('border-width')) {
      return 'border';
    }
    if (lower.includes('animation') || lower.includes('transition') || lower.includes('duration')) {
      return 'animation';
    }
    if (lower.includes('height') || lower.includes('width') || lower.includes('z-')) {
      return 'layout';
    }
    
    return 'other';
  }

  /**
   * Create compact CSS variables representation
   */
  private createCompactCSSVariables(variables: CSSVariable[], filePath: string): string {
    if (variables.length === 0) {
      return `/* ${filePath} - No CSS variables found */\n`;
    }

    let content = `/* CSS Variables from: ${filePath} */\n\n`;
    
    // Group by category
    const grouped = new Map<string, CSSVariable[]>();
    variables.forEach(v => {
      if (!grouped.has(v.category)) {
        grouped.set(v.category, []);
      }
      grouped.get(v.category)!.push(v);
    });

    // Output grouped variables
    content += ':root {\n';
    for (const [category, vars] of grouped) {
      content += `  /* ${category.toUpperCase()} */\n`;
      vars.forEach(v => {
        content += `  --${v.name}: ${v.value};\n`;
      });
      content += '\n';
    }
    content += '}\n';

    return content;
  }

  /**
   * Convert CSS variables to ExtractedType format
   */
  private extractCSSVariablesAsTypes(content: string, filePath: string): ExtractedType[] {
    const cssVars = this.extractCSSVariables(content);
    return cssVars.map(v => ({
      name: v.name,
      definition: `--${v.name}: ${v.value};`,
      file: filePath,
      category: 'css-variable' as const,
    }));
  }

  /**
   * NEW: Extract exported constants
   */
  private extractConstants(content: string, filePath: string): ExtractedType[] {
    const constants: ExtractedType[] = [];
    
    // Match: export const NAME = { ... } or export const NAME = [ ... ] or simple values
    const objectRegex = /export\s+const\s+(\w+)\s*=\s*(\{[\s\S]*?\n\});/g;
    const arrayRegex = /export\s+const\s+(\w+)\s*=\s*(\[[\s\S]*?\]);/g;
    const simpleRegex = /export\s+const\s+(\w+)\s*=\s*([^;{[\n]+);/g;
    
    let match;

    // Extract objects
    while ((match = objectRegex.exec(content)) !== null) {
      constants.push({
        name: match[1],
        definition: match[0],
        file: filePath,
        category: 'constant',
      });
    }

    // Extract arrays
    while ((match = arrayRegex.exec(content)) !== null) {
      constants.push({
        name: match[1],
        definition: match[0],
        file: filePath,
        category: 'constant',
      });
    }

    // Extract simple values
    while ((match = simpleRegex.exec(content)) !== null) {
      constants.push({
        name: match[1],
        definition: match[0],
        file: filePath,
        category: 'constant',
      });
    }

    return constants;
  }

  /**
   * NEW: Extract all exported values (functions, defaults, named exports)
   */
  private extractExportedValues(content: string, filePath: string): ExtractedType[] {
    const exports: ExtractedType[] = [];
    
    // Match: export function NAME
    const funcRegex = /export\s+(?:async\s+)?function\s+(\w+)\s*\([^)]*\)\s*:\s*([^{]+)/g;
    let match;

    while ((match = funcRegex.exec(content)) !== null) {
      exports.push({
        name: match[1],
        definition: `export function ${match[1]}(...): ${match[2].trim()}`,
        file: filePath,
        category: 'export',
      });
    }

    return exports;
  }

  /**
   * Create a compact type definition file containing only essential types
   */
  createTypeDefinitionFile(types: ExtractedType[]): string {
    if (types.length === 0) {
      return '// No type definitions found\n';
    }

    let content = '// ============================================\n';
    content += '// AUTO-GENERATED TYPE DEFINITIONS\n';
    content += '// For Theme Generation - Types + Constants + CSS Variables\n';
    content += '// ============================================\n\n';

    // Group by source file
    const byFile = this.groupByFile(types);

    for (const [filePath, fileTypes] of byFile.entries()) {
      content += `// ────────────────────────────────────────────\n`;
      content += `// From: ${filePath}\n`;
      content += `// ────────────────────────────────────────────\n\n`;

      for (const type of fileTypes) {
        content += `${type.definition}\n\n`;
      }
    }

    content += '// ============================================\n';
    content += `// Total Items: ${types.length}\n`;
    content += '// ============================================\n';

    return content;
  }

  /**
   * Create compact type definition for a single file
   */
  private createCompactTypeDefinition(types: ExtractedType[], filePath: string): string {
    if (types.length === 0) {
      return `// ${filePath}\n// No type definitions extracted\n`;
    }

    let content = `// Type definitions + Constants from: ${filePath}\n\n`;
    
    for (const type of types) {
      content += `${type.definition}\n\n`;
    }

    return content;
  }

  /**
   * Extract interface definitions
   */
  private extractInterfaces(content: string, filePath: string): ExtractedType[] {
    const interfaces: ExtractedType[] = [];
    
    const regex = /export\s+interface\s+(\w+)(?:<[^>]+>)?\s*{/g;
    let match;

    while ((match = regex.exec(content)) !== null) {
      const startIndex = match.index;
      const interfaceName = match[1];
      
      const interfaceCode = this.extractBlock(content, startIndex);
      
      if (interfaceCode) {
        interfaces.push({
          name: interfaceName,
          definition: interfaceCode,
          file: filePath,
          category: 'interface',
        });
      }
    }

    return interfaces;
  }

  /**
   * Extract type aliases
   */
  private extractTypeAliases(content: string, filePath: string): ExtractedType[] {
    const types: ExtractedType[] = [];
    
    const regex = /export\s+type\s+(\w+)(?:<[^>]+>)?\s*=\s*([^;]+);/g;
    let match;

    while ((match = regex.exec(content)) !== null) {
      types.push({
        name: match[1],
        definition: match[0],
        file: filePath,
        category: 'type',
      });
    }

    return types;
  }

  /**
   * Extract enum definitions
   */
  private extractEnums(content: string, filePath: string): ExtractedType[] {
    const enums: ExtractedType[] = [];
    
    const regex = /export\s+enum\s+(\w+)\s*{/g;
    let match;

    while ((match = regex.exec(content)) !== null) {
      const startIndex = match.index;
      const enumName = match[1];
      
      const enumCode = this.extractBlock(content, startIndex);
      
      if (enumCode) {
        enums.push({
          name: enumName,
          definition: enumCode,
          file: filePath,
          category: 'enum',
        });
      }
    }

    return enums;
  }

  /**
   * Extract Props type patterns
   */
  private extractPropsTypes(content: string, filePath: string): ExtractedType[] {
    const props: ExtractedType[] = [];
    
    const regex = /(?:interface|type)\s+(\w*Props)\s*(?:=|extends|\{)/g;
    let match;

    while ((match = regex.exec(content)) !== null) {
      const startIndex = match.index;
      const propsName = match[1];
      
      const alreadyExtracted = props.some(p => p.name === propsName);
      if (alreadyExtracted) continue;

      const propsCode = this.extractBlock(content, startIndex);
      
      if (propsCode && propsCode.length < 1000) {
        props.push({
          name: propsName,
          definition: propsCode,
          file: filePath,
          category: 'props',
        });
      }
    }

    return props;
  }

  /**
   * Extract a complete code block (handles nested braces)
   */
  private extractBlock(content: string, startIndex: number): string | null {
    let braceCount = 0;
    let inBlock = false;
    let blockStart = startIndex;
    
    for (let i = startIndex; i < content.length; i++) {
      const char = content[i];
      
      if (char === '{') {
        if (!inBlock) {
          inBlock = true;
          blockStart = startIndex;
        }
        braceCount++;
      } else if (char === '}') {
        braceCount--;
        
        if (braceCount === 0 && inBlock) {
          return content.substring(blockStart, i + 1);
        }
      }
    }
    
    return null;
  }

  /**
   * Group types by source file
   */
  private groupByFile(types: ExtractedType[]): Map<string, ExtractedType[]> {
    const grouped = new Map<string, ExtractedType[]>();
    
    for (const type of types) {
      if (!grouped.has(type.file)) {
        grouped.set(type.file, []);
      }
      grouped.get(type.file)!.push(type);
    }
    
    return grouped;
  }

  /**
   * Check if file is TypeScript
   */
  private isTypeScriptFile(path: string): boolean {
    return path.endsWith('.ts') || path.endsWith('.tsx');
  }

  /**
   * Check if file is CSS
   */
  private isCSSFile(path: string): boolean {
    return path.endsWith('.css') || path.endsWith('.scss') || path.endsWith('.sass');
  }

  /**
   * Get statistics about type extraction
   */
  getExtractionStats(files: GeneratedFile[]): {
    totalFiles: number;
    processedFiles: number;
    totalTypes: number;
    byCategory: Record<string, number>;
    tokensSaved: number;
  } {
    const types = this.extractTypes(files);
    const processedFiles = files.filter(f => 
      this.isTypeScriptFile(f.path) || this.isCSSFile(f.path)
    ).length;
    
    const byCategory: Record<string, number> = {
      interface: 0,
      type: 0,
      enum: 0,
      props: 0,
      constant: 0,
      export: 0,
      'css-variable': 0,
    };
    
    types.forEach(type => {
      byCategory[type.category]++;
    });

    const originalTokens = files.reduce((sum, f) => sum + Math.floor(f.content.length / 4), 0);
    const compactContent = this.createTypeDefinitionFile(types);
    const compactTokens = Math.floor(compactContent.length / 4);
    const tokensSaved = originalTokens - compactTokens;

    return {
      totalFiles: files.length,
      processedFiles,
      totalTypes: types.length,
      byCategory,
      tokensSaved,
    };
  }

  /**
   * Extract imports from a file
   */
  extractImports(content: string): string[] {
    const imports: string[] = [];
    const regex = /import\s+(?:{[^}]+}|[\w*]+|type\s+{[^}]+})\s+from\s+['"]([^'"]+)['"]/g;
    let match;

    while ((match = regex.exec(content)) !== null) {
      imports.push(match[1]);
    }

    return imports;
  }

  /**
   * Check if a file should have types extracted
   */
  shouldExtractTypes(filePath: string): boolean {
    const componentPatterns = [
      '/components/',
      '/ui/',
      '/elements/',
      '/custom/',
    ];

    const skipPatterns = [
      '/pages/',
      '/app/',
      'config/',
      '.config.',
      'tailwind.config',
    ];

    if (!this.isTypeScriptFile(filePath) && !this.isCSSFile(filePath)) {
      return false;
    }

    if (skipPatterns.some(pattern => filePath.includes(pattern))) {
      return false;
    }

    if (componentPatterns.some(pattern => filePath.includes(pattern))) {
      return true;
    }

    return false;
  }
}

export const typeExtractor = new TypeExtractor();

export default TypeExtractor;