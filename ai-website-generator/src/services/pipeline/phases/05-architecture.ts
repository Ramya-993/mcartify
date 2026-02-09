// Phase 5: IMPROVED Architecture - Plans View component generation + theme.css based on requirements
// ✅ FIXED: Changed input.nlu to input.nluResult
// ✅ IMPROVED: Robust JSON parsing with error recovery
// ✅ NO HARDCODING - Uses requirements.componentProps and requirements.cssVariables
// ✅ Plans ONLY the 6 View components needed
// ✅ Generates theme.css with ONLY variables actually used by Views

import {
  PhaseInput,
  PhaseOutput,
} from '../core/pipelineTypes';

const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

export interface FileToGenerate {
  path: string;
  purpose: string;
  priority: number;
  dependencies: string[];
  componentPattern: string;
  themeVars: string[];
  propMappings?: {
    [propName: string]: {
      source: string;      // Where the value comes from (requirements.componentProps.Hero.height)
      type: string;        // "direct" | "tailwind-class" | "css-variable" | "animation-config"
      value?: any;
    };
  };
}

export interface ArchitecturePlan {
  filesToGenerate: FileToGenerate[];
  themeIntegration: {
    cssVariablesByCategory: {
      colors: string[];
      typography: string[];
      spacing: string[];
      borders: string[];
      shadows: string[];
      animations: string[];
      transitions: string[];
      components: string[];
      zIndex: string[];
    };
    totalVariables: number;
    generationStrategy: string;
  };
  componentHierarchy: {
    [componentName: string]: {
      uses: string[];
      renders: string;
      propSources: string[];
    };
  };
  generationStrategy: string;
  estimatedTokens: number;
}

export class ImprovedArchitecturePhase {
  private apiKey: string;
  private model: string = 'gpt-4o-mini';  // ✅ Use faster model for planning

  constructor(apiKey?: string) {
    this.apiKey = apiKey || OPENAI_API_KEY || '';
  }

