// src/services/pipeline/core/pipelineOrchestrator-COMPLETE-UPDATED.ts
// COMPLETE Pipeline Orchestrator with ALL PHASES
// 🎯 UPDATED: All phases understand static imports + dynamic design
// Flow: Phase 0 → 1 → 2 → 3 → 4 → 5 → 7 → 9 → 15
// Static imports, Dynamic design intelligence

import { PhaseInput, PhaseOutput } from './pipelineTypes';
import { GeneratedFile } from '../../../types/ai.types';

// Import ALL phases
import ProjectContextPhase from '../phases/00-projectContext';
import UnifiedNLUPhase from '../phases/01-nlu-unified';
import RequirementsPhase from '../phases/02-requirements';
import SimpleContextSelectionPhase from '../phases/contextSelection-simple';
import ModelOrchestrationPhase from '../phases/04-modelOrchestration';
import ArchitecturePhase from '../phases/05-architecture';
import ReasoningPhase from '../phases/07-reasoning';
import OptimizedCodeGenerationPhase from '../phases/codeGeneration-optimized';
import ContextMemoryPhase from '../phases/15-contextMemory';

export interface CompletePipelineResult {
  success: boolean;
  generatedFiles: GeneratedFile[];
  dependencyFiles: GeneratedFile[];
  totalFiles: number;
  summary: string;
  performance: {
    totalDuration: number;
    phaseTimings: Record<string, number>;
  };
  error?: string;
  // For compatibility with useAIGeneration
  allFiles?: GeneratedFile[];
  metadata?: {
    totalDuration: number;
    tokensUsed: number;
  };
  breakdown?: Record<string, number>;
}

export class CompletePipelineOrchestrator {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  // ✅ Method for compatibility with useAIGeneration hook
  async runCompletePipeline(prompt: string): Promise<CompletePipelineResult> {
    return this.execute(prompt, [], []);
  }

