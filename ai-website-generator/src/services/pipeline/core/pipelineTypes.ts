// src/services/pipeline/core/pipelineTypes.ts
// Complete type definitions for the AI pipeline

export interface PhaseInput {
  userPrompt: string;
  conversationHistory: ConversationMessage[];
  existingFiles: GeneratedFile[];
  config?: PipelineConfig;
  
  // Results from previous phases
  projectContext?: ProjectContextResult;
  nluResult?: NLUResult;
  requirements?: RequirementsResult;
  contextSelection?: ContextSelection;
  modelDecision?: ModelDecision;
  architecturePlan?: ArchitecturePlan;
  reasoningResult?: ReasoningResult;
}

export interface PhaseOutput<T> {
  success: boolean;
  data?: T;
  error?: string;
  metadata: {
    duration: number;
    model?: string;
    tokensUsed?: number;
    [key: string]: any;
  };
}

export interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface GeneratedFile {
  path: string;
  content: string;
  language: string;
}

export interface PipelineConfig {
  enableAutoFix?: boolean;
  maxTokens?: number;
  temperature?: number;
}

// Phase 0: Project Context
export interface ProjectContextResult {
  config: ProjectConfig;
  techStackPrompt: string;
  projectStructurePrompt: string;
  completeContext: string;
  shadcnComponentsInfo: string;
  availableDependencies: Record<string, string>;
  availableDevDependencies: Record<string, string>;
}

export interface ProjectConfig {
  techStack: {
    framework: string;
    version: string;
    typescript: boolean;
    uiLibrary: string;
    styling: string;
    iconLibrary: string;
    stateManagement: string;
    dataFetching: string;
    hasRedux?: boolean;
    hasReactQuery?: boolean;
    hasFramerMotion?: boolean;
    hasZod?: boolean;
    hasRazorpay?: boolean;
  };
  projectStructure: {
    appDir: string;
    componentsDir: string;
    uiComponentsDir: string;
    libDir: string;
    hooksDir: string;
  };
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
  pathAliases: Record<string, string>;
}

// Phase 1: NLU
export interface NLUResult {
  websiteType: 'ecommerce' | 'blog' | 'portfolio' | 'corporate' | 'saas';
  layoutPattern: 'hero-featured-grid' | 'carousel-sections' | 'masonry-dynamic' | 'minimal-centered';
  theme: {
    style: 'modern' | 'bold' | 'elegant' | 'minimal' | 'playful';
    mood: 'energetic' | 'calm' | 'professional' | 'luxurious' | 'friendly';
    colorScheme?: {
      primary?: { intent: string; usage: string };
      secondary?: { intent: string; usage: string };
      background?: { intent: string; usage: string };
      accent?: { intent: string; usage: string };
    };
    typography?: {
      personality: string;
      headingStyle: string;
      bodyStyle: string;
      hierarchy: string;
    };
    spacing?: {
      density: 'comfortable' | 'compact' | 'spacious';
      rhythm: 'consistent' | 'varied' | 'dynamic';
      sectionPadding: string;
    };
  };
  componentsNeeded: string[];
  layoutBehavior?: {
    heroStyle?: string;
    productDisplay?: string;
    categoryLayout?: string;
    sectionOrder?: string[];
  };
  interactionPatterns?: {
    animations?: string;
    hover?: string;
    navigation?: string;
    responsive?: string;
  };
  visualElements?: {
    shadows?: string;
    borders?: string;
    corners?: string;
    imageStyle?: string;
  };
}

// Phase 2: Requirements
export interface RequirementsResult {
  functionalRequirements: string[];
  nonFunctionalRequirements: string[];
  technicalConstraints: string[];
  dependencies: string[];
  estimatedComplexity: 'simple' | 'moderate' | 'complex';
}

// Phase 3: Context Selection (✅ ENHANCED)
export interface ContextSelection {
  relevantFiles: FileWithScore[];
  totalFiles: number;
  selectedCount: number;
  contextSize: number;
  reason: string;
  typeExtractedCount?: number;  // ✅ NEW: Number of files that had types extracted
  tokensSaved?: number;          // ✅ NEW: Approximate tokens saved through extraction
}

export interface FileWithScore {
  file: GeneratedFile;
  relevanceScore: number;
  reason: string;
}

// Phase 4: Model Orchestration
export interface ModelDecision {
  selectedModel: 'fast' | 'powerful';
  reason: string;
  estimatedCost: number;
  taskComplexity: TaskComplexity;
}

