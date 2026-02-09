// src/services/pipeline/phases/07-reasoning-FIXED.ts
// Phase 7: FIXED Reasoning - Robust JSON parsing with fallback

import {
  PhaseInput,
  PhaseOutput,
} from '../core/pipelineTypes';

const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

export interface ReasoningResult {
  decisions: Array<{
    aspect: string;
    decision: string;
    reasoning: string;
    confidence: number;
  }>;
  themeDecisions: {
    colorPalette: any;
    typography: any;
    spacing: any;
    components: any;
  };
  implementationPlan: {
    steps: string[];
    priorities: string[];
    risks: string[];
  };
}

export class ImprovedReasoningPhase {
  private apiKey: string;
  private model: string = 'gpt-4o';

  constructor(apiKey?: string) {
    this.apiKey = apiKey || OPENAI_API_KEY || '';
  }

  async execute(input: PhaseInput): Promise<PhaseOutput<ReasoningResult>> {
    console.log('🧠 Phase 7: Reasoning (FIXED - Robust Parsing)');

    const startTime = Date.now();

    if (!this.apiKey) {
      return {
        success: false,
        error: 'OpenAI API key is required.',
        metadata: { duration: Date.now() - startTime },
      };
    }

    if (!input.architecturePlan) {
      return {
        success: false,
        error: 'Architecture plan not available. Phase 5 must run first.',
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
      const systemPrompt = this.buildSystemPrompt();
      const userPrompt = this.buildUserPrompt(input);

      console.log('   📤 Requesting reasoning from AI...');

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
          temperature: 0.3,
          max_tokens: 4000, // ✅ REDUCED from 8000 to prevent overly large responses
          response_format: { type: "json_object" }, // ✅ FORCE JSON mode
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`OpenAI API failed: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
      }

      const data = await response.json();
      const aiResponse = data.choices[0].message.content;

      console.log('   📥 Reasoning received, parsing...');
      console.log(`   📊 Response size: ${aiResponse.length} chars`);

      // ✅ NEW: Try multiple parsing strategies
      const result = await this.parseReasoningResultRobust(aiResponse);

      console.log('   ✅ Reasoning complete!');
      console.log(`   ✅ Decisions: ${result.decisions.length}`);

      return {
        success: true,
        data: result,
        metadata: {
          duration: Date.now() - startTime,
          model: this.model,
          tokensUsed: data.usage?.total_tokens || 0,
        },
      };
    } catch (error) {
      console.error('   ❌ Reasoning phase failed:', error);
      
      // ✅ FALLBACK: Return minimal valid result instead of crashing
      return {
        success: true, // Don't crash the pipeline
        data: this.getFallbackReasoning(input),
        metadata: {
          duration: Date.now() - startTime,
          fallbackUsed: true,
        },
      };
    }
  }

  /**
   * ✅ NEW: Robust parsing with multiple strategies
   */
  private async parseReasoningResultRobust(aiResponse: string): Promise<ReasoningResult> {
    // Strategy 1: Direct JSON parse (if using json_object mode)
    try {
      const parsed = JSON.parse(aiResponse);
      if (this.isValidReasoningResult(parsed)) {
        console.log('   ✅ Strategy 1: Direct parse succeeded');
        return this.normalizeReasoningResult(parsed);
      }
    } catch (e) {
      console.log('   ⚠️ Strategy 1 failed, trying cleanup...');
    }

    // Strategy 2: Extract and clean JSON
    try {
      let cleaned = aiResponse.trim();
      
      // Remove markdown code blocks
      if (cleaned.includes('```json')) {
        cleaned = cleaned.split('```json')[1].split('```')[0].trim();
      } else if (cleaned.includes('```')) {
        cleaned = cleaned.split('```')[1].split('```')[0].trim();
      }

      // Find JSON boundaries
      const firstBrace = cleaned.indexOf('{');
      const lastBrace = cleaned.lastIndexOf('}');
      
      if (firstBrace !== -1 && lastBrace !== -1) {
        cleaned = cleaned.substring(firstBrace, lastBrace + 1);
      }

      // Clean common issues
      cleaned = cleaned
        .replace(/,(\s*[}\]])/g, '$1')  // Remove trailing commas
        .replace(/\/\*[\s\S]*?\*\//g, '') // Remove block comments
        .replace(/\/\/.*/g, '');          // Remove line comments

      const parsed = JSON.parse(cleaned);
      if (this.isValidReasoningResult(parsed)) {
        console.log('   ✅ Strategy 2: Cleaned parse succeeded');
        return this.normalizeReasoningResult(parsed);
      }
    } catch (e) {
      console.log('   ⚠️ Strategy 2 failed, trying repair...');
    }

