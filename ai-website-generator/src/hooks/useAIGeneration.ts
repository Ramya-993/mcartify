// src/hooks/useAIGeneration.ts
// Hook for AI-powered website generation using the COMPLETE AI Pipeline
// 🎯 UPDATED: Uses complete orchestrator with all 9 phases (static imports + dynamic design)

import { useState, useCallback } from 'react';
// ✅ UPDATED: Import the COMPLETE orchestrator with all phases
import CompletePipelineOrchestrator from '../services/pipeline/core/pipelineOrchestrator-COMPLETE';
import { AIResponse, GeneratedFile } from '../types/ai.types';
import { ChatMessage } from '../types/chat.types';

interface UseAIGenerationResult {
  isGenerating: boolean;
  error: string | null;
  generatedFiles: GeneratedFile[];
  generateWebsite: (prompt: string, history: ChatMessage[], existingFiles?: GeneratedFile[]) => Promise<AIResponse | null>;
  clearError: () => void;
}

export function useAIGeneration(): UseAIGenerationResult {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedFiles, setGeneratedFiles] = useState<GeneratedFile[]>([]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const generateWebsite = useCallback(
    async (prompt: string, history: ChatMessage[], existingFiles: GeneratedFile[] = []): Promise<AIResponse | null> => {
      console.log('🚀 useAIGeneration.generateWebsite called');
      console.log('📝 Prompt:', prompt);
      console.log('💬 History:', history.length, 'messages');
      console.log('📂 Existing files:', existingFiles.length);
      console.log('🎯 Using COMPLETE Pipeline (9 phases with design intelligence)');

      setIsGenerating(true);
      setError(null);

      try {
        // Validate API key
        const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
        if (!apiKey) {
          throw new Error(
            'OpenAI API key is not configured. Please add VITE_OPENAI_API_KEY to your .env file'
          );
        }

        console.log('✅ API key found');
        console.log('🎯 Starting COMPLETE AI Pipeline (Static Imports + Dynamic Design)...\n');

        // ✅ Create instance of CompletePipelineOrchestrator
        const orchestrator = new CompletePipelineOrchestrator(apiKey);

        // ============================================
        // RUN COMPLETE AI PIPELINE
        // All 9 Phases:
        // 0: Context, 1: NLU, 2: Requirements, 3: Context Selection,
        // 4: Model Orchestration, 5: Architecture, 7: Reasoning,
        // 9: Code Generation, 15: Memory
        // ============================================
        const pipelineResult = await orchestrator.runCompletePipeline(prompt);

        if (!pipelineResult.success) {
          throw new Error(pipelineResult.error || 'Pipeline execution failed');
        }

        console.log('\n✨ COMPLETE AI Pipeline finished successfully!');
        console.log('📊 Pipeline Result:', pipelineResult);
        console.log('📄 Files generated:', pipelineResult.allFiles?.length || 0);
        console.log('⏱️  Total time:', (pipelineResult.metadata?.totalDuration || 0) / 1000, 'seconds');
        console.log('🎯 Total tokens:', pipelineResult.metadata?.tokensUsed || 0);

        // ✅ Convert pipeline result to AIResponse format
        const response: AIResponse = {
          explanation: pipelineResult.summary || 'Website generated with complete design intelligence!',
          files: pipelineResult.allFiles || [],
          metadata: {
            duration: pipelineResult.metadata?.totalDuration || 0,
            tokensUsed: pipelineResult.metadata?.tokensUsed || 0,
            breakdown: pipelineResult.breakdown,
          },
        };

        // Update state
        setGeneratedFiles(response.files);
        setIsGenerating(false);
        
        return response;

      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
        console.error('💥 AI Generation Error:', errorMessage);
        console.error('Full error:', err);
        
        setError(errorMessage);
        setIsGenerating(false);
        setGeneratedFiles([]);
        
        return null;
      }
    },
    []
  );

  return {
    isGenerating,
    error,
    generatedFiles,
    generateWebsite,
    clearError,
  };
}

export default useAIGeneration;