// src/services/pipeline/core/phaseManager.ts
// Phase Execution Manager - Runs phases safely with error handling

import { PhaseOutput } from './pipelineTypes';

/**
 * PhaseManager - Safely execute pipeline phases
 * 
 * Responsibilities:
 * - Run phases with try-catch
 * - Log phase execution
 * - Handle phase failures gracefully
 * - Track timing and metrics
 */
export class PhaseManager {
  private executionLog: PhaseExecutionLog[] = [];

  /**
   * Execute a single phase safely
   */
  async executePhase<T>(
    phaseName: string,
    phaseFunction: (input: any) => Promise<PhaseOutput<T>>,
    input: any
  ): Promise<PhaseOutput<T>> {
    const startTime = Date.now();

    console.log(`\n▶️  Executing Phase: ${phaseName}`);

    try {
      // Execute the phase
      const result = await phaseFunction(input);

      const duration = Date.now() - startTime;

      // Log execution
      this.logExecution({
        phase: phaseName,
        success: result.success,
        duration,
        error: result.error,
      });

      if (result.success) {
        console.log(`✅ Phase ${phaseName} completed in ${duration}ms`);
      } else {
        console.warn(`⚠️  Phase ${phaseName} failed: ${result.error}`);
      }

      return result;

    } catch (error) {
      const duration = Date.now() - startTime;
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';

      console.error(`❌ Phase ${phaseName} crashed: ${errorMessage}`);

      // Log failure
      this.logExecution({
        phase: phaseName,
        success: false,
        duration,
        error: errorMessage,
      });

      // Return failed result
      return {
        success: false,
        error: errorMessage,
        metadata: { duration },
      };
    }
  }

  /**
   * Log phase execution for debugging
   */
  private logExecution(log: PhaseExecutionLog): void {
    this.executionLog.push(log);
  }

  /**
   * Get execution log
   */
  getExecutionLog(): PhaseExecutionLog[] {
    return [...this.executionLog];
  }

  /**
   * Clear execution log
   */
  clearLog(): void {
    this.executionLog = [];
  }

  /**
   * Get execution summary
   */
  getSummary(): {
    totalPhases: number;
    successfulPhases: number;
    failedPhases: number;
    totalDuration: number;
  } {
    return {
      totalPhases: this.executionLog.length,
      successfulPhases: this.executionLog.filter(log => log.success).length,
      failedPhases: this.executionLog.filter(log => !log.success).length,
      totalDuration: this.executionLog.reduce((sum, log) => sum + log.duration, 0),
    };
  }
}

interface PhaseExecutionLog {
  phase: string;
  success: boolean;
  duration: number;
  error?: string;
}

export default PhaseManager;