  async execute(
    userPrompt: string,
    existingFiles: GeneratedFile[] = [],
    conversationHistory: any[] = []
  ): Promise<CompletePipelineResult> {
    console.log('🚀 Starting COMPLETE AI Pipeline (Static Imports + Dynamic Design)');
    console.log('═'.repeat(60));

    const overallStart = Date.now();
    const phaseTimings: Record<string, number> = {};
    let totalTokens = 0;

    try {
      // Build initial input
      let input: PhaseInput = {
        userPrompt,
        existingFiles,
        conversationHistory,
        config: {
          enableAutoFix: false,
        },
      };

      // ====================================================================
      // Phase 0: Project Context
      // ====================================================================
      console.log('\n📚 Phase 0: Project Context Loading');
      const contextPhase = new ProjectContextPhase();
      const contextStart = Date.now();
      const contextResult = await contextPhase.execute(input);
      phaseTimings['Phase 0: Context'] = Date.now() - contextStart;

      if (!contextResult.success) {
        throw new Error(contextResult.error || 'Context loading failed');
      }

      input.projectContext = contextResult.data;
      console.log(contextPhase.getContextSummary(contextResult.data));
      console.log('═'.repeat(60));

      // ====================================================================
      // Phase 1: NLU (Business Analysis)
      // ====================================================================
      console.log('\n🧠 Phase 1: NLU - Business Analysis');
      const nluPhase = new UnifiedNLUPhase(this.apiKey);
      const nluStart = Date.now();
      const nluResult = await nluPhase.execute(input);
      phaseTimings['Phase 1: NLU'] = Date.now() - nluStart;

      if (!nluResult.success) {
        throw new Error(nluResult.error || 'NLU failed');
      }

      input.nluResult = nluResult.data;
      totalTokens += nluResult.metadata?.tokensUsed || 0;
      console.log('═'.repeat(60));

      // ====================================================================
      // Phase 2: Requirements (Theme & Design)
      // ====================================================================
      console.log('\n📋 Phase 2: Requirements - Theme & Design');
      const requirementsPhase = new RequirementsPhase(this.apiKey);
      const reqStart = Date.now();
      const reqResult = await requirementsPhase.execute(input);
      phaseTimings['Phase 2: Requirements'] = Date.now() - reqStart;

      if (!reqResult.success) {
        throw new Error(reqResult.error || 'Requirements extraction failed');
      }

      input.requirements = reqResult.data;
      totalTokens += reqResult.metadata?.tokensUsed || 0;
      console.log('═'.repeat(60));

      // ====================================================================
      // Phase 3: Context Selection (Static Dependencies)
      // ====================================================================
      console.log('\n🎯 Phase 3: Context Selection');
      const contextSelectionPhase = new SimpleContextSelectionPhase();
      const contextSelStart = Date.now();
      const contextSelResult = await contextSelectionPhase.execute(input);
      phaseTimings['Phase 3: Context Selection'] = Date.now() - contextSelStart;

      if (!contextSelResult.success) {
        throw new Error(contextSelResult.error || 'Context selection failed');
      }

      input.contextSelection = contextSelResult.data;
      console.log('═'.repeat(60));

      // ====================================================================
      // Phase 4: Model Orchestration (Choose AI Model)
      // ====================================================================
      console.log('\n🎯 Phase 4: Model Orchestration');
      const modelPhase = new ModelOrchestrationPhase(this.apiKey);
      const modelStart = Date.now();
      const modelResult = await modelPhase.execute(input);
      phaseTimings['Phase 4: Model Selection'] = Date.now() - modelStart;

      if (!modelResult.success) {
        throw new Error(modelResult.error || 'Model orchestration failed');
      }

      input.modelDecision = modelResult.data;
      totalTokens += modelResult.metadata?.tokensUsed || 0;
      console.log('═'.repeat(60));

      // ====================================================================
      // Phase 5: Architecture (Design Structure Planning)
      // ====================================================================
      console.log('\n🏗️  Phase 5: Architecture Planning');
      const architecturePhase = new ArchitecturePhase(this.apiKey);
      const archStart = Date.now();
      const archResult = await architecturePhase.execute(input);
      phaseTimings['Phase 5: Architecture'] = Date.now() - archStart;

      if (!archResult.success) {
        throw new Error(archResult.error || 'Architecture planning failed');
      }

      input.architecturePlan = archResult.data;
      totalTokens += archResult.metadata?.tokensUsed || 0;
      console.log('═'.repeat(60));

      // ====================================================================
      // Phase 7: Reasoning (Design Logic Decomposition)
      // ====================================================================
      console.log('\n🧩 Phase 7: Reasoning & Problem Decomposition');
      const reasoningPhase = new ReasoningPhase(this.apiKey);
      const reasonStart = Date.now();
      const reasonResult = await reasoningPhase.execute(input);
      phaseTimings['Phase 7: Reasoning'] = Date.now() - reasonStart;

      if (!reasonResult.success) {
        throw new Error(reasonResult.error || 'Reasoning failed');
      }

      input.reasoning = reasonResult.data;
      totalTokens += reasonResult.metadata?.tokensUsed || 0;
      console.log('═'.repeat(60));

      // ====================================================================
      // Phase 9: Code Generation (Static Imports + Dynamic Logic)
      // ====================================================================
      console.log('\n⚡ Phase 9: Code Generation (Static Imports + AI Logic)');
      const codeGenPhase = new OptimizedCodeGenerationPhase(this.apiKey);
      const codeGenStart = Date.now();
      const codeGenResult = await codeGenPhase.execute(input);
      phaseTimings['Phase 9: Code Generation'] = Date.now() - codeGenStart;

      if (!codeGenResult.success) {
        throw new Error(codeGenResult.error || 'Code generation failed');
      }

      input.existingFiles = codeGenResult.data!.generatedFiles;
      totalTokens += codeGenResult.metadata?.tokensUsed || 0;

      // Validate generation
      const viewFiles = codeGenResult.data!.generatedFiles.filter(f =>
        f.path.includes('View.tsx')
      );
      const themeFiles = codeGenResult.data!.generatedFiles.filter(f =>
        f.path.includes('theme.css')
      );

      console.log('\n📊 GENERATION VALIDATION:');
      console.log(`   View files: ${viewFiles.length}/6 expected`);
      console.log(`   Theme files: ${themeFiles.length}/1 expected`);
      console.log(`   Total: ${codeGenResult.data!.generatedFiles.length}/7 expected`);

      if (viewFiles.length !== 6) {
        console.warn(`\n⚠️ WARNING: Expected 6 Views but got ${viewFiles.length}`);
        const actualViews = viewFiles.map(f => f.path.split('/').pop());
        const expectedViews = ['HeroView.tsx', 'FeaturedCategoriesView.tsx', 'ExploreCategoriesView.tsx', 
                               'TopSellingProductsView.tsx', 'CustomSectionView.tsx', 'FooterView.tsx'];
        const missing = expectedViews.filter(v => !actualViews.includes(v));
        if (missing.length > 0) {
          console.warn(`   Missing: ${missing.join(', ')}`);
        }
      }

      console.log('═'.repeat(60));

      // ====================================================================
      // Phase 15: Context Memory (Save State)
      // ====================================================================
      console.log('\n💾 Phase 15: Context Memory');
      const memoryPhase = new ContextMemoryPhase();
      const memoryStart = Date.now();
      await memoryPhase.execute(input);
      phaseTimings['Phase 15: Memory'] = Date.now() - memoryStart;
      console.log('═'.repeat(60));

      // ====================================================================
      // Build final result
      // ====================================================================
      const totalDuration = Date.now() - overallStart;

      const result: CompletePipelineResult = {
        success: true,
        generatedFiles: codeGenResult.data!.generatedFiles,
        dependencyFiles: [],
        totalFiles: codeGenResult.data!.generatedFiles.length,
        summary: `Generated ${codeGenResult.data!.generatedFiles.length} files with complete design intelligence`,
        performance: {
          totalDuration,
          phaseTimings,
        },
        allFiles: codeGenResult.data!.generatedFiles,
        metadata: {
          totalDuration,
          tokensUsed: totalTokens,
        },
        breakdown: phaseTimings,
      };

      // Log performance summary
      console.log('\n✨ PIPELINE COMPLETE!');
      console.log('═'.repeat(60));
      console.log('📊 PERFORMANCE SUMMARY:');
      console.log(`   Total time: ${(totalDuration / 1000).toFixed(2)}s`);
      console.log(`   Total tokens: ${totalTokens.toLocaleString()}`);
      console.log(`   Estimated cost: $${((totalTokens / 1000000) * 0.15).toFixed(4)}`);
      console.log('\n   Phase Breakdown:');
      Object.entries(phaseTimings).forEach(([phase, time]) => {
        const pct = ((time / totalDuration) * 100).toFixed(0);
        console.log(`   ${phase}: ${(time / 1000).toFixed(2)}s (${pct}%)`);
      });
      console.log('═'.repeat(60));
      console.log(`\n✅ Generated ${result.totalFiles} files successfully!`);
      console.log(`   - View components: ${viewFiles.length}`);
      console.log(`   - Theme file: ${themeFiles.length}`);

      return result;
    } catch (error) {
      const totalDuration = Date.now() - overallStart;

      console.error('\n❌ PIPELINE FAILED');
      console.error('═'.repeat(60));
      console.error('Error:', error instanceof Error ? error.message : 'Unknown error');
      console.error(`Time before failure: ${(totalDuration / 1000).toFixed(2)}s`);
      console.error(`Tokens used: ${totalTokens.toLocaleString()}`);

      return {
        success: false,
        generatedFiles: [],
        dependencyFiles: [],
        totalFiles: 0,
        summary: 'Pipeline failed',
        performance: {
          totalDuration,
          phaseTimings,
        },
        error: error instanceof Error ? error.message : 'Pipeline execution failed',
        allFiles: [],
        metadata: {
          totalDuration,
          tokensUsed: totalTokens,
        },
        breakdown: phaseTimings,
      };
    }
  }

