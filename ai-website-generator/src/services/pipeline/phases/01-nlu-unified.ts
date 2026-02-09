// Phase 1: ENHANCED NLU - Analyzes user prompts and extracts ALL specifications for View components + theme.css
// ✅ Understands component architecture from uploaded files
// ✅ Extracts ALL layout, styling, animation, and responsive specifications
// ✅ Maps to exact CSS variable names and component prop structures

import { PhaseInput, PhaseOutput } from '../core/pipelineTypes';

const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

export interface UnifiedNLUResult {
  // Business context
  websiteType: string;
  businessCategory: string;
  brandPersonality: string;
  targetAudience: string;
  
  // Layout structure
  layoutPattern: string;
  componentsNeeded: string[];
  
  // Complete theme specifications
  theme: {
    style: string;
    mood: string;
    colorScheme: {
      primary: { intent: string; oklch: string; hover: string; usage: string };
      secondary: { intent: string; oklch: string; hover: string; usage: string };
      background: { intent: string; oklch: string; usage: string };
      foreground: { intent: string; oklch: string; usage: string };
      accent: { intent: string; oklch: string; usage: string };
      muted: { intent: string; oklch: string; usage: string };
      destructive: { intent: string; oklch: string; usage: string };
      border: { intent: string; oklch: string; usage: string };
      card: { intent: string; oklch: string; usage: string };
    };
    typography: {
      personality: string;
      fontFamilies: {
        primary: string;      // Body font (--font-primary)
        secondary: string;    // Heading font (--font-secondary)
        price: string;        // Price font (--font-price)
        mono: string;         // Monospace font
      };
      weights: {
        regular: number;
        medium: number;
        semibold: number;
        bold: number;
      };
      sizes: {
        xs: string;
        sm: string;
        base: string;
        md: string;
        lg: string;
        xl: string;
        '2xl': string;
        '3xl': string;
        '4xl': string;
      };
      lineHeights: {
        tight: number;
        normal: number;
        relaxed: number;
      };
    };
    spacing: {
      density: string;
      scale: {
        xs: string;
        sm: string;
        md: string;
        lg: string;
        xl: string;
        '2xl': string;
      };
      components: {
        sectionPaddingY: string;
        containerPadding: string;
        elementGap: string;
        footerHeadingMargin: string;
        footerLinkSpacing: string;
      };
    };
    borders: {
      width: {
        thin: string;
        medium: string;
        thick: string;
      };
      radius: {
        sm: string;
        md: string;
        lg: string;
        xl: string;
        full: string;
      };
    };
    shadows: {
      xs: string;
      sm: string;
      md: string;
      lg: string;
      xl: string;
      '2xl': string;
    };
    transitions: {
      fast: string;
      normal: string;
      slow: string;
    };
  };
  
