// src/utils/codeFormatter.ts

export class CodeFormatter {
  static formatTypeScript(code: string): string {
    let formatted = code;

    // Normalize line endings
    formatted = formatted.replace(/\r\n/g, '\n');

    // Remove trailing whitespace
    formatted = formatted.replace(/[ \t]+$/gm, '');

    // Ensure single empty line between blocks
    formatted = formatted.replace(/\n{3,}/g, '\n\n');

    // Add space after keywords
    formatted = formatted.replace(/\b(if|for|while|switch|catch)\(/g, '$1 (');

    // Format imports (group and sort)
    formatted = this.formatImports(formatted);

    // Trim and ensure final newline
    formatted = formatted.trim() + '\n';

    return formatted;
  }

  static formatImports(code: string): string {
    const lines = code.split('\n');
    const imports: string[] = [];
    const otherLines: string[] = [];
    let inImportBlock = true;

    lines.forEach(line => {
      if (line.trim().startsWith('import ')) {
        imports.push(line);
      } else if (line.trim() === '') {
        if (inImportBlock && imports.length > 0) {
          inImportBlock = false;
        }
        if (!inImportBlock) {
          otherLines.push(line);
        }
      } else {
        inImportBlock = false;
        otherLines.push(line);
      }
    });

    // Sort imports
    const reactImports = imports.filter(i => i.includes("'react"));
    const externalImports = imports.filter(i => !i.includes("'react") && !i.includes("'."));
    const localImports = imports.filter(i => i.includes("'."));

    const sortedImports = [
      ...reactImports.sort(),
      ...externalImports.sort(),
      ...localImports.sort(),
    ];

    return [...sortedImports, '', ...otherLines].join('\n');
  }

  static formatJSON(json: string): string {
    try {
      const parsed = JSON.parse(json);
      return JSON.stringify(parsed, null, 2);
    } catch {
      return json;
    }
  }

  static minifyCode(code: string): string {
    let minified = code;

    // Remove comments
    minified = minified.replace(/\/\/.*$/gm, '');
    minified = minified.replace(/\/\*[\s\S]*?\*\//g, '');

    // Remove extra whitespace
    minified = minified.replace(/\s+/g, ' ');
    minified = minified.replace(/\s*([{}();,:])\s*/g, '$1');

    return minified.trim();
  }

  static addLineNumbers(code: string): string {
    const lines = code.split('\n');
    const maxDigits = lines.length.toString().length;

    return lines
      .map((line, index) => {
        const lineNum = (index + 1).toString().padStart(maxDigits, ' ');
        return `${lineNum} | ${line}`;
      })
      .join('\n');
  }

  static highlightSyntax(code: string, language: string = 'typescript'): string {
    // Basic syntax highlighting (in production, use a library like Prism.js)
    let highlighted = code;

    if (language === 'typescript' || language === 'javascript') {
      // Keywords
      const keywords = ['import', 'export', 'const', 'let', 'var', 'function', 'class', 'interface', 'type', 'return', 'if', 'else', 'for', 'while'];
      keywords.forEach(keyword => {
        highlighted = highlighted.replace(
          new RegExp(`\\b${keyword}\\b`, 'g'),
          `<span class="keyword">${keyword}</span>`
        );
      });

      // Strings
      highlighted = highlighted.replace(
        /(['"`])(.*?)\1/g,
        '<span class="string">$1$2$1</span>'
      );

      // Comments
      highlighted = highlighted.replace(
        /\/\/.*/g,
        '<span class="comment">$&</span>'
      );
    }

    return highlighted;
  }

  static getCodeStats(code: string): {
    lines: number;
    characters: number;
    words: number;
    imports: number;
    exports: number;
  } {
    const lines = code.split('\n');
    
    return {
      lines: lines.length,
      characters: code.length,
      words: code.split(/\s+/).filter(w => w.length > 0).length,
      imports: (code.match(/import\s/g) || []).length,
      exports: (code.match(/export\s/g) || []).length,
    };
  }
}

export default CodeFormatter;