  /**
   * Get performance summary
   */
  getPerformanceSummary(result: CompletePipelineResult): string {
    const totalTime = result.performance.totalDuration / 1000;
    const tokens = result.metadata?.tokensUsed || 0;
    const cost = (tokens / 1000000) * 0.15;

    return `
Performance Summary:
═══════════════════════════════════════════════════════════

Pipeline: COMPLETE (All 9 Phases)
- Phase 0: Project Context
- Phase 1: NLU Analysis
- Phase 2: Requirements Extraction
- Phase 3: Context Selection
- Phase 4: Model Orchestration
- Phase 5: Architecture Planning
- Phase 7: Reasoning & Decomposition
- Phase 9: Code Generation (Static Imports + AI Logic)
- Phase 15: Context Memory

Results:
- Total time: ${totalTime.toFixed(2)}s
- Total tokens: ${tokens.toLocaleString()}
- Estimated cost: $${cost.toFixed(4)}
- Files generated: ${result.totalFiles}

Intelligence Applied:
✅ Static imports (hardcoded, consistent)
✅ Dynamic design (AI-generated based on business)
✅ Theme reasoning (WHY these colors/fonts/spacing)
✅ Component logic (business personality in code)

═══════════════════════════════════════════════════════════
    `.trim();
  }

  /**
   * Validate generation
   */
  validateGeneration(result: CompletePipelineResult): {
    valid: boolean;
    issues: string[];
  } {
    const issues: string[] = [];

    const requiredViews = [
      'HeroView.tsx',
      'FeaturedCategoriesView.tsx',
      'ExploreCategoriesView.tsx',
      'TopSellingProductsView.tsx',
      'CustomSectionView.tsx',
      'FooterView.tsx',
    ];

    const actualViews = result.generatedFiles
      .filter(f => f.path.includes('View.tsx'))
      .map(f => f.path.split('/').pop()!);

    requiredViews.forEach(view => {
      if (!actualViews.includes(view)) {
        issues.push(`Missing View component: ${view}`);
      }
    });

    const themeFiles = result.generatedFiles.filter(f =>
      f.path.includes('theme.css')
    );

    if (themeFiles.length === 0) {
      issues.push('Missing theme.css file');
    } else if (themeFiles.length > 1) {
      issues.push(`Multiple theme files found: ${themeFiles.length}`);
    }

    if (result.generatedFiles.length !== 7) {
      issues.push(`Expected 7 files, got ${result.generatedFiles.length}`);
    }

    return {
      valid: issues.length === 0,
      issues,
    };
  }
}

export default CompletePipelineOrchestrator;