  // Component-specific specifications (matches View component structures)
  componentSpecs: {
    Hero: {
      height: string;                    // e.g., "60vh"
      minHeight: string;                 // e.g., "400px"
      maxHeight: string;                 // e.g., "900px"
      overlayOpacity: number;            // 0-1
      overlayColor: string;              // e.g., "black"
      fadeEffect: boolean;
      fadeGradient: string;              // e.g., "linear-gradient(to top, rgba(255, 255, 255, 1)..."
      textShadow: string;                // e.g., "2px 2px 4px rgba(0, 0, 0, 0.5)"
      titleFontSize: string;             // e.g., "clamp(2rem, 5vw, 4rem)"
      subtitleFontSize: string;          // e.g., "clamp(1.125rem, 2.5vw, 1.5rem)"
      buttonStyle: string;               // e.g., "primary"
      buttonPadding: string;             // e.g., "1rem 2rem"
      contentPosition: string;           // e.g., "center"
      padding: {
        mobile: string;                  // e.g., "px-4"
        tablet: string;                  // e.g., "md:px-6"
        desktop: string;                 // e.g., "lg:px-8"
      };
      className: string;                 // Complete className string
    };
    FeaturedCategories: {
      displayMode: string;               // "carousel" | "grid"
      carousel: {
        spaceBetween: number;            // pixels between slides
        slidesPerView: number;           // e.g., 1.05 for mobile
        autoplay: {
          enabled: boolean;
          delay: number;                 // milliseconds
          disableOnInteraction: boolean;
          pauseOnMouseEnter: boolean;
        };
        pagination: {
          enabled: boolean;
          clickable: boolean;
        };
        navigation: boolean;             // show arrows
      };
      grid: {
        mobile: number;                  // columns
        tablet: number;
        desktop: number;
      };
      gridClassName: string;             // e.g., "sm:grid-cols-3 md:grid-cols-4"
      gap: string;                       // e.g., "gap-6"
      padding: {
        mobile: string;                  // e.g., "px-4 py-8"
        tablet: string;                  // e.g., "md:px-8 md:py-12"
        desktop: string;                 // e.g., "lg:px-28"
      };
      titleSize: string;                 // e.g., "text-2xl md:text-3xl"
      className: string;
    };
    ExploreCategories: {
      grid: {
        mobile: number;
        tablet: number;
        desktop: number;
        lg: number;
      };
      gridClassName: string;             // e.g., "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"
      gap: string;                       // e.g., "gap-5"
      showTitle: boolean;
      cardHoverEffect: string;           // e.g., "scale-lift"
      titleSize: string;
      padding: {
        mobile: string;
        tablet: string;
        desktop: string;
      };
      animations: {
        staggerChildren: number;
        delayChildren: number;
        cardDelay: number;
      };
      className: string;
    };
    TopSellingProducts: {
      displayMode: string;               // "carousel" | "grid"
      productsPerSlide: number;          // exact count for carousel
      showArrows: boolean;
      showDots: boolean;
      cardScale: number;                 // e.g., 0.85 for carousel
      carousel: {
        grid: string;                    // e.g., "grid-cols-1 xs:grid-cols-2..."
        gap: string;                     // e.g., "gap-3 sm:gap-4"
        animationDuration: number;
        animationStiffness: number;
        animationDamping: number;
      };
      grid: {
        mobile: number;
        tablet: number;
        desktop: number;
        xl: number;
        xxl: number;
      };
      gridClassName: string;
      gap: {
        mobile: string;
        tablet: string;
        desktop: string;
      };
      padding: {
        mobile: string;
        tablet: string;
        desktop: string;
      };
      titleSize: string;
      className: string;
    };
    CustomSection: {
      gridSystem: string;                // "react-grid-layout"
      rowHeightFormula: string;          // e.g., "(containerWidth / 12) * 0.5"
      minRowHeight: number;              // e.g., 40
      breakpoints: {
        lg: number;
        md: number;
        sm: number;
      };
      cols: {
        lg: number;
        md: number;
        sm: number;
      };
      isResizable: boolean;
      isDraggable: boolean;
      compactType: string;               // e.g., "vertical"
      margin: [number, number];          // e.g., [0, 0]
      padding: {
        mobile: string;
        tablet: string;
        desktop: string;
      };
      borderRadius: string;              // e.g., "8px"
      hoverEffect: string;               // e.g., "shadow-lift-scale"
      className: string;
    };
    Footer: {
      grid: {
        mobile: number;
        tablet: number;
        desktop: number;
      };
      gridClassName: string;             // e.g., "grid-cols-2 sm:grid-cols-2 md:grid-cols-4"
      logoSection: {
        columns: {
          md: number;
          lg: number;
        };
        logoHeight: string;              // e.g., "3rem"
        className: string;
      };
      contentSection: {
        columns: {
          md: number;
          lg: number;
        };
        className: string;
      };
      socialIcons: {
        maxCount: number;
        gridCols: string;                // e.g., "grid-cols-4 sm:grid-cols-5"
        gap: string;
      };
      showSocials: boolean;
      padding: {
        mobile: string;
        tablet: string;
        desktop: string;
      };
      borderTop: string;
      animations: {
        staggerChildren: number;
        containerDelay: number;
        sectionDelay: number;
      };
      className: string;
    };
  };
  
  // Animation specifications (for Framer Motion)
  animations: {
    style: string;
    global: {
      duration: string;
      easing: string;
      staggerChildren: number;
      delayChildren: number;
    };
    spring: {
      stiffness: number;
      damping: number;
      mass: number;
    };
    hover: {
      scale: number;
      duration: string;
      yTranslate: string;
    };
    carousel: {
      type: string;
      stiffness: number;
      damping: number;
      duration: number;
    };
  };
  
  // Responsive configuration
  responsive: {
    breakpoints: {
      sm: number;
      md: number;
      lg: number;
      xl: number;
      xxl: number;
    };
    containerMaxWidth: string;
    fluidTypography: boolean;
  };
  
  // Additional metadata
  layoutBehavior: {
    heroStyle: string;
    productDisplay: string;
    categoryLayout: string;
    contentAlignment: string;
    scrollBehavior: string;
  };
  
