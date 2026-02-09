// src/services/pipeline/phases/15-contextMemory.ts
// Phase 15: Context Memory (Conversation Tracking)
// 100% Dynamic - Remembers everything for future iterations

import {
  PhaseInput,
  PhaseOutput,
  ConversationMemory,
  DecisionLog,
} from '../core/pipelineTypes';
import { GeneratedFile } from '../../../types/ai.types';

export class ContextMemoryPhase {
  private readonly STORAGE_KEY = 'ai_pipeline_memory';

  async execute(input: PhaseInput): Promise<PhaseOutput<ConversationMemory>> {
    console.log('💾 Phase 15: Context Memory (Saving conversation state)');

    const startTime = Date.now();

    try {
      const memory: ConversationMemory = {
        sessionId: this.generateSessionId(),
        messages: input.conversationHistory,
        generatedFiles: input.existingFiles,
        decisions: this.extractDecisions(input),
        timestamp: new Date(),
      };

      this.saveMemory(memory);

      console.log('   ✅ Memory saved successfully');
      console.log(`   ✅ Messages: ${memory.messages.length}`);
      console.log(`   ✅ Files: ${memory.generatedFiles.length}`);
      console.log(`   ✅ Decisions: ${memory.decisions.length}`);

      return {
        success: true,
        data: memory,
        metadata: {
          duration: Date.now() - startTime,
        },
      };
    } catch (error) {
      console.error('   ❌ Context memory phase failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Memory save failed',
        metadata: {
          duration: Date.now() - startTime,
        },
      };
    }
  }

  loadMemory(): ConversationMemory | null {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (!stored) return null;

      const memory = JSON.parse(stored);
      memory.timestamp = new Date(memory.timestamp);
      
      return memory;
    } catch (error) {
      console.error('Failed to load memory:', error);
      return null;
    }
  }

  private saveMemory(memory: ConversationMemory): void {
    try {
      const serialized = JSON.stringify(memory);
      localStorage.setItem(this.STORAGE_KEY, serialized);
    } catch (error) {
      console.error('Failed to save memory:', error);
      throw error;
    }
  }

  clearMemory(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    console.log('🗑️  Memory cleared');
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private extractDecisions(input: PhaseInput): DecisionLog[] {
    const decisions: DecisionLog[] = [];

    decisions.push({
      phase: 'user_input',
      decision: `Process request: "${input.userPrompt}"`,
      reason: 'User initiated request',
      timestamp: new Date(),
    });

    return decisions;
  }

  getMemorySummary(): string {
    const memory = this.loadMemory();
    
    if (!memory) {
      return 'No memory found';
    }

    return `
Memory Summary:
- Session: ${memory.sessionId}
- Messages: ${memory.messages.length}
- Files: ${memory.generatedFiles.length}
- Decisions: ${memory.decisions.length}
- Last updated: ${memory.timestamp.toLocaleString()}
    `.trim();
  }

  isMemoryStale(maxAgeHours: number = 24): boolean {
    const memory = this.loadMemory();
    if (!memory) return true;

    const ageMs = Date.now() - memory.timestamp.getTime();
    const ageHours = ageMs / (1000 * 60 * 60);

    return ageHours > maxAgeHours;
  }
}

export default ContextMemoryPhase;