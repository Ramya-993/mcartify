// src/services/pipeline/phases/04-modelOrchestration-UPDATED.ts
// Phase 4: Model Orchestration (AI-Powered Routing)
// 🎯 UPDATED: Knows imports are static, chooses model for design logic generation
// 100% AI-driven - Intelligently routes to fast or powerful models

import {
  PhaseInput,
  PhaseOutput,
  ModelDecision,
  TaskComplexity,
} from '../core/pipelineTypes';

const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

export class ModelOrchestrationPhase {
  private apiKey: string;
  private powerfulModel: string = 'gpt-4o';      // ✅ FIXED: gpt-4o is more powerful
  private fastModel: string = 'gpt-4o-mini';     // ✅ FIXED: gpt-4o-mini is faster/cheaper

  private readonly PRICING = {
    'gpt-4o': 5.0,           // $5 per 1M tokens (powerful model)
    'gpt-4o-mini': 0.15,     // $0.15 per 1M tokens (fast/cheap model)
  };

  constructor(apiKey?: string) {
    this.apiKey = apiKey || OPENAI_API_KEY || '';
  }

  async execute(input: PhaseInput): Promise<PhaseOutput<ModelDecision>> {
    console.log('🎯 Phase 4: Model Orchestration (UPDATED)');
    console.log('   📌 Choosing model for DESIGN LOGIC generation (imports are static)');

    const startTime = Date.now();

    if (!this.apiKey) {
      console.warn('   ⚠️  No API key, defaulting to powerful model');
      return {
        success: true,
        data: {
          selectedModel: 'powerful',
          reason: 'No API key available, using powerful model to be safe',
          estimatedCost: 0.05,
          taskComplexity: 'complex',
        },
        metadata: { duration: Date.now() - startTime },
      };
    }

    try {
      const complexity = await this.analyzeComplexity(input);
      const decision = this.makeModelDecision(complexity, input);

      console.log(`   ✅ Design complexity: ${decision.taskComplexity}`);
      console.log(`   ✅ Selected model: ${decision.selectedModel} (${this.getModelName(decision.selectedModel)})`);
      console.log(`   ✅ Estimated cost: $${decision.estimatedCost.toFixed(4)}`);
      console.log(`   ✅ Reason: ${decision.reason}`);

      return {
        success: true,
        data: decision,
        metadata: {
          duration: Date.now() - startTime,
          model: this.fastModel,
        },
      };
    } catch (error) {
      console.error('   ❌ Model orchestration failed:', error);
      
      // Fallback: use powerful model to be safe
      return {
        success: true,
        data: {
          selectedModel: 'powerful',
          reason: 'Analysis failed, using powerful model to ensure quality',
          estimatedCost: 0.05,
          taskComplexity: 'complex',
        },
        metadata: {
          duration: Date.now() - startTime,
        },
      };
    }
  }