export type TaskComplexity = 'simple' | 'moderate' | 'complex';

// Phase 5: Architecture
export interface ArchitecturePlan {
  filesToGenerate: FileSpec[];
  filesToModify: FileModification[];
  dependencies: string[];
  generationStrategy: 'theme-first' | 'component-first' | 'parallel';
  componentHierarchy?: Record<string, string[]>;
  themeIntegration?: {
    cssVariables?: string[];
    oklchColors?: boolean;
    responsiveBreakpoints?: string[];
    componentSpecificVars?: string[];
  };
}

export interface FileSpec {
  path: string;
  purpose: string;
  priority: number;
  dependencies: string[];
  componentPattern?: string;
  themeVars?: string[];
}

export interface FileModification {
  path: string;
  modificationType: 'update' | 'replace' | 'extend';
  reason: string;
}

// Phase 7: Reasoning
export interface ReasoningResult {
  steps: ReasoningStep[];
  themeVariables?: ThemeVariable[];
  componentLogic?: ComponentLogic[];
  interactionPatterns?: InteractionPattern[];
  layoutFlow?: {
    order?: string[];
    spacing?: string;
    container?: string;
  };
}

export interface ReasoningStep {
  step: number;
  action: string;
  reasoning: string;
  implementation: string;
  dependencies: string[];
  validation: string;
}

export interface ThemeVariable {
  name: string;
  value: string;
  category: 'color' | 'typography' | 'spacing' | 'shadow' | 'radius';
  usage: string;
  responsive: boolean;
  breakpoints?: Record<string, string>;
}

export interface ComponentLogic {
  component: string;
  pattern: string;
  structure: Record<string, string>;
  stateManagement: any;
  props: Record<string, any>;
  themeVars: string[];
  responsiveBehavior: string;
}

export interface InteractionPattern {
  pattern: string;
  trigger: string;
  behavior: string;
  animation: string;
}

// Phase 9: Code Generation
export interface CodeGenerationResult {
  generatedFiles: GeneratedFile[];
  generationTime: number;
}

// Phase 15: Context Memory
export interface ConversationMemory {
  sessionId: string;
  messages: ConversationMessage[];
  generatedFiles: GeneratedFile[];
  decisions: DecisionLog[];
  timestamp: Date;
}

export interface DecisionLog {
  phase: string;
  decision: string;
  reason: string;
  timestamp: Date;
}

// Phase 16: Error Detection
export interface ErrorDetectionResult {
  errors: DetectedError[];
  warnings: string[];
  suggestions: string[];
  autoFixed: boolean;
  fixedCount: number;
  fixedFiles?: GeneratedFile[];
}

export interface DetectedError {
  type: string;
  file: string;
  line?: number;
  message: string;
  code?: string;
  fix?: ErrorFix;
}

export interface ErrorFix {
  type: string;
  description: string;
  oldCode: string;
  newCode: string;
  confidence: number;
}

// ============================================
// ✅ NEW: Pipeline Input/Output Types
// ============================================

export interface PipelineInput {
  userPrompt: string;
  conversationHistory: ConversationMessage[];
  existingFiles: GeneratedFile[];
  config: PipelineConfiguration;
  
  // Phase results (filled as pipeline progresses)
  projectContext?: ProjectContextResult;
  nluResult?: NLUResult;
  requirements?: RequirementsResult;
  contextSelection?: ContextSelection;
  modelDecision?: ModelDecision;
  architecturePlan?: ArchitecturePlan;
  reasoningResult?: ReasoningResult;
}

export interface PipelineConfiguration {
  enableNLU: boolean;
  enableRequirements: boolean;
  enableContextSelection: boolean;
  enableModelOrchestration: boolean;
  enableArchitecture: boolean;
  enableReasoning: boolean;
  enableCodeGeneration: boolean;
  enableErrorDetection: boolean;
  enableMemory: boolean;
  enableAutoFix: boolean;
}

export interface PipelineOutput {
  success: boolean;
  data?: any;
  error?: string;
  metadata: {
    duration: number;
    phasesExecuted: number;
    [key: string]: any;
  };
}

export interface AIResponse {
  explanation: string;
  files: GeneratedFile[];
  dependencies: string[];
  theme: {
    name: string;
    primaryColor: string;
    secondaryColor: string;
  };
  metadata: {
    duration: number;
    phasesExecuted: number;
    insights: any;
  };
}