  async execute(input: PhaseInput): Promise<PhaseOutput<ArchitecturePlan>> {
    console.log('🏗️  Phase 5: Architecture Planning (View Components + Theme)');
    console.log('   📋 Planning based on requirements output');
    console.log('   🎯 NO hardcoding - all specs from requirements');

    const startTime = Date.now();

    if (!this.apiKey) {
      return {
        success: false,
        error: 'OpenAI API key is required.',
        metadata: { duration: Date.now() - startTime },
      };
    }

    if (!input.requirements) {
      return {
        success: false,
        error: 'Requirements not available. Phase 2 must run first.',
        metadata: { duration: Date.now() - startTime },
      };
    }

    try {
      const systemPrompt = this.buildArchitecturePrompt();
      const userPrompt = this.buildUserPrompt(input);

      console.log('   📤 Planning architecture...');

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
          max_tokens: 6000,
          response_format: { type: "json_object" },  // ✅ Force JSON output
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`OpenAI API failed: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
      }

      const data = await response.json();
      const aiResponse = data.choices[0].message.content;

      console.log('   📥 Architecture plan received');

      const plan = this.parseArchitecturePlan(aiResponse);

      console.log(`   ✅ Files to generate: ${plan.filesToGenerate.length}`);
      console.log(`   ✅ Total CSS variables: ${plan.themeIntegration.totalVariables}`);
      console.log(`   ✅ Component hierarchy mapped: ${Object.keys(plan.componentHierarchy).length}`);

      return {
        success: true,
        data: plan,
        metadata: {
          duration: Date.now() - startTime,
          model: this.model,
          tokensUsed: data.usage?.total_tokens || 0,
        },
      };
    } catch (error) {
      console.error('   ❌ Architecture phase failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Architecture planning failed',
        metadata: {
          duration: Date.now() - startTime,
        },
      };
    }
  }

  private buildArchitecturePrompt(): string {
    return `You are a React architecture expert planning component file generation.

CRITICAL: You MUST return ONLY valid JSON. No markdown, no code blocks, no explanations.

Your task: Plan 7 files (1 theme.css + 6 View components) based on requirements.

Return JSON in this EXACT structure:

{
  "filesToGenerate": [
    {
      "path": "src/app/theme.css",
      "purpose": "CSS variables",
      "priority": 1,
      "dependencies": [],
      "componentPattern": "css-variables",
      "themeVars": ["--primary", "--secondary", ...]
    },
    {
      "path": "src/views/HeroView.tsx",
      "purpose": "Hero component",
      "priority": 2,
      "dependencies": ["theme.css"],
      "componentPattern": "Hero",
      "themeVars": ["--primary", "--hero-height", ...],
      "propMappings": {
        "height": {
          "source": "requirements.componentProps.Hero.height",
          "type": "direct"
        }
      }
    }
  ],
  "themeIntegration": {
    "cssVariablesByCategory": {
      "colors": ["--primary", "--secondary"],
      "typography": ["--font-primary"],
      "spacing": ["--spacing-lg"],
      "borders": ["--border-radius-md"],
      "shadows": ["--shadow-lg"],
      "animations": ["--animation-duration-normal"],
      "transitions": ["--transition-fast"],
      "components": ["--button-padding"],
      "zIndex": ["--z-header"]
    },
    "totalVariables": 50,
    "generationStrategy": "requirements-driven"
  },
  "componentHierarchy": {
    "Hero": {
      "uses": ["requirements.componentProps.Hero"],
      "renders": "Hero section with overlay",
      "propSources": ["requirements.componentProps.Hero.height"]
    }
  },
  "generationStrategy": "requirements-first",
  "estimatedTokens": 15000
}

Plan for these 6 View components:
1. HeroView.tsx
2. FeaturedCategoriesView.tsx
3. ExploreCategoriesView.tsx
4. TopSellingProductsView.tsx
5. CustomSectionView.tsx
6. FooterView.tsx

For each View, map props from requirements.componentProps.

CRITICAL RULES:
- Return ONLY valid JSON
- NO markdown code blocks
- NO explanations
- Use exact field names from the structure above
- Include ALL 7 files (1 CSS + 6 Views)`;
  }

  private buildUserPrompt(input: PhaseInput): string {
    const { requirements, nluResult } = input;  // ✅ FIXED: Changed from nlu to nluResult

    return `Plan architecture for these requirements:

CSS Variables Available:
${JSON.stringify(requirements.cssVariables, null, 2)}

Component Props Available:
${JSON.stringify(requirements.componentProps, null, 2)}

Business Context:
- Website type: ${nluResult.websiteType}
- Business category: ${nluResult.businessCategory}

Return the complete architecture plan as valid JSON matching the structure in the system prompt.`;
  }

  private parseArchitecturePlan(aiResponse: string): ArchitecturePlan {
    try {
      // First, try to extract JSON from markdown code blocks
      let jsonStr = aiResponse.trim();
      
      // Remove markdown code blocks if present
      if (jsonStr.includes('```json')) {
        const parts = jsonStr.split('```json');
        if (parts.length > 1) {
          jsonStr = parts[1].split('```')[0].trim();
        }
      } else if (jsonStr.includes('```')) {
        const parts = jsonStr.split('```');
        if (parts.length >= 2) {
          jsonStr = parts[1].split('```')[0].trim();
        }
      }
      
      // Try to find the outermost JSON object
      const firstBrace = jsonStr.indexOf('{');
      const lastBrace = jsonStr.lastIndexOf('}');
      
      if (firstBrace === -1 || lastBrace === -1) {
        console.error('   ❌ No JSON object found in response');
        console.error('   📄 Response preview:', aiResponse.substring(0, 200));
        throw new Error('No JSON object found in AI response');
      }
      
      jsonStr = jsonStr.substring(firstBrace, lastBrace + 1);
      
      console.log('   🔍 Parsing JSON response...');
      console.log('   📏 JSON length:', jsonStr.length, 'characters');
      
      let parsed;
      try {
        parsed = JSON.parse(jsonStr);
      } catch (parseError) {
        console.error('   ❌ JSON Parse Error:', parseError);
        
        // Try to fix common JSON errors
        console.log('   🔧 Attempting to clean JSON...');
        
        // Remove trailing commas
        jsonStr = jsonStr.replace(/,(\s*[}\]])/g, '$1');
        