  private async analyzeComplexity(input: PhaseInput): Promise<TaskComplexity> {
    const systemPrompt = this.buildComplexitySystemPrompt();
    const userPrompt = this.buildComplexityUserPrompt(input);

    console.log('   🔍 Analyzing design complexity with AI...');

    const response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.fastModel,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.2,
        max_tokens: 200,
      }),
    });

    if (!response.ok) {
      throw new Error(`AI API failed: ${response.status}`);
    }

    const data = await response.json();
    const aiResponse = data.choices[0].message.content.toLowerCase();

    // Parse complexity from AI response
    if (aiResponse.includes('simple')) return 'simple';
    if (aiResponse.includes('moderate')) return 'moderate';
    return 'complex';
  }

  private buildComplexitySystemPrompt(): string {
    return `You are a design complexity analyzer for component generation.

🎯 CRITICAL UNDERSTANDING:
- Component IMPORTS are STATIC (hardcoded, never analyzed)
- Analyze complexity of DESIGN LOGIC generation only
- Consider: theme customization, layout complexity, animation needs

Classify tasks as: SIMPLE, MODERATE, or COMPLEX

SIMPLE (use fast, cheap model):
- Basic color changes
- Simple typography adjustments
- Standard layouts (no custom positioning)
- Minimal styling customization
- Default component behavior
- No animations or transitions
Examples:
- "Make it blue and white"
- "Use bigger fonts"
- "Standard ecommerce layout"

MODERATE (use fast model with care):
- Custom color palettes (3-5 colors)
- Typography system (2-3 fonts, weights)
- Layout customization (spacing, alignment)
- Moderate styling (shadows, borders)
- Basic animations (fade, scale)
- Standard component patterns
Examples:
- "Athletic shoe store with bold orange theme"
- "Modern tech store with clean design"
- "Grocery store with fresh green colors"

COMPLEX (use powerful, expensive model):
- Complete design system (10+ colors, all states)
- Advanced typography (multiple families, custom scales)
- Complex layouts (grid systems, custom positioning)
- Rich visual effects (gradients, patterns, advanced animations)
- Custom component behavior (unique interactions)
- High-end design (luxury, premium feel)
Examples:
- "Luxury jewelry store with elegant gold accents, serif typography, and sophisticated animations"
- "Premium fashion brand with custom grid layout and advanced visual effects"
- "High-end restaurant with artistic design and complex interactions"

ANALYZE THE DESIGN COMPLEXITY:
- How many colors/fonts? (3-5 = moderate, 10+ = complex)
- How custom is the layout? (standard = simple, custom = moderate, unique = complex)
- What visual effects? (none = simple, basic = moderate, advanced = complex)
- What animations? (none = simple, basic = moderate, complex = complex)

Return ONLY one word: "simple", "moderate", or "complex"
Focus on DESIGN COMPLEXITY, not import complexity (imports are static).`;
  }

  private buildComplexityUserPrompt(input: PhaseInput): string {
    const { nluResult } = input;

    return `Classify this DESIGN task's complexity:

User request: "${input.userPrompt}"

NLU Analysis:
- Business type: ${nluResult?.websiteType}
- Style: ${nluResult?.theme?.style}
- Mood: ${nluResult?.theme?.mood}
- Typography: ${nluResult?.theme?.typography?.personality}

Context:
- ${input.existingFiles.length > 0 ? `Existing project with ${input.existingFiles.length} files` : 'Building from scratch'}
- ${input.conversationHistory.length === 0 ? 'First message' : 'Follow-up message'}

Analyze the DESIGN COMPLEXITY (not import complexity):
- Color palette richness
- Typography system complexity
- Layout customization level
- Visual effects sophistication
- Animation requirements

Return ONLY: simple, moderate, or complex`;
  }

  private makeModelDecision(complexity: TaskComplexity, input: PhaseInput): ModelDecision {
    const estimatedTokens = this.estimateTokens(input, complexity);

    let selectedModel: 'fast' | 'powerful';
    let reason: string;

    switch (complexity) {
      case 'simple':
        selectedModel = 'fast';
        reason = 'Simple design - fast model handles basic theming well';
        break;
      
      case 'moderate':
        selectedModel = 'fast';
        reason = 'Moderate design complexity - fast model can handle standard patterns';
        break;
      
      case 'complex':
        selectedModel = 'powerful';
        reason = 'Complex design system - powerful model ensures quality and sophistication';
        break;
    }

    const modelPrice = selectedModel === 'fast'
      ? this.PRICING['gpt-4o-mini']    // ✅ FIXED: fast = gpt-4o-mini = $0.15
      : this.PRICING['gpt-4o'];        // ✅ FIXED: powerful = gpt-4o = $5.00
    
    const estimatedCost = (estimatedTokens / 1000000) * modelPrice;

    return {
      selectedModel,
      reason,
      estimatedCost,
      taskComplexity: complexity,
    };
  }

  private estimateTokens(input: PhaseInput, complexity: TaskComplexity): number {
    const baseTokens = {
      simple: 800,      // Simple theming
      moderate: 2000,   // Standard design system
      complex: 5000,    // Sophisticated design
    };

    // Design context (requirements, theme)
    const designTokens = (input.nluResult?.functionalRequirements?.length || 0) * 100;

    return baseTokens[complexity] + designTokens;
  }

  private getModelName(model: 'fast' | 'powerful'): string {
    return model === 'fast' ? this.fastModel : this.powerfulModel;
  }

  getSelectedModelString(decision: ModelDecision): string {
    return decision.selectedModel === 'fast'
      ? this.fastModel
      : this.powerfulModel;
  }
}

export default ModelOrchestrationPhase;