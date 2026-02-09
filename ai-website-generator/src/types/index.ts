// src/types/index.ts

// Chat types
export type {
  ChatMessage,
  Theme,
  ChatState,
  SendMessageOptions,
} from './chat.types';

// Project types
export type {
  Project,
  ProjectState,
  CreateProjectInput,
  UpdateProjectInput,
} from './project.types';

// AI types
export type {
  GeneratedFile,
  AIResponse,
  AIGenerationOptions,
  AIError,
  ValidationError,
  ValidationResult,
} from './ai.types';

// Website types
export type {
  Product,
  Category,
  CartItem,
  Testimonial,
  BannerSlide,
  HeroSection,
  FooterSection,
  NavLink,
  WebsiteConfig,
  ComponentType,
  DynamicSection,
} from './website.types';

// Theme types
export type {
  ThemeColors,
  ThemeTypography,
  ThemeSpacing,
  ThemePreset,
  CustomTheme,
  ThemeMode,
  ThemeConfig,
} from './theme.types';