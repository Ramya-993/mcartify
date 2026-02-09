// src/services/pipeline/phases/00-projectContext.ts
// Phase 0: Project Context Loading (FIRST PHASE)
// Loads real configuration from templates folder
// Runs BEFORE all other phases to provide context

import {
  PhaseInput,
  PhaseOutput,
  ProjectContextResult,
} from '../core/pipelineTypes';
import { getProjectConfigReader, ProjectConfig } from '../templates/projectConfigReader';

export class ProjectContextPhase {
  private configReader = getProjectConfigReader();

  async execute(input: PhaseInput): Promise<PhaseOutput<ProjectContextResult>> {
    console.log('📚 Phase 0: Project Context Loading');
    console.log('   Loading configuration from templates folder...');

    const startTime = Date.now();

    try {
      // Load all config files
      const config = await this.configReader.loadConfig();

      console.log('   ✅ Configuration loaded successfully!');
      console.log(`   ✅ Framework: ${config.techStack.framework} ${config.techStack.version}`);
      console.log(`   ✅ Dependencies: ${Object.keys(config.dependencies).length} packages`);
      console.log(`   ✅ UI Library: ${config.techStack.uiLibrary}`);
      console.log(`   ✅ State Management: ${config.techStack.stateManagement}`);
      console.log(`   ✅ Data Fetching: ${config.techStack.dataFetching}`);

      // Build result with all context
      const result: ProjectContextResult = {
        config,
        techStackPrompt: this.configReader.getTechStackPrompt(),
        projectStructurePrompt: this.configReader.getProjectStructurePrompt(),
        completeContext: this.configReader.getCompleteContext(),
        shadcnComponentsInfo: this.configReader.getShadcnComponentsInfo(),
        availableDependencies: this.configReader.getAvailableDependencies(),
        availableDevDependencies: this.configReader.getAvailableDevDependencies(),
      };

      console.log('   ✅ Context ready for next phases');

      return {
        success: true,
        data: result,
        metadata: {
          duration: Date.now() - startTime,
          configLoaded: true,
          dependenciesCount: Object.keys(config.dependencies).length,
          framework: config.techStack.framework,
          version: config.techStack.version,
        },
      };
    } catch (error) {
      console.error('   ❌ Project context loading failed:', error);
      
      return {
        success: false,
        error: error instanceof Error 
          ? `Failed to load project config: ${error.message}` 
          : 'Project context loading failed',
        metadata: {
          duration: Date.now() - startTime,
          configLoaded: false,
        },
      };
    }
  }

  /**
   * Get a summary of loaded context for logging
   */
  getContextSummary(result: ProjectContextResult): string {
    const { config } = result;
    
    return `
Project Context Summary:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Framework:     ${config.techStack.framework} ${config.techStack.version}
TypeScript:    ${config.techStack.typescript ? '✅ Enabled' : '❌ Disabled'}
UI Library:    ${config.techStack.uiLibrary}
Styling:       ${config.techStack.styling}
Icons:         ${config.techStack.iconLibrary}
State:         ${config.techStack.stateManagement}
Data Fetching: ${config.techStack.dataFetching}
Dependencies:  ${Object.keys(config.dependencies).length} packages
Dev Deps:      ${Object.keys(config.devDependencies).length} packages
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Key Features:
${config.techStack.hasRedux ? '✅' : '❌'} Redux Toolkit
${config.techStack.hasReactQuery ? '✅' : '❌'} React Query
${config.techStack.hasFramerMotion ? '✅' : '❌'} Framer Motion
${config.techStack.hasZod ? '✅' : '❌'} Zod Validation
${config.techStack.hasRazorpay ? '✅' : '❌'} Razorpay Payments

Project Structure:
📁 ${config.projectStructure.appDir}/
📁 ${config.projectStructure.componentsDir}/
📁 ${config.projectStructure.uiComponentsDir}/
📁 ${config.projectStructure.libDir}/
📁 ${config.projectStructure.hooksDir}/
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `.trim();
  }

  /**
   * Validate that all required configs are present
   */
  validateContext(result: ProjectContextResult): {
    valid: boolean;
    errors: string[];
    warnings: string[];
  } {
    const errors: string[] = [];
    const warnings: string[] = [];
    const { config } = result;

    // Check required packages
    if (!config.dependencies['next']) {
      errors.push('Next.js is not in dependencies');
    }
    if (!config.dependencies['react']) {
      errors.push('React is not in dependencies');
    }
    if (!config.dependencies['react-dom']) {
      errors.push('React DOM is not in dependencies');
    }

    // Check TypeScript setup
    if (!config.techStack.typescript && !config.devDependencies['typescript']) {
      warnings.push('TypeScript is not installed');
    }

    // Check Tailwind CSS
    if (!config.dependencies['tailwindcss'] && !config.devDependencies['tailwindcss']) {
      warnings.push('Tailwind CSS is not installed');
    }

    // Check path aliases
    if (Object.keys(config.pathAliases).length === 0) {
      warnings.push('No path aliases configured in tsconfig.json');
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }
}

export default ProjectContextPhase;