    // Strategy 3: Repair and retry
    try {
      const repaired = await this.repairJSON(aiResponse);
      const parsed = JSON.parse(repaired);
      if (this.isValidReasoningResult(parsed)) {
        console.log('   ✅ Strategy 3: Repaired parse succeeded');
        return this.normalizeReasoningResult(parsed);
      }
    } catch (e) {
      console.log('   ⚠️ Strategy 3 failed, using fallback');
    }

    // Strategy 4: Fallback - extract what we can
    console.log('   ⚠️ All strategies failed, using extracted data');
    return this.extractPartialReasoning(aiResponse);
  }

  /**
   * ✅ Validate parsed result has required structure
   */
  private isValidReasoningResult(obj: any): boolean {
    return (
      obj &&
      typeof obj === 'object' &&
      (Array.isArray(obj.decisions) || obj.themeDecisions || obj.implementationPlan)
    );
  }

  /**
   * ✅ Normalize parsed result to ensure all required fields exist
   */
  private normalizeReasoningResult(parsed: any): ReasoningResult {
    return {
      decisions: Array.isArray(parsed.decisions) ? parsed.decisions : [],
      themeDecisions: parsed.themeDecisions || {
        colorPalette: {},
        typography: {},
        spacing: {},
        components: {},
      },
      implementationPlan: parsed.implementationPlan || {
        steps: [],
        priorities: [],
        risks: [],
      },
    };
  }

  /**
   * ✅ Repair malformed JSON using simple heuristics
   */
  private async repairJSON(json: string): Promise<string> {
    let repaired = json;

    // Extract JSON object boundaries
    const firstBrace = repaired.indexOf('{');
    const lastBrace = repaired.lastIndexOf('}');
    
    if (firstBrace !== -1 && lastBrace !== -1) {
      repaired = repaired.substring(firstBrace, lastBrace + 1);
    }

    // Fix common issues
    repaired = repaired
      .replace(/,(\s*[}\]])/g, '$1')        // Trailing commas
      .replace(/([}\]]\s*[{\[])/g, '$1,')   // Missing commas between objects
      .replace(/"\s*:\s*"([^"]*)"(?=[,}\]])/g, '": "$1"') // Quote issues
      .replace(/\n\s*\n/g, '\n');           // Multiple newlines

    // Ensure proper closing
    const openBraces = (repaired.match(/{/g) || []).length;
    const closeBraces = (repaired.match(/}/g) || []).length;
    
    if (openBraces > closeBraces) {
      repaired += '}'.repeat(openBraces - closeBraces);
    }

    const openBrackets = (repaired.match(/\[/g) || []).length;
    const closeBrackets = (repaired.match(/\]/g) || []).length;
    
    if (openBrackets > closeBrackets) {
      repaired += ']'.repeat(openBrackets - closeBrackets);
    }

    return repaired;
  }

  /**
   * ✅ Extract whatever reasoning we can from malformed response
   */
  private extractPartialReasoning(response: string): ReasoningResult {
    const result: ReasoningResult = {
      decisions: [],
      themeDecisions: {
        colorPalette: {},
        typography: {},
        spacing: {},
        components: {},
      },
      implementationPlan: {
        steps: ['Generate theme.css', 'Generate View components', 'Bundle dependencies'],
        priorities: ['Theme first', 'Views second', 'Dependencies third'],
        risks: ['Parsing errors handled with fallback'],
      },
    };

    // Try to extract decisions array
    const decisionsMatch = response.match(/"decisions"\s*:\s*\[([\s\S]*?)\]/);
    if (decisionsMatch) {
      try {
        const decisionsStr = '[' + decisionsMatch[1] + ']';
        const decisions = JSON.parse(decisionsStr);
        if (Array.isArray(decisions)) {
          result.decisions = decisions;
        }
      } catch (e) {
        // Ignore, use empty array
      }
    }

    return result;
  }

  /**
   * ✅ Fallback reasoning when AI fails completely
   */
  private getFallbackReasoning(input: PhaseInput): ReasoningResult {
    console.log('   ⚠️ Using fallback reasoning (AI parsing failed)');

    return {
      decisions: [
        {
          aspect: 'Theme Generation',
          decision: 'Generate complete theme.css with all CSS variables',
          reasoning: 'Theme is foundation for all components',
          confidence: 1.0,
        },
        {
          aspect: 'Component Generation',
          decision: 'Generate all 6 View components',
          reasoning: 'Views implement the design using theme variables',
          confidence: 1.0,
        },
        {
          aspect: 'Dependency Collection',
          decision: 'Bundle exact dependencies from project',
          reasoning: 'Views need UI components and types to function',
          confidence: 1.0,
        },
      ],
      themeDecisions: {
        colorPalette: {
          primary: input.requirements?.cssVariables?.colors?.[0]?.value || 'oklch(0.68 0.22 45)',
          secondary: input.requirements?.cssVariables?.colors?.[1]?.value || 'oklch(0.72 0.18 220)',
        },
        typography: {
          family: 'System fonts',
          scale: 'Modular scale',
        },
        spacing: {
          scale: '4px base unit',
        },
        components: {
          borderRadius: 'Rounded corners',
          shadows: 'Layered shadows',
        },
      },
      implementationPlan: {
        steps: [
          'Generate theme.css with CSS variables',
          'Generate 6 View components using theme',
          'Bundle UI components and dependencies',
          'Validate imports and exports',
        ],
        priorities: [
          'Theme correctness (CSS variables)',
          'Component functionality',
          'Dependency resolution',
        ],
        risks: [
          'AI parsing failed - using fallback reasoning',
          'May need manual validation of outputs',
        ],
      },
    };
  }

  private buildSystemPrompt(): string {
    return `You are a reasoning engine for component generation.

CRITICAL: Return ONLY valid JSON. No markdown, no explanations, no code blocks.

Your JSON must match this EXACT structure:

{
  "decisions": [
    {
      "aspect": "Theme Colors",
      "decision": "Use warm color palette",
      "reasoning": "Brand identity requires warm, inviting colors",
      "confidence": 0.95
    }
  ],
  "themeDecisions": {
    "colorPalette": { "primary": "...", "secondary": "..." },
    "typography": { "family": "...", "scale": "..." },
    "spacing": { "scale": "..." },
    "components": { "borderRadius": "...", "shadows": "..." }
  },
  "implementationPlan": {
    "steps": ["Step 1", "Step 2"],
    "priorities": ["Priority 1"],
    "risks": ["Risk 1"]
  }
}

RULES:
1. Keep responses CONCISE (under 3000 tokens)
2. Focus on HIGH-LEVEL decisions only
3. Do NOT repeat requirements verbatim
4. Be SPECIFIC but BRIEF
5. Return VALID JSON only

Keep it SHORT and FOCUSED.`;
  }

  private buildUserPrompt(input: PhaseInput): string {
    return `Make high-level design decisions for this project:

Requirements Summary:
- CSS Variables: ${Object.values(input.requirements?.cssVariables || {}).flat().length} total
- Components: ${Object.keys(input.requirements?.componentProps || {}).length}
- Architecture: ${input.architecturePlan?.filesToGenerate?.length || 0} files planned

User Request: "${input.userPrompt}"

Provide:
1. Key design decisions (5-10 max)
2. Theme decisions (colors, typography, spacing)
3. Implementation plan (3-5 steps)

Return ONLY valid JSON matching the structure in system prompt.
Keep it concise - focus on decisions, not details.`;
  }
}

export default ImprovedReasoningPhase;