// src/services/pipeline/phases/16-errorDetection.ts
// Phase 16: Error Detection & Auto-Fix (AI-Powered)
// 100% AI-driven - Scans and fixes errors intelligently

import {
  PhaseInput,
  PhaseOutput,
  ErrorDetectionResult,
  DetectedError,
} from '../core/pipelineTypes';
import { GeneratedFile } from '../../../types/ai.types';

const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

export class ErrorDetectionPhase {
  private apiKey: string;
  private model: string = 'gpt-4o-mini';

  constructor(apiKey?: string) {
    this.apiKey = apiKey || OPENAI_API_KEY || '';
  }

  async execute(input: PhaseInput): Promise<PhaseOutput<ErrorDetectionResult>> {
    console.log('🔍 Phase 16: Error Detection & Auto-Fix (100% AI-Powered)');

    const startTime = Date.now();

    const filesToCheck = input.existingFiles;

    if (filesToCheck.length === 0) {
      console.log('   ⭐️  No files to check');
      return {
        success: true,
        data: {
          errors: [],
          warnings: [],
          suggestions: [],
          autoFixed: false,
          fixedCount: 0,
        },
        metadata: { duration: Date.now() - startTime },
      };
    }

    if (!this.apiKey) {
      console.warn('   ⚠️  No API key, skipping error detection');
      return {
        success: true,
        data: {
          errors: [],
          warnings: [],
          suggestions: [],
          autoFixed: false,
          fixedCount: 0,
        },
        metadata: { duration: Date.now() - startTime },
      };
    }

    try {
      console.log(`   🔍 Analyzing ${filesToCheck.length} files for errors...`);

      const errors = await this.detectErrors(filesToCheck);

      console.log(`   Found ${errors.length} potential issues`);

      let fixedFiles = filesToCheck;
      let fixedCount = 0;

      if (errors.length > 0 && input.config?.enableAutoFix) {
        console.log('   🔧 Attempting auto-fix...');
        const fixResult = await this.autoFixErrors(filesToCheck, errors);
        fixedFiles = fixResult.files;
        fixedCount = fixResult.fixedCount;
        console.log(`   ✅ Auto-fixed ${fixedCount} issues`);
      }

      const result: ErrorDetectionResult = {
        errors: errors.filter(e => !e.fix),
        warnings: [],
        suggestions: [],
        autoFixed: fixedCount > 0,
        fixedCount,
      };

      console.log(`   ✅ Error detection complete`);
      console.log(`   ✅ Remaining errors: ${result.errors.length}`);

      return {
        success: true,
        data: {
          ...result,
          fixedFiles,
        },
        metadata: {
          duration: Date.now() - startTime,
          model: this.model,
        },
      };
    } catch (error) {
      console.error('   ❌ Error detection failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Error detection failed',
        metadata: {
          duration: Date.now() - startTime,
        },
      };
    }
  }

  private async detectErrors(files: GeneratedFile[]): Promise<DetectedError[]> {
    const systemPrompt = this.buildErrorDetectionPrompt();
    
    const allErrors: DetectedError[] = [];

    for (const file of files) {
      const userPrompt = `Analyze this file for errors:

File: ${file.path}
\`\`\`${file.language}
${file.content}
\`\`\`

Return JSON array of errors found.`;

      try {
        const response = await fetch(OPENAI_API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.apiKey}`,
          },
          body: JSON.stringify({
            model: this.model,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
            temperature: 0.2,
            max_tokens: 800,
          }),
        });

        if (!response.ok) continue;

        const data = await response.json();
        const aiResponse = data.choices[0].message.content;

        const fileErrors = this.parseErrors(aiResponse, file.path);
        allErrors.push(...fileErrors);
      } catch (error) {
        console.error(`Error analyzing ${file.path}:`, error);
      }
    }

    return allErrors;
  }

  private buildErrorDetectionPrompt(): string {
    return `You are a code quality analyzer. Detect errors in code.

Return ONLY a JSON array of errors:
[
  {
    "type": "missing_import",
    "file": "src/App.tsx",
    "line": 5,
    "message": "Component 'Header' is used but not imported",
    "code": "<Header />",
    "fix": {
      "type": "add_import",
      "description": "Add import statement",
      "oldCode": "",
      "newCode": "import Header from './components/Header';",
      "confidence": 95
    }
  }
]

ERROR TYPES TO DETECT:
1. **missing_import**: Component/function used but not imported
2. **type_error**: TypeScript type mismatches
3. **syntax_error**: Invalid JavaScript/TypeScript syntax
4. **undefined_variable**: Variable used before declaration
5. **circular_dependency**: Files import each other circularly
6. **missing_dependency**: npm package used but not in dependencies
7. **unused_import**: Import declared but never used
8. **prop_type_mismatch**: Component receives wrong prop types

FIX GUIDELINES:
- Only suggest fixes with high confidence (>80)
- Provide exact code changes (oldCode → newCode)
- Be conservative - don't break working code
- For imports, add at top of file
- For syntax errors, provide corrected code

INTELLIGENCE:
- Analyze the ACTUAL code structure
- Don't flag correct code as errors
- Consider TypeScript best practices
- Suggest meaningful improvements

Return empty array [] if no errors found.`;
  }

  private parseErrors(aiResponse: string, filePath: string): DetectedError[] {
    try {
      const jsonMatch = aiResponse.match(/\[[\s\S]*\]/);
      if (!jsonMatch) return [];

      const parsed = JSON.parse(jsonMatch[0]);
      
      if (!Array.isArray(parsed)) return [];

      return parsed.map((e: any) => ({
        type: e.type || 'unknown',
        file: e.file || filePath,
        line: e.line,
        message: e.message,
        code: e.code,
        fix: e.fix,
      }));
    } catch (error) {
      return [];
    }
  }

  private async autoFixErrors(
    files: GeneratedFile[],
    errors: DetectedError[]
  ): Promise<{ files: GeneratedFile[]; fixedCount: number }> {
    let fixedCount = 0;
    const fixedFiles = [...files];

    const errorsByFile = new Map<string, DetectedError[]>();
    errors.forEach(error => {
      if (!errorsByFile.has(error.file)) {
        errorsByFile.set(error.file, []);
      }
      errorsByFile.get(error.file)!.push(error);
    });

    for (const [filePath, fileErrors] of errorsByFile) {
      const fileIndex = fixedFiles.findIndex(f => f.path === filePath);
      if (fileIndex === -1) continue;

      let content = fixedFiles[fileIndex].content;
      let changed = false;

      for (const error of fileErrors) {
        if (error.fix && error.fix.confidence >= 80) {
          if (error.fix.oldCode) {
            content = content.replace(error.fix.oldCode, error.fix.newCode);
          } else {
            content = error.fix.newCode + '\n' + content;
          }
          changed = true;
          fixedCount++;
        }
      }

      if (changed) {
        fixedFiles[fileIndex] = {
          ...fixedFiles[fileIndex],
          content,
        };
      }
    }

    return { files: fixedFiles, fixedCount };
  }
}

export default ErrorDetectionPhase;