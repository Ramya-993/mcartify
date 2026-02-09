// Phase 2: ENHANCED Requirements - Maps NLU specs to complete requirements for View generation
// ✅ FIXED: Changed input.nlu to input.nluResult to match orchestrator
// ✅ Extracts ALL CSS variables with exact naming conventions
// ✅ Maps component specs to React props with Tailwind classes
// ✅ Generates complete variable mappings for theme.css generation

import {
  PhaseInput,
  PhaseOutput,
  RequirementsResult,
} from '../core/pipelineTypes';

const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

export interface CSSVariableMapping {
  varName: string;          // e.g., "--primary"
  value: string;            // e.g., "oklch(0.68 0.22 45)"
  category: string;         // "colors" | "typography" | "spacing" | "animations" | "components"
  usage: string;            // Description of where it's used
}

export interface ComponentPropMapping {
  componentName: string;
  propName: string;
  value: any;
  tailwindClass?: string;   // If it maps to a Tailwind class
  cssVariable?: string;     // If it uses a CSS variable
  description: string;
}

export interface ExtendedRequirementsResult extends RequirementsResult {
  // Organized CSS variables for theme.css generation
  cssVariables: {
    colors: CSSVariableMapping[];
    typography: CSSVariableMapping[];
    spacing: CSSVariableMapping[];
    borders: CSSVariableMapping[];
    shadows: CSSVariableMapping[];
    animations: CSSVariableMapping[];
    transitions: CSSVariableMapping[];
    components: CSSVariableMapping[];
    zIndex: CSSVariableMapping[];
  };
  
  // Component props ready for View generation
  componentProps: {
    Hero: {
      height: string;
      minHeight: string;
      maxHeight: string;
      overlayOpacity: number;
      overlayClass: string;
      fadeEffect: boolean;
      fadeGradient: string;
      textShadow: string;
      titleFontSize: string;
      subtitleFontSize: string;
      buttonClassName: string;
      contentPosition: string;
      className: string;
    };
    FeaturedCategories: {
      title: string;
      displayMode: string;
      swiperConfig: {
        spaceBetween: number;
        slidesPerView: number;
        modules: string[];
        autoplay: {
          delay: number;
          disableOnInteraction: boolean;
          pauseOnMouseEnter: boolean;
        };
        pagination: { clickable: boolean };
      };
      gridClassName: string;
      gap: string;
      className: string;
      titleClassName: string;
    };
    ExploreCategories: {
      title: string;
      gridClassName: string;
      gap: string;
      animations: {
        containerVariants: object;
        cardVariants: object;
      };
      className: string;
      titleClassName: string;
    };
    TopSellingProducts: {
      title: string;
      layout: string;
      productsPerSlide: number;
      showArrows: boolean;
      showDots: boolean;
      carouselGridClassName: string;
      gridClassName: string;
      cardScaleStyle: object;
      cardHoverEffect: string;
      className: string;
      titleClassName: string;
    };
    CustomSection: {
      layout: string;
      gridClassName: string;
      gap: string;
      animations: object;
      responsiveBreakpoints: object;
      className: string;
      titleClassName: string;
    };
    Footer: {
      layout: string;
      columns: number;
      showNewsletter: boolean;
      showSocialLinks: boolean;
      newsletterStyle: object;
      socialStyle: object;
      dividerStyle: object;
      className: string;
      copyrightClassName: string;
    };
  };
  
  // Tailwind class mappings (e.g., "primary-button" -> "bg-primary hover:bg-primary-dark...")
  tailwindMappings: {
    [className: string]: string;
  };
  
  // Functional requirements mapped from NLU
  functionalRequirements: string[];
  
  // Animation variant configurations (Framer Motion)
  animationVariants: {
    [variantName: string]: {
      hidden: object;
      visible: object;
      hover?: object;
      exit?: object;
    };
  };
}

export class RequirementsPhase {
  private apiKey: string;
  private model: string = 'gpt-4o';

  constructor(apiKey?: string) {
    this.apiKey = apiKey || OPENAI_API_KEY || '';
  }