        // Remove comments
        jsonStr = jsonStr.replace(/\/\*[\s\S]*?\*\//g, '');
        jsonStr = jsonStr.replace(/\/\/.*/g, '');
        
        // Try parsing again
        try {
          parsed = JSON.parse(jsonStr);
          console.log('   ✅ JSON cleaned and parsed successfully');
        } catch (secondError) {
          console.error('   ❌ Still failed after cleaning');
          console.error('   📍 First 500 chars of JSON:', jsonStr.substring(0, 500));
          console.error('   📍 Last 500 chars of JSON:', jsonStr.substring(jsonStr.length - 500));
          throw secondError;
        }
      }

      // Validate and provide defaults
      if (!parsed.filesToGenerate || !Array.isArray(parsed.filesToGenerate)) {
        console.warn('   ⚠️ Missing filesToGenerate, using defaults');
        parsed.filesToGenerate = this.getDefaultFiles();
      }

      if (parsed.filesToGenerate.length !== 7) {
        console.warn(`   ⚠️ Expected 7 files, got ${parsed.filesToGenerate.length}`);
      }

      return {
        filesToGenerate: parsed.filesToGenerate || this.getDefaultFiles(),
        themeIntegration: parsed.themeIntegration || {
          cssVariablesByCategory: {
            colors: [],
            typography: [],
            spacing: [],
            borders: [],
            shadows: [],
            animations: [],
            transitions: [],
            components: [],
            zIndex: [],
          },
          totalVariables: 0,
          generationStrategy: 'requirements-driven',
        },
        componentHierarchy: parsed.componentHierarchy || {},
        generationStrategy: parsed.generationStrategy || 'requirements-first',
        estimatedTokens: parsed.estimatedTokens || 15000,
      };
    } catch (error) {
      console.error('   ❌ Failed to parse architecture plan');
      console.error('   📄 AI Response length:', aiResponse.length);
      throw new Error(`Failed to parse architecture plan: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private getDefaultFiles(): FileToGenerate[] {
    return [
      {
        path: 'src/app/theme.css',
        purpose: 'Theme CSS variables',
        priority: 1,
        dependencies: [],
        componentPattern: 'css-variables',
        themeVars: [],
      },
      {
        path: 'src/views/HeroView.tsx',
        purpose: 'Hero component',
        priority: 2,
        dependencies: ['theme.css'],
        componentPattern: 'Hero',
        themeVars: [],
      },
      {
        path: 'src/views/FeaturedCategoriesView.tsx',
        purpose: 'Featured categories',
        priority: 3,
        dependencies: ['theme.css'],
        componentPattern: 'FeaturedCategories',
        themeVars: [],
      },
      {
        path: 'src/views/ExploreCategoriesView.tsx',
        purpose: 'Explore categories',
        priority: 4,
        dependencies: ['theme.css'],
        componentPattern: 'ExploreCategories',
        themeVars: [],
      },
      {
        path: 'src/views/TopSellingProductsView.tsx',
        purpose: 'Top selling products',
        priority: 5,
        dependencies: ['theme.css'],
        componentPattern: 'TopSellingProducts',
        themeVars: [],
      },
      {
        path: 'src/views/CustomSectionView.tsx',
        purpose: 'Custom section',
        priority: 6,
        dependencies: ['theme.css'],
        componentPattern: 'CustomSection',
        themeVars: [],
      },
      {
        path: 'src/views/FooterView.tsx',
        purpose: 'Footer component',
        priority: 7,
        dependencies: ['theme.css'],
        componentPattern: 'Footer',
        themeVars: [],
      },
    ];
  }
}

export default ImprovedArchitecturePhase;