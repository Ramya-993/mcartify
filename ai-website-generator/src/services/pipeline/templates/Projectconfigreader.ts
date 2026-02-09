// src/services/pipeline/templates/projectConfigReader.ts
// Reads REAL config files from /templates folder
// Provides unified access to project configuration

import packageJson from './config/package.json';
import tsconfig from './config/tsconfig.json';
import componentsConfig from './config/components.json';

export interface ProjectConfig {
  // Package.json data
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
  scripts: Record<string, string>;
  
  // TypeScript config
  pathAliases: Record<string, string[]>;
  compilerOptions: any;
  
  // Components config (shadcn)
  uiStyle: string;
  iconLibrary: string;
  tailwindConfig: any;
  componentAliases: Record<string, string>;
  
  // Derived tech stack info
  techStack: TechStackInfo;
  
  // Project structure
  projectStructure: ProjectStructure;
}

export interface TechStackInfo {
  framework: string;
  version: string;
  typescript: boolean;
  styling: string;
  uiLibrary: string;
  stateManagement: string;
  dataFetching: string;
  iconLibrary: string;
  hasRedux: boolean;
  hasReactQuery: boolean;
  hasFramerMotion: boolean;
  hasZod: boolean;
  hasRazorpay: boolean;
}

export interface ProjectStructure {
  appDir: string;
  componentsDir: string;
  uiComponentsDir: string;
  libDir: string;
  hooksDir: string;
}

export class ProjectConfigReader {
  private config: ProjectConfig | null = null;

  /**
   * Load and parse all config files
   */
  async loadConfig(): Promise<ProjectConfig> {
    if (this.config) {
      return this.config;
    }

    console.log('📚 Loading project configuration from templates...');

    // Parse configs
    const pkg = packageJson;
    const ts = tsconfig;
    const comp = componentsConfig;

    // Build unified config
    this.config = {
      // Package.json
      dependencies: pkg.dependencies || {},
      devDependencies: pkg.devDependencies || {},
      scripts: pkg.scripts || {},

      // TypeScript
      pathAliases: ts.compilerOptions?.paths || {},
      compilerOptions: ts.compilerOptions || {},

      // Components (shadcn)
      uiStyle: comp.style || 'new-york',
      iconLibrary: comp.iconLibrary || 'lucide',
      tailwindConfig: comp.tailwind || {},
      componentAliases: comp.aliases || {},

      // Derived info
      techStack: this.extractTechStack(pkg),
      projectStructure: this.extractProjectStructure(comp),
    };

    console.log('✅ Config loaded successfully');
    console.log(`   Framework: ${this.config.techStack.framework} ${this.config.techStack.version}`);
    console.log(`   Dependencies: ${Object.keys(this.config.dependencies).length}`);
    console.log(`   UI Library: ${this.config.techStack.uiLibrary}`);

    return this.config;
  }

  /**
   * Extract tech stack information from package.json
   */
  private extractTechStack(pkg: any): TechStackInfo {
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };

