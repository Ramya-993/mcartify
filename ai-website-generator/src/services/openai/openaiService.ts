// src/services/openai/openaiService.ts
// UPDATED: Removed hardcoded PromptBuilder, now fully dynamic

import { ChatMessage, AIResponse } from '../../types/ai.types';

const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

export interface AIModelConfig {
  model: string;
  temperature: number;
  max_tokens: number;
}

export class OpenAIService {
  private apiKey: string;
  private modelConfig: AIModelConfig;

  constructor(apiKey?: string, modelConfig?: AIModelConfig) {
    this.apiKey = apiKey || OPENAI_API_KEY || '';
    this.modelConfig = modelConfig || this.getDefaultModelConfig();
  }

  /**
   * Get default model configuration
   */
  private getDefaultModelConfig(): AIModelConfig {
    const model = import.meta.env.VITE_OPENAI_MODEL || 'gpt-4o';
    const temperature = parseFloat(import.meta.env.VITE_OPENAI_TEMPERATURE || '0.7');
    const max_tokens = parseInt(import.meta.env.VITE_OPENAI_MAX_TOKENS || '16384', 10);
    
    return { model, temperature, max_tokens };
  }

  /**
   * Set model configuration dynamically
   */
  setModelConfig(config: Partial<AIModelConfig>): void {
    this.modelConfig = { ...this.modelConfig, ...config };
  }

  /**
   * Get current model configuration
   */
  getModelConfig(): AIModelConfig {
    return { ...this.modelConfig };
  }

  /**
   * Send a prompt to OpenAI and get website generation response
   */
  async generateWebsite(
    userPrompt: string,
    conversationHistory: ChatMessage[],
    systemPrompt?: string
  ): Promise<AIResponse> {
    if (!this.apiKey) {
      throw new Error('OpenAI API key is not configured');
    }

    try {
      console.log('🤖 OpenAI Service: Generating website...');
      console.log('📝 User prompt:', userPrompt.substring(0, 100) + '...');
      console.log('⚙️ Model:', this.modelConfig.model);
      
      const messages = this.buildMessages(
        userPrompt, 
        conversationHistory,
        systemPrompt
      );

      console.log('📡 Calling OpenAI API...');
      const response = await fetch(OPENAI_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.modelConfig.model,
          messages,
          temperature: this.modelConfig.temperature,
          max_tokens: this.modelConfig.max_tokens,
          stream: false,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ API Error:', errorText);
        throw new Error(`OpenAI API request failed (${response.status}): ${errorText}`);
      }

      const data = await response.json();
      const aiMessage = data.choices[0].message.content;

      console.log('✅ OpenAI response received');

      // Parse AI response
      const result = this.parseAIResponse(aiMessage);
      console.log('✅ Files generated:', result.files.length);
      
      return result;

    } catch (error) {
      console.error('❌ OpenAI Service Error:', error);
      throw error;
    }
  }

  /**
   * Build messages array for OpenAI API
   */
  private buildMessages(
    userPrompt: string,
    conversationHistory: ChatMessage[],
    customSystemPrompt?: string
  ): Array<{ role: string; content: string }> {
    // ✅ USE DYNAMIC SYSTEM PROMPT (not hardcoded!)
    const systemPromptContent = customSystemPrompt || this.getDefaultSystemPrompt();
    
    const messages: Array<{ role: string; content: string }> = [
      {
        role: 'system',
        content: systemPromptContent,
      },
    ];

    // Add conversation history (last 5 messages)
    const recentHistory = conversationHistory.slice(-5);
    recentHistory.forEach((msg) => {
      messages.push({
        role: msg.role === 'user' ? 'user' : 'assistant',
        content: msg.content,
      });
    });

    // Add current user prompt
    messages.push({
      role: 'user',
      content: userPrompt,
    });

    return messages;
  }

  /**
   * Dynamic system prompt - NO HARDCODING
   */
  private getDefaultSystemPrompt(): string {
    return `You are an expert full-stack web developer specializing in React, TypeScript, Tailwind CSS, and modern web architecture.

YOUR MISSION:
Generate complete, production-ready web applications based ENTIRELY on user requirements.
You will NOT follow predefined templates. Instead, you analyze each user prompt to understand their exact needs.

DYNAMIC APPROACH:
1. ANALYZE THE PROMPT: What type of website does the user want?
2. PLAN THE ARCHITECTURE: What pages, components, and features are needed?
3. GENERATE CODE: Create complete, working code tailored to their requirements
4. BE FLEXIBLE: Portfolio, blog, e-commerce, dashboard, game - build whatever they ask for

TECH STACK:
- React 18+ with TypeScript
- Tailwind CSS for styling
- React Router v6 (if navigation needed)
- Context API for state management
- Lucide React for icons
- LocalStorage for persistence

RESPONSE FORMAT (MANDATORY):
Return ONLY valid JSON:
{
  "explanation": "Brief description",
  "files": [
    {"path": "src/App.tsx", "content": "complete code", "language": "typescript"}
  ],
  "dependencies": ["react-router-dom", "lucide-react"],
  "theme": {"name": "Modern", "primaryColor": "#3B82F6", "secondaryColor": "#1E40AF"}
}

JSON ESCAPING RULES:
- Backslash: \\ becomes \\\\
- Double quote: " becomes \\"
- Single quote: ' stays as ' (DO NOT ESCAPE)
- Newline: \\n
- Template literals: \\\`Hello \\\${name}\\\`

CODE QUALITY:
✅ 100% complete, working code
✅ No TODOs or placeholders
✅ Proper TypeScript types
✅ Error handling
✅ Responsive design
✅ Production-ready

Remember: Build what the user asks for. Be dynamic and adaptive!`;
  }

  /**
   * Parse AI response
   */
  private parseAIResponse(aiMessage: string): AIResponse {
    try {
      const jsonMatch = aiMessage.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        
        return {
          explanation: parsed.explanation || 'Website generated successfully',
          files: parsed.files || [],
          dependencies: parsed.dependencies || [],
          theme: parsed.theme || {
            name: 'Default',
            primaryColor: '#3B82F6',
            secondaryColor: '#1E40AF',
          },
        };
      }

      throw new Error('No JSON found in AI response');

    } catch (error) {
      console.error('❌ Failed to parse AI response:', error);
      throw new Error('Failed to parse AI response. Please try again.');
    }
  }
}

// Export singleton instance
export const openAIService = new OpenAIService();