  async execute(input: PhaseInput): Promise<PhaseOutput<ExtendedRequirementsResult>> {
    console.log('📋 Phase 2: Requirements Extraction & Mapping');
    console.log('   🎯 Mapping NLU specs to CSS variables');
    console.log('   🔧 Generating component prop configurations');
    console.log('   🎨 Creating Tailwind class mappings');

    const startTime = Date.now();

    if (!this.apiKey) {
      return {
        success: false,
        error: 'OpenAI API key is required.',
        metadata: { duration: Date.now() - startTime },
      };
    }

    // ✅ FIXED: Changed from input.nlu to input.nluResult
    if (!input.nluResult) {
      return {
        success: false,
        error: 'NLU result not available. Phase 1 must run first.',
        metadata: { duration: Date.now() - startTime },
      };
    }

    try {
      const systemPrompt = this.buildMappingPrompt();
      const userPrompt = this.buildUserPrompt(input);

      console.log('   📤 Mapping specifications...');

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
          temperature: 0.1,   // Very low for consistency
          max_tokens: 8000,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`OpenAI API failed: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
      }

      const data = await response.json();
      const aiResponse = data.choices[0].message.content;

      console.log('   📥 Mapping complete, parsing...');

      const requirements = this.parseRequirements(aiResponse);

      // Log statistics
      const totalCSSVars = Object.values(requirements.cssVariables).reduce(
        (sum, arr) => sum + arr.length, 0
      );
      
      console.log('   ✅ CSS Variables:', totalCSSVars);
      console.log('   ✅ Component Props:', Object.keys(requirements.componentProps).length);
      console.log('   ✅ Animation Variants:', Object.keys(requirements.animationVariants).length);
      console.log('   ✅ Functional Requirements:', requirements.functionalRequirements.length);

      return {
        success: true,
        data: requirements,
        metadata: {
          duration: Date.now() - startTime,
          model: this.model,
          tokensUsed: data.usage?.total_tokens || 0,
        },
      };
    } catch (error) {
      console.error('   ❌ Requirements extraction failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Requirements extraction failed',
        metadata: {
          duration: Date.now() - startTime,
        },
      };
    }
  }

  // ✅ FIXED: Changed input.nlu to input.nluResult throughout
  private buildUserPrompt(input: PhaseInput): string {
    const nlu = input.nluResult!;

    return `Map these NLU specifications to complete requirements:

USER REQUEST: "${input.userPrompt}"

NLU ANALYSIS:
${JSON.stringify(nlu, null, 2)}

Generate complete mappings for:

1. CSS VARIABLES (all naming conventions):
   - Colors (--primary, --secondary, --accent, --background, etc.)
   - Typography (--font-family-heading, --font-family-body, --font-size-*, --font-weight-*, --line-height-*)
   - Spacing (--spacing-*, --container-padding, --section-gap)
   - Borders (--border-radius-*, --border-width-*)
   - Shadows (--shadow-sm, --shadow-md, --shadow-lg, --shadow-xl)
   - Animations (--animation-duration-*, --animation-timing-*)
   - Transitions (--transition-fast, --transition-normal, --transition-slow)
   - Components (--button-padding, --card-padding, etc.)
   - Z-index layers (--z-header, --z-modal, --z-dropdown, etc.)

2. COMPONENT PROPS (exact specifications):
   - Hero: height, overlay, fade effects, text sizes, button styles, positioning
   - FeaturedCategories: swiper config, grid settings, animations
   - ExploreCategories: grid layout, animations, hover effects
   - TopSellingProducts: layout, carousel settings, card styles
   - CustomSection: layout grid, responsive breakpoints, animations
   - Footer: layout columns, newsletter config, social links, dividers

3. TAILWIND MAPPINGS:
   - Map component class names to Tailwind utilities
   - Use CSS variables where appropriate (e.g., bg-[var(--primary)])
   
4. ANIMATION VARIANTS (Framer Motion):
   - Container animations (stagger children)
   - Card animations (fade in, scale, slide)
   - Hover effects
   - Exit animations

Return ONLY valid JSON matching ExtendedRequirementsResult interface.`;
  }

  private buildMappingPrompt(): string {
    return `You are a requirements mapper that converts NLU design specs into complete technical requirements.

CRITICAL RULES:
1. Generate ALL CSS variables needed for the design system
2. Map EXACT component props with types (strings, numbers, objects, booleans)
3. Create Tailwind class mappings using CSS variables
4. Define animation variants for smooth interactions
5. Return ONLY valid JSON (no markdown, no explanations)

CSS VARIABLE NAMING:
- Colors: --primary, --secondary, --accent, --background, --foreground, --muted, --border
- Typography: --font-family-*, --font-size-*, --font-weight-*, --line-height-*, --letter-spacing-*
- Spacing: --spacing-xs, --spacing-sm, --spacing-md, --spacing-lg, --spacing-xl, --spacing-2xl
- Borders: --border-radius-sm, --border-radius-md, --border-radius-lg, --border-radius-full
- Shadows: --shadow-sm, --shadow-md, --shadow-lg, --shadow-xl, --shadow-2xl
- Animations: --animation-duration-fast, --animation-duration-normal, --animation-duration-slow
- Transitions: --transition-fast (150ms), --transition-normal (300ms), --transition-slow (500ms)
- Components: --button-padding, --card-padding, --input-height, etc.
- Z-index: --z-base (0), --z-dropdown (1000), --z-modal (2000), --z-tooltip (3000)

COMPONENT PROP TYPES:
- Strings: class names, layout modes, positions
- Numbers: counts, durations, opacities (0-1)
- Objects: configs, animations, responsive settings
- Booleans: feature flags

TAILWIND MAPPINGS:
- Use CSS variables: "bg-[var(--primary)]"
- Combine utilities: "px-6 py-3 rounded-lg hover:scale-105 transition-transform"
- Responsive: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3"

ANIMATION VARIANTS (Framer Motion):
{
  "fadeInUp": {
    "hidden": { opacity: 0, y: 20 },
    "visible": { opacity: 1, y: 0, transition: { duration: 0.6 } }
  },
  "scaleOnHover": {
    "hover": { scale: 1.05, transition: { duration: 0.2 } }
  }
}

OUTPUT STRUCTURE:
{
  "cssVariables": {
    "colors": [{ "varName": "--primary", "value": "oklch(...)", "category": "colors", "usage": "..." }],
    "typography": [...],
    "spacing": [...],
    "borders": [...],
    "shadows": [...],
    "animations": [...],
    "transitions": [...],
    "components": [...],
    "zIndex": [...]
  },
  "componentProps": {
    "Hero": { ... },
    "FeaturedCategories": { ... },
    ...
  },
  "tailwindMappings": {
    "primary-button": "bg-[var(--primary)] text-white px-6 py-3 rounded-lg hover:bg-[var(--primary-dark)] transition-colors",
    ...
  },
  "functionalRequirements": ["...", "..."],
  "animationVariants": {
    "fadeInUp": { ... },
    ...
  }
}

Be comprehensive and precise. Generate everything needed for complete View implementation.`;
  }

  private parseRequirements(aiResponse: string): ExtendedRequirementsResult {
    try {
      // Extract JSON from potential markdown
      let jsonStr = aiResponse.trim();
      
      if (jsonStr.includes('```json')) {
        jsonStr = jsonStr.split('```json')[1].split('```')[0].trim();
      } else if (jsonStr.includes('```')) {
        jsonStr = jsonStr.split('```')[1].split('```')[0].trim();
      }

      const parsed = JSON.parse(jsonStr);

      // Validate structure
      if (!parsed.cssVariables || !parsed.componentProps) {
        throw new Error('Invalid requirements structure from AI');
      }

      return parsed as ExtendedRequirementsResult;
    } catch (error) {
      console.error('Failed to parse requirements:', error);
      console.error('AI Response:', aiResponse.substring(0, 500));
      throw new Error('Failed to parse AI requirements response');
    }
  }
}

export default RequirementsPhase;