    return {
      framework: 'nextjs',
      version: deps['next']?.replace(/[\^~]/, '') || '15.0.0',
      typescript: !!deps['typescript'],
      styling: 'tailwindcss',
      uiLibrary: 'shadcn/ui',
      stateManagement: deps['@reduxjs/toolkit'] ? 'redux-toolkit' : 'react-context',
      dataFetching: deps['@tanstack/react-query'] ? 'react-query' : 'fetch',
      iconLibrary: 'lucide-react',
      hasRedux: !!deps['@reduxjs/toolkit'],
      hasReactQuery: !!deps['@tanstack/react-query'],
      hasFramerMotion: !!deps['framer-motion'],
      hasZod: !!deps['zod'],
      hasRazorpay: !!deps['razorpay'],
    };
  }

  /**
   * Extract project structure from components.json
   */
  private extractProjectStructure(comp: any): ProjectStructure {
    const aliases = comp.aliases || {};

    return {
      appDir: 'src/app',
      componentsDir: aliases.components?.replace('@/', 'src/') || 'src/components',
      uiComponentsDir: aliases.ui?.replace('@/', 'src/') || 'src/components/ui',
      libDir: aliases.lib?.replace('@/', 'src/') || 'src/lib',
      hooksDir: aliases.hooks?.replace('@/', 'src/') || 'src/hooks',
    };
  }

  /**
   * Get list of available dependencies
   */
  getAvailableDependencies(): string[] {
    if (!this.config) {
      throw new Error('Config not loaded. Call loadConfig() first.');
    }
    return Object.keys(this.config.dependencies);
  }

  /**
   * Get list of available dev dependencies
   */
  getAvailableDevDependencies(): string[] {
    if (!this.config) {
      throw new Error('Config not loaded. Call loadConfig() first.');
    }
    return Object.keys(this.config.devDependencies);
  }

  /**
   * Check if a specific package is available
   */
  hasPackage(packageName: string): boolean {
    if (!this.config) return false;
    return !!(
      this.config.dependencies[packageName] ||
      this.config.devDependencies[packageName]
    );
  }

  /**
   * Get package version
   */
  getPackageVersion(packageName: string): string | null {
    if (!this.config) return null;
    return (
      this.config.dependencies[packageName] ||
      this.config.devDependencies[packageName] ||
      null
    );
  }

  /**
   * Get tech stack as formatted string for AI prompts
   */
  getTechStackPrompt(): string {
    if (!this.config) {
      throw new Error('Config not loaded. Call loadConfig() first.');
    }

    const { techStack } = this.config;

    return `🎯 PROJECT TECH STACK (from your actual package.json):

Framework: ${techStack.framework.toUpperCase()} ${techStack.version}
Language: ${techStack.typescript ? 'TypeScript (strict mode)' : 'JavaScript'}
UI Library: ${techStack.uiLibrary} (${this.config.uiStyle} style)
Styling: ${techStack.styling} (CSS variables enabled)
Icons: ${techStack.iconLibrary}

STATE MANAGEMENT:
${techStack.hasRedux ? '✅ Redux Toolkit (@reduxjs/toolkit ^2.7.0)' : '❌ Redux not available'}
${techStack.hasReactQuery ? '✅ React Query (@tanstack/react-query ^5.75.0)' : '❌ React Query not available'}

AVAILABLE FEATURES:
${techStack.hasFramerMotion ? '✅ Framer Motion (animations)' : '❌ Framer Motion not available'}
${techStack.hasZod ? '✅ Zod (validation)' : '❌ Zod not available'}
${techStack.hasRazorpay ? '✅ Razorpay (payments)' : '❌ Razorpay not available'}

UI COMPONENTS (from shadcn):
✅ All Radix UI components available
✅ Lucide React icons
✅ Tailwind CSS with CSS variables

IMPORT PATHS (from tsconfig.json):
${Object.entries(this.config.pathAliases)
  .map(([alias, paths]) => `- ${alias} → ${paths[0]}`)
  .join('\n')}`;
  }

  /**
   * Get project structure as formatted string for AI prompts
   */
  getProjectStructurePrompt(): string {
    if (!this.config) {
      throw new Error('Config not loaded. Call loadConfig() first.');
    }

    const { projectStructure } = this.config;

    return `📁 PROJECT STRUCTURE (from your components.json):

${projectStructure.appDir}/           ← Next.js App Router pages (page.tsx, layout.tsx)
${projectStructure.componentsDir}/     ← Reusable React components
${projectStructure.uiComponentsDir}/   ← shadcn/ui components (Button, Card, Dialog, etc.)
${projectStructure.libDir}/            ← Utility functions and helpers
${projectStructure.hooksDir}/          ← Custom React hooks

ROUTING (Next.js App Router):
- ${projectStructure.appDir}/page.tsx              → Homepage (/)
- ${projectStructure.appDir}/about/page.tsx        → /about
- ${projectStructure.appDir}/products/page.tsx     → /products
- ${projectStructure.appDir}/layout.tsx            → Root layout (wraps all pages)`;
  }

  /**
   * Get complete context for AI (tech stack + structure + dependencies)
   */
  getCompleteContext(): string {
    if (!this.config) {
      throw new Error('Config not loaded. Call loadConfig() first.');
    }

    return `${this.getTechStackPrompt()}

${this.getProjectStructurePrompt()}

📦 INSTALLED DEPENDENCIES (${Object.keys(this.config.dependencies).length} packages):
${Object.entries(this.config.dependencies)
  .slice(0, 20) // Show first 20
  .map(([name, version]) => `- ${name}: ${version}`)
  .join('\n')}
${Object.keys(this.config.dependencies).length > 20 ? '... and more' : ''}

⚠️ CRITICAL: Only use packages that are listed above!
⚠️ Do not import packages that are not in the dependencies list!`;
  }

  /**
   * Get shadcn components info
   */
  getShadcnComponentsInfo(): string {
    return `AVAILABLE SHADCN/UI COMPONENTS (import from @/components/ui/):

Common Components:
- Button, Input, Textarea, Label
- Card, CardHeader, CardTitle, CardContent, CardFooter
- Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle
- Select, SelectTrigger, SelectValue, SelectContent, SelectItem
- Tabs, TabsList, TabsTrigger, TabsContent
- Avatar, AvatarImage, AvatarFallback
- Badge, Separator, Skeleton

Form Components:
- Form, FormField, FormItem, FormLabel, FormControl, FormMessage
- Checkbox, RadioGroup, RadioGroupItem
- Switch, Slider, Progress

Navigation:
- NavigationMenu, NavigationMenuItem, NavigationMenuLink
- Dropdown, DropdownMenu, DropdownMenuTrigger, DropdownMenuItem
- Menubar, Popover, HoverCard

Feedback:
- Alert, AlertDialog, Toast (via sonner)
- Tooltip, ContextMenu
- Accordion, Collapsible

Layout:
- ScrollArea, AspectRatio
- Resizable, ResizablePanel, ResizableHandle

USAGE:
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog } from "@/components/ui/dialog"`;
  }

  /**
   * Get current config (throws if not loaded)
   */
  getConfig(): ProjectConfig {
    if (!this.config) {
      throw new Error('Config not loaded. Call loadConfig() first.');
    }
    return this.config;
  }

  /**
   * Check if config is loaded
   */
  isLoaded(): boolean {
    return this.config !== null;
  }
}

// Singleton instance
let instance: ProjectConfigReader | null = null;

/**
 * Get the singleton ProjectConfigReader instance
 */
export function getProjectConfigReader(): ProjectConfigReader {
  if (!instance) {
    instance = new ProjectConfigReader();
  }
  return instance;
}

export default ProjectConfigReader;