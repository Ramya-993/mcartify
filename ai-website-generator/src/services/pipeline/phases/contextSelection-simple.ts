// src/services/pipeline/phases/03-contextSelection-UPDATED.ts
// UPDATED: Simplified - Only needs to know which Views, imports are static

import { PhaseInput, PhaseOutput, ContextSelectionResult } from '../core/pipelineTypes';
import { GeneratedFile } from '../../../types/ai.types';

export class SimpleContextSelectionPhase {
  
  // STATIC IMPORT DEPENDENCIES - Hardcoded based on View templates
  private readonly VIEW_DEPENDENCIES: Record<string, string[]> = {
    HeroView: [
      'src/components/Hero.tsx',
      'src/components/ui/button.tsx',
      'next/image',
      'next/link',
    ],
    
    FeaturedCategoriesView: [
      'src/components/CategoryCard.tsx',
      'src/components/FeaturedCategories.tsx',
      'src/components/ui/button.tsx',
      'src/types/category.ts',
      'swiper/react',
      'swiper/modules',
      'next/link',
    ],
    
    ExploreCategoriesView: [
      'src/components/CategoryCard.tsx',
      'src/components/ExploreCategories.tsx',
      'src/components/ui/card.tsx',
      'src/types/category.ts',
      'framer-motion',
    ],
    
    TopSellingProductsView: [
      'src/components/Product.tsx',
      'src/components/TopSellingProducts.tsx',
      'src/components/ui/card.tsx',
      'src/components/ui/button.tsx',
      'src/types/product.ts',
      'src/types/components.ts',
      'framer-motion',
      'lucide-react',
      'next/link',
    ],
    
    CustomSectionView: [
      'src/components/CustomSection.tsx',
      'src/components/ui/button.tsx',
      'src/types/components.ts',
      'react-grid-layout',
      'next/image',
      'next/link',
    ],
    
    FooterView: [
      'src/components/Footer.tsx',
      'src/components/ui/button.tsx',
      'src/components/ui/card.tsx',
      'src/components/ui/separator.tsx',
      'src/types/components.ts',
      'framer-motion',
      'lucide-react',
      'next/image',
      'next/link',
    ],
  };

  // Common dependencies for all Views
  private readonly COMMON_DEPENDENCIES = [
    'src/lib/utils.ts',
    'src/app/theme.css',
  ];

  async execute(input: PhaseInput): Promise<PhaseOutput<ContextSelectionResult>> {
    console.log('🎯 Phase 3: Context Selection (UPDATED - Static Imports)');
    console.log('   📌 Imports are hardcoded per View template');

    const startTime = Date.now();

    try {
      // Get components from NLU result
      const componentsNeeded = input.nluResult?.componentsNeeded || [
        'Hero',
        'FeaturedCategories',
        'ExploreCategories',
        'TopSellingProducts',
        'CustomSection',
        'Footer',
      ];

      console.log('   ✅ Components:', componentsNeeded.join(', '));

      // Map components to View names
      const viewNames = componentsNeeded.map(comp => `${comp}View`);

      console.log('   ✅ View files:', viewNames.join(', '));

      // Collect all dependencies based on static import templates
      const dependencySet = new Set<string>();

      // Add dependencies for each view (from static import templates)
      viewNames.forEach(viewName => {
        const deps = this.VIEW_DEPENDENCIES[viewName] || [];
        deps.forEach(dep => dependencySet.add(dep));
      });

      // Add common dependencies
      this.COMMON_DEPENDENCIES.forEach(dep => dependencySet.add(dep));

      // Convert to GeneratedFile format (for dependency files that need to be included)
      const dependencies: GeneratedFile[] = [];
      
      dependencySet.forEach(dep => {
        // Skip external packages (they're just import references)
        if (!dep.startsWith('src/')) return;

        dependencies.push({
          path: dep,
          content: '', // Will be filled by Phase 17 if needed
          language: this.getLanguageFromPath(dep),
          purpose: 'dependency',
        });
      });

      console.log(`   ✅ Dependencies identified: ${dependencies.length}`);
      console.log(`   📦 External packages: ${Array.from(dependencySet).filter(d => !d.startsWith('src/')).length}`);

      // Build detailed report
      const report = this.buildDependencyReport(viewNames, dependencies);
      console.log(report);

      // Calculate token estimate
      const tokenEstimate = this.estimateTokens(dependencies);

      // Build result
      const result: ContextSelectionResult = {
        selectedFiles: dependencies,
        tokenEstimate,
        relevanceScores: this.calculateRelevance(dependencies),
        compressionApplied: false,
        reasoning: `Selected ${dependencies.length} dependencies for ${viewNames.length} View components using static import templates.`,
      };

      console.log(`   ✅ Token estimate: ${result.tokenEstimate}`);

      return {
        success: true,
        data: result,
        metadata: {
          duration: Date.now() - startTime,
          viewCount: viewNames.length,
          dependencyCount: dependencies.length,
          staticImportsUsed: true,
        },
      };
    } catch (error) {
      console.error('   ❌ Context selection failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Context selection failed',
        metadata: {
          duration: Date.now() - startTime,
        },
      };
    }
  }

  private getLanguageFromPath(path: string): string {
    if (path.endsWith('.tsx')) return 'tsx';
    if (path.endsWith('.ts')) return 'typescript';
    if (path.endsWith('.css')) return 'css';
    if (path.endsWith('.jsx')) return 'jsx';
    if (path.endsWith('.js')) return 'javascript';
    return 'typescript';
  }

  private buildDependencyReport(viewNames: string[], dependencies: GeneratedFile[]): string {
    const lines = ['\n📦 DEPENDENCY ANALYSIS (Static Imports):', '═'.repeat(60)];

    viewNames.forEach(viewName => {
      const deps = this.VIEW_DEPENDENCIES[viewName] || [];
      if (deps.length > 0) {
        lines.push(`\n${viewName}:`);
        deps.forEach(dep => {
          const icon = dep.startsWith('src/') ? '  📄' : '  📦';
          lines.push(`${icon} ${dep}`);
        });
      }
    });

    lines.push('\n' + '═'.repeat(60));
    lines.push(`Total internal dependencies: ${dependencies.length}`);

    return lines.join('\n');
  }

  private estimateTokens(dependencies: GeneratedFile[]): number {
    // Average file sizes
    const avgSizes: Record<string, number> = {
      'ui/button': 2000,
      'ui/card': 1500,
      'ui/separator': 500,
      'CategoryCard': 3000,
      'Product': 4000,
      'types/category': 1000,
      'types/product': 1500,
      'types/components': 2000,
      'lib/utils': 1000,
      'theme.css': 5000,
    };

    let totalTokens = 0;
    
    dependencies.forEach(dep => {
      const key = Object.keys(avgSizes).find(k => dep.path.includes(k));
      totalTokens += key ? avgSizes[key] / 4 : 500; // ~4 chars per token
    });

    return Math.round(totalTokens);
  }

  private calculateRelevance(dependencies: GeneratedFile[]): Record<string, number> {
    const scores: Record<string, number> = {};

    dependencies.forEach(dep => {
      if (dep.path.includes('ui/')) scores[dep.path] = 0.95;
      else if (dep.path.includes('types/')) scores[dep.path] = 0.90;
      else if (dep.path.includes('CategoryCard') || dep.path.includes('Product')) scores[dep.path] = 0.95;
      else if (dep.path.includes('utils')) scores[dep.path] = 0.85;
      else if (dep.path.includes('theme.css')) scores[dep.path] = 1.0;
      else scores[dep.path] = 0.80;
    });

    return scores;
  }
}

export default SimpleContextSelectionPhase;