  interactionPatterns: {
    animations: string;
    hover: string;
    navigation: string;
    loading: string;
  };
  
  visualElements: {
    shadows: string;
    borders: string;
    corners: string;
    patterns: string;
  };
  
  // Requirements for next phases
  functionalRequirements: string[];
  nonFunctionalRequirements: string[];
  technicalConstraints: string[];
  dependencies: string[];
  estimatedComplexity: 'simple' | 'moderate' | 'complex';
}

export class UnifiedNLUPhase {
  private apiKey: string;
  private model: string = 'gpt-4o';

  constructor(apiKey?: string) {
    this.apiKey = apiKey || OPENAI_API_KEY || '';
  }

  async execute(input: PhaseInput): Promise<PhaseOutput<UnifiedNLUResult>> {
    console.log('🧠 Phase 1: Enhanced NLU Analysis');
    console.log('   🎯 Analyzing user prompt for View component generation');
    console.log('   📋 Extracting theme.css variables and component specifications');

    const startTime = Date.now();

    if (!this.apiKey) {
      return {
        success: false,
        error: 'OpenAI API key is required.',
        metadata: { duration: Date.now() - startTime },
      };
    }

    try {
      const systemPrompt = this.buildEnhancedPrompt();
      const userPromptText = `Analyze this e-commerce website request and extract COMPLETE specifications for View components and theme.css:

"${input.userPrompt}"

Extract ALL design details, layout specifications, responsive behaviors, animations, and theme variables needed to generate production-ready React components.`;

      console.log('   📤 Sending to GPT-4o for analysis...');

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
            { role: 'user', content: userPromptText },
          ],
          temperature: 0.15,  // Low for consistency
          max_tokens: 8000,   // Increased for detailed specs
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`OpenAI API failed: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
      }

      const data = await response.json();
      const aiResponse = data.choices[0].message.content;

      console.log('   📥 Analysis received, parsing...');

      const result = this.parseResult(aiResponse);

      // Log key extracted information
      console.log('   ✅ Website type:', result.websiteType);
      console.log('   ✅ Brand personality:', result.brandPersonality);
      console.log('   ✅ Components needed:', result.componentsNeeded.length);
      console.log('   ✅ Primary color:', result.theme.colorScheme.primary.oklch);
      console.log('   ✅ Font families:', Object.keys(result.theme.typography.fontFamilies).length);
      console.log('   ✅ Hero height:', result.componentSpecs.Hero.height);
      console.log('   ✅ Products per slide:', result.componentSpecs.TopSellingProducts.productsPerSlide);
      console.log('   ✅ Animation spring:', `stiffness=${result.animations.spring.stiffness}`);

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
      console.error('   ❌ NLU analysis failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'NLU analysis failed',
        metadata: {
          duration: Date.now() - startTime,
        },
      };
    }
  }

  private buildEnhancedPrompt(): string {
    return `You are an expert e-commerce design system architect specializing in React component generation and CSS theming.

Your task: Analyze user prompts and extract COMPLETE specifications for generating View components and theme.css files.

📚 CONTEXT - Component Architecture You're Working With:
──────────────────────────────────────────────────────────
The codebase uses these View components:
1. HeroView.tsx - Full-width hero with image, text overlay, CTA
2. FeaturedCategoriesView.tsx - Swiper carousel + responsive grid
3. ExploreCategoriesView.tsx - Grid layout with Framer Motion animations
4. TopSellingProductsView.tsx - Carousel/grid with product cards
5. CustomSectionView.tsx - React Grid Layout with dynamic positioning
6. FooterView.tsx - Multi-column footer with social links

ALL components use:
- Tailwind CSS v4 syntax: bg-(color:--variable-name)
- CSS variables from theme.css for ALL styling
- Framer Motion for animations
- Responsive classes (mobile-first)
- OKLCH color space

🎯 YOUR OUTPUT REQUIREMENTS:
──────────────────────────────────────────────────────────
Return ONLY valid JSON with this EXACT structure (all fields required):

{
  "websiteType": "<type>",
  "businessCategory": "<category>",
  "brandPersonality": "<personality traits>",
  "targetAudience": "<audience description>",
  "layoutPattern": "<pattern>",
  "componentsNeeded": ["Hero", "FeaturedCategories", "ExploreCategories", "TopSellingProducts", "CustomSection", "Footer"],
  
  "theme": {
    "style": "<design style>",
    "mood": "<mood/feeling>",
    "colorScheme": {
      "primary": {
        "intent": "<color description>",
        "oklch": "oklch(<L> <C> <H>)",
        "hover": "oklch(<L> <C> <H>)",
        "usage": "<where used>"
      },
      "secondary": { ... },
      "background": { ... },
      "foreground": { ... },
      "accent": { ... },
      "muted": { ... },
      "destructive": { ... },
      "border": { ... },
      "card": { ... }
    },
    "typography": {
      "personality": "<typography mood>",
      "fontFamilies": {
        "primary": "<body font>, sans-serif",
        "secondary": "<heading font>, sans-serif",
        "price": "<price font>, monospace",
        "mono": "<mono font>, monospace"
      },
      "weights": {
        "regular": 400,
        "medium": 500,
        "semibold": 600,
        "bold": 700
      },
      "sizes": {
        "xs": "0.75rem",
        "sm": "0.875rem",
        "base": "1rem",
        "md": "1.125rem",
        "lg": "1.25rem",
        "xl": "1.5rem",
        "2xl": "1.75rem",
        "3xl": "2rem",
        "4xl": "2.5rem"
      },
      "lineHeights": {
        "tight": 1.2,
        "normal": 1.5,
        "relaxed": 1.75
      }
    },
    "spacing": {
      "density": "comfortable|compact|spacious",
      "scale": {
        "xs": "0.25rem",
        "sm": "0.5rem",
        "md": "1rem",
        "lg": "1.5rem",
        "xl": "2rem",
        "2xl": "3rem"
      },
      "components": {
        "sectionPaddingY": "<value>",
        "containerPadding": "<value>",
        "elementGap": "<value>",
        "footerHeadingMargin": "<value>",
        "footerLinkSpacing": "<value>"
      }
    },
    "borders": {
      "width": { "thin": "1px", "medium": "2px", "thick": "3px" },
      "radius": { "sm": "0.25rem", "md": "0.5rem", "lg": "0.75rem", "xl": "1rem", "full": "9999px" }
    },
    "shadows": {
      "xs": "<shadow value>",
      "sm": "<shadow value>",
      "md": "<shadow value>",
      "lg": "<shadow value>",
      "xl": "<shadow value>",
      "2xl": "<shadow value>"
    },
    "transitions": {
      "fast": "150ms cubic-bezier(0.4, 0, 0.2, 1)",
      "normal": "300ms cubic-bezier(0.4, 0, 0.2, 1)",
      "slow": "500ms cubic-bezier(0.4, 0, 0.2, 1)"
    }
  },
  
  "componentSpecs": {
    "Hero": {
      "height": "60vh",
      "minHeight": "400px",
      "maxHeight": "900px",
      "overlayOpacity": 0.4,
      "overlayColor": "black",
      "fadeEffect": true,
      "fadeGradient": "linear-gradient(...)",
      "textShadow": "2px 2px 4px rgba(0, 0, 0, 0.5)",
      "titleFontSize": "clamp(2rem, 5vw, 4rem)",
      "subtitleFontSize": "clamp(1.125rem, 2.5vw, 1.5rem)",
      "buttonStyle": "primary",
      "buttonPadding": "1rem 2rem",
      "contentPosition": "center",
      "padding": {
        "mobile": "px-4",
        "tablet": "md:px-6",
        "desktop": "lg:px-8"
      },
      "className": "px-4 md:px-6"
    },
    "FeaturedCategories": {
      "displayMode": "carousel",
      "carousel": {
        "spaceBetween": 24,
        "slidesPerView": 1.05,
        "autoplay": {
          "enabled": true,
          "delay": 5000,
          "disableOnInteraction": false,
          "pauseOnMouseEnter": true
        },
        "pagination": { "enabled": true, "clickable": true },
        "navigation": false
      },
      "grid": { "mobile": 1, "tablet": 3, "desktop": 4 },
      "gridClassName": "sm:grid-cols-3 md:grid-cols-4",
      "gap": "gap-6",
      "padding": {
        "mobile": "px-4 py-8",
        "tablet": "md:px-8 md:py-12",
        "desktop": "lg:px-28"
      },
      "titleSize": "text-2xl md:text-3xl",
      "className": "py-8 md:py-12 px-4 md:px-8 lg:px-28"
    },
    "ExploreCategories": {
      "grid": { "mobile": 2, "tablet": 3, "desktop": 4, "lg": 6 },
      "gridClassName": "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6",
      "gap": "gap-5",
      "showTitle": true,
      "cardHoverEffect": "scale-lift",
      "titleSize": "text-lg md:text-2xl",
      "padding": {
        "mobile": "px-4",
        "tablet": "px-4",
        "desktop": "px-4"
      },
      "animations": {
        "staggerChildren": 0.1,
        "delayChildren": 0.2,
        "cardDelay": 0.1
      },
      "className": "px-4"
    },
    "TopSellingProducts": {
      "displayMode": "carousel",
      "productsPerSlide": 5,
      "showArrows": true,
      "showDots": true,
      "cardScale": 0.85,
      "carousel": {
        "grid": "grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5",
        "gap": "gap-3 sm:gap-4",
        "animationDuration": 500,
        "animationStiffness": 300,
        "animationDamping": 30
      },
      "grid": { "mobile": 1, "tablet": 3, "desktop": 4, "xl": 5, "xxl": 6 },
      "gridClassName": "grid-cols-1 sm:grid-cols-2 md:grid-cols-4",
      "gap": {
        "mobile": "gap-4",
        "tablet": "sm:gap-6",
        "desktop": "lg:gap-8"
      },
      "padding": {
        "mobile": "px-4 py-8",
        "tablet": "md:px-8 md:py-12",
        "desktop": "lg:px-36"
      },
      "titleSize": "text-3xl md:text-4xl",
      "className": "py-8 md:py-12 px-4 md:px-8 lg:px-36"
    },
    "CustomSection": {
      "gridSystem": "react-grid-layout",
      "rowHeightFormula": "(containerWidth / 12) * 0.5",
      "minRowHeight": 40,
      "breakpoints": { "lg": 1200, "md": 768, "sm": 480 },
      "cols": { "lg": 12, "md": 8, "sm": 4 },
      "isResizable": false,
      "isDraggable": false,
      "compactType": "vertical",
      "margin": [0, 0],
      "padding": {
        "mobile": "px-4",
        "tablet": "md:px-6",
        "desktop": "lg:px-8"
      },
      "borderRadius": "8px",
      "hoverEffect": "shadow-lift-scale",
      "className": "px-4 md:px-6 lg:px-8"
    },
    "Footer": {
      "grid": { "mobile": 2, "tablet": 2, "desktop": 4 },
      "gridClassName": "grid-cols-2 sm:grid-cols-2 md:grid-cols-4",
      "logoSection": {
        "columns": { "md": 1, "lg": 2 },
        "logoHeight": "3rem",
        "className": "md:col-span-1 lg:col-span-2"
      },
      "contentSection": {
        "columns": { "md": 1, "lg": 6 },
        "className": "md:col-span-1 lg:col-span-6"
      },
      "socialIcons": {
        "maxCount": 5,
        "gridCols": "grid-cols-4 sm:grid-cols-5",
        "gap": "gap-3 sm:gap-4"
      },
      "showSocials": true,
      "padding": {
        "mobile": "px-4 py-8",
        "tablet": "sm:px-6",
        "desktop": "md:px-8"
      },
      "borderTop": "1px",
      "animations": {
        "staggerChildren": 0.1,
        "containerDelay": 0.1,
        "sectionDelay": 0.2
      },
      "className": "px-4 sm:px-6 md:px-8 py-8"
    }
  },
  
  "animations": {
    "style": "smooth spring",
    "global": {
      "duration": "300ms",
      "easing": "cubic-bezier(0.4, 0, 0.2, 1)",
      "staggerChildren": 0.1,
      "delayChildren": 0.2
    },
    "spring": {
      "stiffness": 100,
      "damping": 15,
      "mass": 1
    },
    "hover": {
      "scale": 1.02,
      "duration": "300ms",
      "yTranslate": "-4px"
    },
    "carousel": {
      "type": "spring",
      "stiffness": 300,
      "damping": 30,
      "duration": 500
    }
  },
  
  "responsive": {
    "breakpoints": {
      "sm": 640,
      "md": 768,
      "lg": 1024,
      "xl": 1280,
      "xxl": 1536
    },
    "containerMaxWidth": "1280px",
    "fluidTypography": true
  },
  
  "layoutBehavior": {
    "heroStyle": "full-width centered CTA",
    "productDisplay": "carousel",
    "categoryLayout": "grid responsive",
    "contentAlignment": "center",
    "scrollBehavior": "smooth"
  },
  
  "interactionPatterns": {
    "animations": "smooth spring",
    "hover": "scale and shadow",
    "navigation": "arrows + dots",
    "loading": "skeleton"
  },
  
  "visualElements": {
    "shadows": "strong",
    "borders": "subtle",
    "corners": "rounded",
    "patterns": "none"
  },
  
  "functionalRequirements": [
    "Hero: height 60vh, overlay 0.4, text shadow enabled",
    "FeaturedCategories: carousel spaceBetween 24px, slidesPerView 1.05",
    "... (list ALL specifications)"
  ],
  
  "nonFunctionalRequirements": [
    "WCAG AA compliance",
    "Mobile-first responsive",
    "Performance optimized animations",
    "Touch-friendly 44px targets"
  ],
  
  "technicalConstraints": [
    "OKLCH color space only",
    "Tailwind v4 syntax: bg-(color:--var)",
    "CSS variables for all theme values",
    "Framer Motion animations",
    "Next.js Link components"
  ],
  
  "dependencies": [
    "framer-motion",
    "swiper",
    "react-grid-layout",
    "lucide-react"
  ],
  
  "estimatedComplexity": "moderate"
}

🎨 BUSINESS TYPE → DESIGN MAPPING GUIDE:
──────────────────────────────────────────────────────────

Athletic/Sports:
- Primary: Orange oklch(0.68 0.22 45), Hover: oklch(0.63 0.22 45)
- Secondary: Charcoal oklch(0.25 0.02 285)
- Fonts: Montserrat 900 (headings), Inter 600 (body), Space Mono (prices)
- Spacing: Comfortable (2rem sections)
- Animations: Fast (stiffness 100, damping 15)
- Hero: 60vh, overlay 0.4

Luxury/Fashion:
- Primary: Gold oklch(0.72 0.15 85), Hover: oklch(0.67 0.15 85)
- Secondary: Navy oklch(0.30 0.10 270)
- Fonts: Playfair Display 300, Lora 400
- Spacing: Spacious (4rem sections)
- Animations: Slow elegant (stiffness 80, damping 20)
- Hero: 70vh, overlay 0.3

Grocery/Natural:
- Primary: Green oklch(0.62 0.14 150), Hover: oklch(0.58 0.14 150)
- Secondary: Brown oklch(0.50 0.12 70)
- Fonts: Quicksand 600, Inter 400
- Spacing: Comfortable (2rem)
- Animations: Smooth (stiffness 100, damping 15)
- Hero: 60vh, overlay 0.35

Electronics/Tech:
- Primary: Blue oklch(0.60 0.22 250), Hover: oklch(0.55 0.22 250)
- Secondary: Slate oklch(0.45 0.08 275)
- Fonts: Inter 700, DM Sans 500
- Spacing: Balanced (2.5rem)
- Animations: Snappy (stiffness 120, damping 12)
- Hero: 65vh, overlay 0.4

🔍 EXTRACTION RULES:
──────────────────────────────────────────────────────────

1. Analyze business type from user prompt
2. Generate SPECIFIC values (no placeholders!)
3. ALL colors MUST be OKLCH format
4. ALL padding MUST include mobile/tablet/desktop
5. ALL grids MUST specify columns per breakpoint
6. ALL animations MUST have stiffness + damping
7. ALL className strings MUST be complete Tailwind classes
8. MATCH design personality to business type
9. Be PRECISE with numbers (0.4 not "medium")
10. Extract EVERY detail - completeness is critical

Return ONLY the JSON. No markdown, no explanation.`;
  }

  private parseResult(aiResponse: string): UnifiedNLUResult {
    try {
      // Extract JSON from response
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('AI did not return valid JSON');
      }

      const parsed = JSON.parse(jsonMatch[0]);

      // Validate critical fields
      const requiredFields = [
        'websiteType',
        'componentsNeeded',
        'theme',
        'componentSpecs',
        'animations',
        'responsive'
      ];

      for (const field of requiredFields) {
        if (!parsed[field]) {
          throw new Error(`Missing required field: ${field}`);
        }
      }

      // Validate component specs
      const requiredComponents = ['Hero', 'FeaturedCategories', 'ExploreCategories', 'TopSellingProducts', 'CustomSection', 'Footer'];
      for (const component of requiredComponents) {
        if (!parsed.componentSpecs[component]) {
          throw new Error(`Missing component specification: ${component}`);
        }
      }

      return parsed as UnifiedNLUResult;
    } catch (error) {
      throw new Error(`Failed to parse NLU result: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}

export default UnifiedNLUPhase;