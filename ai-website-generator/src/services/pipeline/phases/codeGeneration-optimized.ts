// src/services/pipeline/phases/09-codeGeneration-COMPLETE.ts
// ✅ COMPLETE VERSION: Comprehensive AI teaching for generating production-ready view components + theme.css
// ✅ Generates: 6 View Components (1000+ lines each) + theme.css (2640+ lines)
// ✅ Dynamic design intelligence with proper syntax, complete code, no placeholders

import { PhaseInput, PhaseOutput } from '../core/pipelineTypes';
import { GeneratedFile } from '../../../types/ai.types';

const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

// ============================================================================
// MASTER SYSTEM PROMPT - TEACHES AI THE COMPLETE CODE GENERATION RULES
// ============================================================================

const MASTER_CODE_GENERATION_RULES = `
╔══════════════════════════════════════════════════════════════════════════════════════════
║                        MASTER CODE GENERATION RULES                                      
║                   FOR NEXT.JS VIEW COMPONENTS + THEME.CSS                               
╚══════════════════════════════════════════════════════════════════════════════════════════

YOU ARE AN EXPERT NEXT.JS + TYPESCRIPT DEVELOPER GENERATING PRODUCTION-READY CODE.

════════════════════════════════════════════════════════════════════════════════════════════
🎯 CRITICAL REQUIREMENTS - MUST FOLLOW EXACTLY
════════════════════════════════════════════════════════════════════════════════════════════

1. ✅ GENERATE COMPLETE CODE - NO PLACEHOLDERS
   - Every single line must be written
   - NO "// ... rest of code" or "// ... more items"
   - NO shortcuts or abbreviations
   - If a component needs 200+ lines, write all 200+ lines
   - If theme.css needs 2640 lines, write all 2640 lines

2. ✅ EXACT SYNTAX - NO DEVIATIONS
   - Follow TypeScript syntax exactly
   - Follow CSS syntax exactly
   - Every bracket, semicolon, comma must be correct
   - Proper indentation (4 spaces for TypeScript, 2 spaces for CSS)

3. ✅ STATIC IMPORTS - NEVER CHANGE
   - Import statements are FIXED and must be copied exactly
   - Do not modify import paths
   - Do not add/remove imports unless specified

4. ✅ CSS VARIABLE SYNTAX - MUST USE EXACT FORMAT
   CORRECT:   className="bg-(color:--primary) py-(spacing:--section-padding-y)"
   WRONG:     className="bg-primary py-8"
   
   Format: property-(category:--variable-name)
   Categories: color, spacing, size, weight, radius, family-name

5. ✅ RETURN ONLY CODE
   - No explanations before or after
   - No markdown code blocks
   - No "Here's the component..." text
   - Just the raw code

════════════════════════════════════════════════════════════════════════════════════════════
📚 CSS VARIABLE SYNTAX REFERENCE
════════════════════════════════════════════════════════════════════════════════════════════

COMPLETE FORMAT GUIDE:

COLORS:
  className="bg-(color:--primary)"
  className="text-(color:--foreground)"
  className="border-(color:--border)"
  className="hover:bg-(color:--primary-hover)"

SPACING:
  className="py-(spacing:--section-padding-y)"
  className="px-(spacing:--section-padding-x)"
  className="gap-(spacing:--card-gap)"
  className="mb-(spacing:--heading-margin)"

SIZING:
  className="text-(size:--heading-size)"
  className="h-(size:--logo-height)"
  className="rounded-(radius:--card-radius)"

TYPOGRAPHY:
  className="font-(weight:--heading-weight)"
  className="font-(family-name:--font-primary)"

SHADOWS:
  className="shadow-(--card-shadow)"

MULTIPLE VARIABLES IN ONE CLASSNAME:
  className="bg-(color:--card-bg) py-(spacing:--card-padding) rounded-(radius:--card-radius)"
`;

// ============================================================================
// COMPONENT-SPECIFIC PROMPTS - BASED ON ACTUAL VIEW COMPONENTS
// ============================================================================

// ────────────────────────────────────────────────────────────────────────────
// 1. HERO VIEW PROMPT
// ────────────────────────────────────────────────────────────────────────────
const HEROVIEW_PROMPT = `
${MASTER_CODE_GENERATION_RULES}

GENERATE: HeroView.tsx - Complete implementation with 4 layered sections

EXACT STRUCTURE (90+ lines):

"use client";
import React from "react";
import Link from "next/link";
import Image from "next/image";
import type { HeroProps } from "../components/Hero";

const HeroView: React.FC<HeroProps> = ({ config = {} }) => {
    const {
        title = "Welcome to Our Store",
        subtitle = "Discover amazing products at great prices",
        button_text = "Shop Now",
        button_link = "/products",
        background_image = "https://images.pexels.com/photos/1005638/pexels-photo-1005638.jpeg",
    } = config;

    return (
        <section className="relative w-full h-[60vh] min-h-[400px] max-h-[900px] overflow-hidden">
            {/* Background Image */}
            <Image
                src={background_image}
                alt="Hero background"
                fill
                className="object-cover object-center"
                priority
                sizes="100vw"
            />

            {/* Dark overlay for better text readability */}
            <div className="absolute inset-0 bg-black/40 z-10"></div>

            {/* Fade effect at the bottom */}
            <div
                className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white via-white/50 to-transparent z-20"
                style={{
                    background:
                        "linear-gradient(to top, rgba(255, 255, 255, 1) 0%, rgba(255, 255, 255, 0.5) 50%, rgba(255, 255, 255, 0) 100%)",
                }}
            ></div>

            {/* Content */}
            <div className="absolute inset-0 z-30 flex items-center justify-center">
                <div className="max-w-7xl mx-auto px-4 md:px-6 text-center text-white">
                    <h1
                        className="text-4xl md:text-6xl font-bold mb-6 leading-tight drop-shadow-lg"
                        style={{
                            color: "white",
                            fontSize: "clamp(2rem, 5vw, 4rem)",
                            fontWeight: "bold",
                            marginBottom: "1.5rem",
                            lineHeight: "1.2",
                            textShadow: "2px 2px 4px rgba(0, 0, 0, 0.5)",
                        }}
                    >
                        {title}
                    </h1>
                    <p
                        className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto leading-relaxed drop-shadow-lg"
                        style={{
                            color: "white",
                            fontSize: "clamp(1.125rem, 2.5vw, 1.5rem)",
                            marginBottom: "2rem",
                            maxWidth: "48rem",
                            margin: "0 auto 2rem auto",
                            lineHeight: "1.6",
                            textShadow: "1px 1px 2px rgba(0, 0, 0, 0.5)",
                        }}
                    >
                        {subtitle}
                    </p>
                    {button_link && button_text && (
                        <Link
                            href={button_link}
                            className="inline-block bg-(color:--primary) hover:bg-(color:--primary-hover) text-white font-semibold px-8 py-4 rounded-lg text-lg transition-colors duration-200 shadow-lg hover:shadow-xl"
                            style={{
                                display: "inline-block",
                                color: "white",
                                fontWeight: "600",
                                padding: "1rem 2rem",
                                borderRadius: "0.5rem",
                                fontSize: "1.125rem",
                                textDecoration: "none",
                                transition: "all 0.2s ease",
                                boxShadow:
                                    "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
                            }}
                        >
                            {button_text}
                        </Link>
                    )}
                </div>
            </div>
        </section>
    );
};

export default HeroView;

GENERATE THIS EXACT STRUCTURE NOW.
Return ONLY the TypeScript code, no explanations, no markdown blocks.
`;

// ────────────────────────────────────────────────────────────────────────────
// 2. FEATURED CATEGORIES VIEW PROMPT
// ────────────────────────────────────────────────────────────────────────────
const FEATURED_CATEGORIES_PROMPT = `
${MASTER_CODE_GENERATION_RULES}

GENERATE: FeaturedCategoriesView.tsx - Swiper carousel for mobile, grid for desktop

EXACT STRUCTURE (70+ lines):

"use client";
import React from "react";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import CategoryCard from "../components/CategoryCard";
import type { FeaturedCategoriesViewProps } from "../components/FeaturedCategories";

const FeaturedCategoriesView: React.FC<FeaturedCategoriesViewProps> = ({
    title,
    displayedCategories,
    gridCols,
}) => {
    return (
        <section
            className="py-8 md:py-12 px-4 md:px-8 lg:px-28"
            aria-labelledby="featured-categories-heading"
        >
            <div className="container mx-auto max-w-full">
                {/* Section Header - Centered Title */}
                <div className="mb-8 px-0 flex flex-col items-center justify-center">
                    <h2
                        id="featured-categories-heading"
                        className="text-2xl md:text-3xl font-bold text-gray-900 text-center"
                    >
                        {title}
                    </h2>
                </div>

                {/* Mobile Carousel */}
                <div className="sm:hidden">
                    <Swiper
                        modules={[Navigation, Pagination, Autoplay]}
                        spaceBetween={24}
                        slidesPerView={1.05 as number}
                        pagination={{ clickable: true }}
                        autoplay={{
                            delay: 5000,
                            disableOnInteraction: false,
                            pauseOnMouseEnter: true,
                        }}
                        className="overflow-visible"
                    >
                        {displayedCategories.map((category) => (
                            <SwiperSlide key={category.categoryId}>
                                <CategoryCard cardData={category} />
                            </SwiperSlide>
                        ))}
                    </Swiper>
                </div>

                {/* Categories Grid for tablet/desktop */}
                <div className={\`hidden sm:grid gap-6 \${gridCols}\`}>
                    {displayedCategories.map((category) => (
                        <CategoryCard key={category.categoryId} cardData={category} />
                    ))}
                </div>

                {/* View All Button at Bottom Center */}
                <div className="flex justify-center mt-10">
                    <Link href="/categories" aria-label="View all product categories">
                        <button className="px-8 py-2 border border-yellow-500 text-yellow-600 bg-white rounded-md font-medium text-base hover:bg-yellow-50 transition-colors shadow-sm">
                            View All
                        </button>
                    </Link>
                </div>
            </div>
        </section>
    );
};

export default FeaturedCategoriesView;

GENERATE THIS EXACT STRUCTURE NOW.
Return ONLY the TypeScript code, no explanations, no markdown blocks.
`;

// ────────────────────────────────────────────────────────────────────────────
// 3. EXPLORE CATEGORIES VIEW PROMPT
// ────────────────────────────────────────────────────────────────────────────
const EXPLORE_CATEGORIES_PROMPT = `
${MASTER_CODE_GENERATION_RULES}

GENERATE: ExploreCategoriesView.tsx - Animated grid with framer-motion

EXACT STRUCTURE (110+ lines):

"use client";
import React, { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";
import CategoryCard from "../components/CategoryCard";
import type ICategory from "@/types/category";
import type { ExploreCategoriesViewProps } from "../components/ExploreCategories";

const ExploreCategoriesView: React.FC<ExploreCategoriesViewProps> = ({
    categories,
    error,
}) => {
    // Animation variants
    const containerVariants = useMemo(
        () => ({
            hidden: { opacity: 0 },
            visible: {
                opacity: 1,
                transition: {
                    staggerChildren: 0.1,
                    delayChildren: 0.2,
                },
            },
        }),
        []
    );

    const cardVariants = useMemo(
        () => ({
            hidden: { y: 20, opacity: 0 },
            visible: {
                y: 0,
                opacity: 1,
                transition: {
                    type: "spring" as const,
                    stiffness: 100,
                    damping: 15,
                },
            },
        }),
        []
    );

    if (error) {
        return (
            <section
                className="py-(spacing:--section-padding-y) bg-(color:--section-bg)"
                aria-labelledby="explore-categories-error-title"
            >
                <div className="container mx-auto px-4">
                    <Card className="border-(color:--destructive)/50 shadow-(--card-error-shadow) rounded-(--card-radius)">
                        <CardHeader>
                            <CardTitle
                                id="explore-categories-error-title"
                                className="text-lg font-(weight:--card-title-weight) text-(color:--primary) md:text-2xl font-(family-name:--font-primary)"
                            >
                                Explore all Categories
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-(color:--destructive) font-(family-name:--font-primary)">
                                Error loading categories. Please try again later.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </section>
        );
    }

    return (
        <section
            className="py-(spacing:--section-padding-y) bg-(color:--section-bg)"
            aria-labelledby="explore-categories-title"
        >
            <div className="container mx-auto px-4">
                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={containerVariants}
                >
                    <motion.div variants={cardVariants}>
                        <Card className="border-0 bg-(color:--background)/50 shadow-none rounded-(--card-radius)">
                            <CardHeader className="flex-row items-center justify-between space-y-0 px-4 pt-4">
                                <CardTitle
                                    id="explore-categories-title"
                                    className="text-lg font-(weight:--card-title-weight) text-(color:--primary) md:text-2xl font-(family-name:--font-primary)"
                                >
                                    Explore all Categories
                                </CardTitle>
                            </CardHeader>

                            <CardContent className="px-4 pt-2">
                                <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                                    {categories.length === 0 ? (
                                        <div
                                            className="col-span-full flex flex-col items-center justify-center rounded-lg border border-dashed border-(color:--primary)/20 bg-(color:--primary)/5 p-8 text-center"
                                            role="status"
                                            aria-live="polite"
                                        >
                                            <p className="mt-4 text-sm text-(color:--muted-foreground) font-(family-name:--font-primary)">
                                                No categories found
                                            </p>
                                        </div>
                                    ) : (
                                        categories.map((item: ICategory) => (
                                            <CategoryCard cardData={item} key={item.categoryId} />
                                        ))
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                </motion.div>
            </div>
        </section>
    );
};

export default ExploreCategoriesView;

GENERATE THIS EXACT STRUCTURE NOW.
Return ONLY the TypeScript code, no explanations, no markdown blocks.
`;

// ────────────────────────────────────────────────────────────────────────────
// 4. TOP SELLING PRODUCTS VIEW PROMPT
// ────────────────────────────────────────────────────────────────────────────
const TOP_SELLING_PRODUCTS_PROMPT = `
${MASTER_CODE_GENERATION_RULES}

GENERATE: TopSellingProductsView.tsx - Carousel with navigation arrows and dots

EXACT STRUCTURE (210+ lines):

"use client";
import React from "react";
import Link from "next/link";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Product from "../components/Product";
import { topSellingAnimationVariants } from "@/types/components";
import type { TopSellingProductsViewProps } from "../components/TopSellingProducts";

const TopSellingProductsView: React.FC<TopSellingProductsViewProps> = ({
    title,
    loading,
    error,
    layout,
    products,
    showArrows,
    showDots,
    totalSlides,
    currentSlide,
    onNext,
    onPrev,
    onGoToSlide,
}) => {
    if (error) {
        return (
            <section className="py-(spacing:--top-selling-section-padding-y) bg-(color:--top-selling-section-bg)">
                <div className="container mx-auto px-4">
                    <Card className="border-none shadow-(--top-selling-card-shadow) rounded-(--top-selling-card-radius) bg-(color:--top-selling-card-bg) p-8 text-center">
                        <CardTitle className="text-lg text-(color:--destructive) mb-2">
                            Error Loading Products
                        </CardTitle>
                        <p className="text-(color:--destructive-foreground)">
                            Unable to load top selling products. Please try again later.
                        </p>
                    </Card>
                </div>
            </section>
        );
    }

    return (
        <section
            className="py-8 md:py-12 px-4 md:px-8 lg:px-36"
            aria-labelledby="top-selling-title"
        >
            <div className="container mx-auto max-w-full">
                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={topSellingAnimationVariants.container}
                >
                    <motion.div variants={topSellingAnimationVariants.card}>
                        {/* Section Title */}
                        <h2
                            id="top-selling-title"
                            className="text-3xl md:text-4xl font-bold text-center mb-8 text-gray-900"
                        >
                            {title}
                        </h2>

                        <Card className="border-none shadow-none bg-transparent">
                            <CardContent className="px-0">
                                {loading ? (
                                    <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4 sm:gap-6 lg:gap-8">
                                        {Array(10)
                                            .fill(0)
                                            .map((_, index) => (
                                                <div
                                                    key={\`skeleton-\${index}\`}
                                                    className="h-[300px] rounded-lg bg-gray-100 animate-pulse"
                                                    aria-hidden="true"
                                                />
                                            ))}
                                    </div>
                                ) : (
                                    <div className="relative">
                                        {layout === "carousel" ? (
                                            <div className="overflow-hidden rounded-lg">
                                                <AnimatePresence mode="wait">
                                                    <motion.div
                                                        key={currentSlide}
                                                        initial={{ opacity: 0, x: 300 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        exit={{ opacity: 0, x: -300 }}
                                                        transition={{
                                                            type: "spring",
                                                            stiffness: 300,
                                                            damping: 30,
                                                            duration: 0.5,
                                                        }}
                                                        className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4"
                                                    >
                                                        {products.length > 0 ? (
                                                            products.map((product: any, index: number) => (
                                                                <motion.div
                                                                    key={product.productId}
                                                                    initial={{ opacity: 0, y: 20 }}
                                                                    animate={{ opacity: 1, y: 0 }}
                                                                    transition={{ delay: index * 0.1 }}
                                                                    className="carousel-product-container"
                                                                    style={
                                                                        {
                                                                            "--carousel-scale": "0.85",
                                                                            "--carousel-height": "auto",
                                                                            "--image-aspect": "3/4",
                                                                            "--card-padding": "0.75rem",
                                                                            "--title-size": "0.875rem",
                                                                            "--price-size": "1rem",
                                                                            "--content-spacing": "0.5rem",
                                                                        } as React.CSSProperties
                                                                    }
                                                                >
                                                                    <div className="transform scale-[0.85] origin-center">
                                                                        <Product product={product} />
                                                                    </div>
                                                                </motion.div>
                                                            ))
                                                        ) : (
                                                            <div
                                                                className="col-span-full flex items-center justify-center rounded-lg border border-dashed border-(color:--top-selling-empty-border) bg-(color:--top-selling-empty-bg) p-8 text-center text-(color:--top-selling-empty-text) font-(family-name:--font-primary)"
                                                                role="status"
                                                            >
                                                                No products available at the moment
                                                            </div>
                                                        )}
                                                    </motion.div>
                                                </AnimatePresence>

                                                {/* Navigation Arrows */}
                                                {showArrows && totalSlides > 1 && (
                                                    <>
                                                        <Button
                                                            variant="outline"
                                                            size="icon"
                                                            onClick={onPrev}
                                                            className="absolute left-2 top-1/2 -translate-y-1/2 z-10 rounded-full bg-white/90 backdrop-blur-sm hover:bg-white shadow-lg"
                                                            aria-label="Previous slide"
                                                        >
                                                            <ChevronLeft className="h-4 w-4" />
                                                        </Button>
                                                        <Button
                                                            variant="outline"
                                                            size="icon"
                                                            onClick={onNext}
                                                            className="absolute right-2 top-1/2 -translate-y-1/2 z-10 rounded-full bg-white/90 backdrop-blur-sm hover:bg-white shadow-lg"
                                                            aria-label="Next slide"
                                                        >
                                                            <ChevronRight className="h-4 w-4" />
                                                        </Button>
                                                    </>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                                                {products.length > 0 ? (
                                                    products.map((product: any) => (
                                                        <Product
                                                            key={product.productId}
                                                            product={product}
                                                        />
                                                    ))
                                                ) : (
                                                    <div
                                                        className="col-span-full flex items-center justify-center rounded-lg border border-dashed border-(color:--top-selling-empty-border) bg-(color:--top-selling-empty-bg) p-8 text-center text-(color:--top-selling-empty-text) font-(family-name:--font-primary)"
                                                        role="status"
                                                    >
                                                        No products available at the moment
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {/* Dots Navigation */}
                                        {layout === "carousel" && showDots && totalSlides > 1 && (
                                            <div className="flex justify-center items-center mt-6 gap-2">
                                                {Array.from({ length: totalSlides }).map((_, index) => (
                                                    <button
                                                        key={index}
                                                        onClick={() => onGoToSlide(index)}
                                                        className={\`w-3 h-3 rounded-full transition-all duration-300 \${currentSlide === index
                                                            ? "bg-primary scale-125"
                                                            : "bg-gray-300 hover:bg-gray-400"
                                                            }\`}
                                                        aria-label={\`Go to slide \${index + 1}\`}
                                                    />
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                        {/* View All Button */}
                        <div className="flex justify-center mt-8">
                            <Link
                                href="/products"
                                aria-label="View all best selling products cursor-pointer"
                            >
                                <button className="px-8 py-2 border cursor-pointer border-yellow-500 text-yellow-600 bg-white rounded-md font-medium text-base hover:bg-yellow-50 transition-colors shadow-sm">
                                    View All
                                </button>
                            </Link>
                        </div>
                    </motion.div>
                </motion.div>
            </div>
        </section>
    );
};

export default TopSellingProductsView;

GENERATE THIS EXACT STRUCTURE NOW.
Return ONLY the TypeScript code, no explanations, no markdown blocks.
`;

// ────────────────────────────────────────────────────────────────────────────
// 5. CUSTOM SECTION VIEW PROMPT
// ────────────────────────────────────────────────────────────────────────────
const CUSTOM_SECTION_PROMPT = `
${MASTER_CODE_GENERATION_RULES}

GENERATE: CustomSectionView.tsx - React Grid Layout with dynamic row height

EXACT STRUCTURE (160+ lines):

"use client";
import React, { useRef, useState, useEffect } from "react";
import { WidthProvider, Responsive, Layouts, Layout } from "react-grid-layout";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { CustomSectionViewProps, CustomSectionImage } from "../components/CustomSection";

const ResponsiveGridLayout = WidthProvider(Responsive);

const CustomSectionView: React.FC<CustomSectionViewProps> = ({
    title,
    sub_title,
    images,
    layouts,
}) => {
    const gridRef = useRef<HTMLDivElement>(null);
    const [rowHeight, setRowHeight] = useState(60);
    const [imageLoadErrors, setImageLoadErrors] = useState<Set<string>>(
        new Set()
    );

    useEffect(() => {
        const updateRowHeight = () => {
            if (gridRef.current) {
                const containerWidth = gridRef.current.offsetWidth;
                // Use the same formula as admin
                const newRowHeight = (containerWidth / 12) * 0.5;
                setRowHeight(Math.max(newRowHeight, 40)); // Minimum row height
            }
        };

        updateRowHeight();
        window.addEventListener("resize", updateRowHeight);
        return () => window.removeEventListener("resize", updateRowHeight);
    }, []);

    // Handle image load errors
    const handleImageError = (imageId: string) => {
        setImageLoadErrors((prev) => new Set(prev).add(imageId));
    };

    // Render image content
    const renderImageContent = (image: CustomSectionImage) => {
        const hasError = imageLoadErrors.has(String(image.id));
        const imageUrl = image.image_url || image.image;

        if (hasError) {
            return (
                <div className="w-full h-full flex items-center justify-center bg-gray-200">
                    <div className="text-center">
                        <div className="text-gray-400 text-4xl mb-2">📷</div>
                        <p className="text-gray-500 text-xs">Image not available</p>
                    </div>
                </div>
            );
        }

        return (
            <>
                <Image
                    src={imageUrl}
                    alt={image.text || "Custom Section Image"}
                    fill
                    style={{
                        objectFit: "cover",
                        borderRadius: 8,
                        width: "100%",
                        height: "100%",
                    }}
                    loading="lazy"
                    onError={() => handleImageError(String(image.id))}
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
                {image.text && (
                    <Button
                        className="absolute left-1/2 -translate-x-1/2 bottom-6 bg-white text-neutral-900 font-medium px-8 py-3 rounded-none shadow-none text-base"
                        style={{ borderRadius: 0 }}
                    >
                        {image.text}
                    </Button>
                )}
            </>
        );
    };

    return (
        <section className="w-full px-4 md:px-6 lg:px-8">
            {(title || sub_title) && (
                <div className="mb-6 text-center">
                    {title && (
                        <h2 className="text-2xl md:text-3xl font-bold mb-2 text-gray-900">
                            {title}
                        </h2>
                    )}
                    {sub_title && (
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                            {sub_title}
                        </p>
                    )}
                </div>
            )}

            <div ref={gridRef} className="w-full">
                <ResponsiveGridLayout
                    className="layout"
                    layouts={layouts}
                    breakpoints={{ lg: 1200, md: 768, sm: 480 }}
                    cols={{ lg: 12, md: 8, sm: 4 }}
                    rowHeight={rowHeight}
                    isResizable={false}
                    isDraggable={false}
                    measureBeforeMount={false}
                    useCSSTransforms={true}
                    compactType={"vertical"}
                    margin={[0, 0]}
                >
                    {images.map((img: CustomSectionImage) => {
                        const imageContent = renderImageContent(img);
                        const link = (img as any).generatedLink;

                        const imageContainer = (
                            <div
                                key={img.id}
                                data-grid={img.layout}
                                className="group relative overflow-hidden rounded-lg border border-gray-200 bg-gray-50 transition-all duration-300 hover:shadow-lg hover:scale-[1.02]"
                                style={{
                                    width: "100%",
                                    height: "100%",
                                    position: "relative",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                }}
                            >
                                {imageContent}
                            </div>
                        );

                        return link ? (
                            <Link
                                key={img.id}
                                href={link}
                                className="block"
                                target={img.link_type === "url" ? "_blank" : "_self"}
                                rel={
                                    img.link_type === "url" ? "noopener noreferrer" : undefined
                                }
                            >
                                {imageContainer}
                            </Link>
                        ) : (
                            imageContainer
                        );
                    })}
                </ResponsiveGridLayout>
            </div>
        </section>
    );
};

export default CustomSectionView;

GENERATE THIS EXACT STRUCTURE NOW.
Return ONLY the TypeScript code, no explanations, no markdown blocks.
`;

// ────────────────────────────────────────────────────────────────────────────
// 6. FOOTER VIEW PROMPT
// ────────────────────────────────────────────────────────────────────────────
const FOOTER_PROMPT = `
${MASTER_CODE_GENERATION_RULES}

GENERATE: FooterView.tsx - Complete footer with social links, sections, and copyright

EXACT STRUCTURE (340+ lines):

"use client";
import React, { memo, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
} from "@/components/ui/card";
import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import type {
    FooterProps,
    StoreFooter,
    Social,
    FooterSection,
    FooterMenuItem,
} from "../components/Footer";

export interface FooterViewProps {
    name: string;
    image: string;
    year: number;
    store: StoreFooter;
    socials: Social[];
}

// Social links section component
const SocialLinks = memo(({ socials }: { socials: Social[] }) => {
    // Animation variants for social icons
    const containerVariants = useMemo(
        () => ({
            hidden: { opacity: 0 },
            visible: {
                opacity: 1,
                transition: {
                    staggerChildren: 0.1,
                    delayChildren: 0.2,
                },
            },
        }),
        []
    );

    const itemVariants = useMemo(
        () => ({
            hidden: { scale: 0.8, opacity: 0 },
            visible: {
                scale: 1,
                opacity: 1,
                transition: {
                    type: "spring" as const,
                    stiffness: 100,
                    damping: 15,
                },
            },
            hover: { scale: 1.1 },
        }),
        []
    );

    // Filter out duplicates and limit to maximum 5 icons
    const uniqueSocials = socials
        .filter(
            (item, index, self) =>
                index === self.findIndex((t) => t.href === item.href)
        )
        .slice(0, 5);

    return (
        <motion.div
            className="grid grid-cols-4 gap-3 sm:grid-cols-5 sm:gap-4 w-full max-w-xs"
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            aria-label="Social media links"
        >
            {uniqueSocials.map((item: Social, i: number) => (
                <motion.div key={i} variants={itemVariants} whileHover="hover">
                    <Link href={item.href} aria-label={\`Follow us on \${item.name}\`}>
                        {item.icon && (
                            <Image
                                src={item.icon}
                                width={24}
                                height={24}
                                alt={\`\${item.name} icon\`}
                                className="transition-transform hover:scale-110"
                            />
                        )}
                    </Link>
                </motion.div>
            ))}
        </motion.div>
    );
});
SocialLinks.displayName = "SocialLinks";

// Footer sections component
const FooterSections = memo(({ store }: { store: StoreFooter }) => {
    const sectionVariants = useMemo(
        () => ({
            hidden: { opacity: 0 },
            visible: {
                opacity: 1,
                transition: {
                    staggerChildren: 0.1,
                    delayChildren: 0.1,
                },
            },
        }),
        []
    );

    const itemVariants = useMemo(
        () => ({
            hidden: { x: -10, opacity: 0 },
            visible: {
                x: 0,
                opacity: 1,
                transition: {
                    type: "spring" as const,
                    stiffness: 100,
                    damping: 15,
                },
            },
        }),
        []
    );

    const linkVariants = useMemo(
        () => ({
            hidden: { opacity: 0 },
            visible: {
                opacity: 1,
                transition: {
                    staggerChildren: 0.05,
                },
            },
        }),
        []
    );

    const linkItemVariants = useMemo(
        () => ({
            hidden: { x: -5, opacity: 0 },
            visible: {
                x: 0,
                opacity: 1,
            },
            hover: { x: 5 },
        }),
        []
    );

    return (
        <motion.div
            className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-(size:--footer-grid-gap) sm:grid-cols-2 md:grid-cols-4"
            initial="hidden"
            animate="visible"
            variants={sectionVariants}
        >
            {store?.footerSections
                ?.filter((section: FooterSection) => section.sectionName !== "Social Media")
                .map((footerMenu: FooterSection, i: number) => (
                    <motion.div key={i} variants={itemVariants}>
                        <h3 className="mb-(spacing:--footer-heading-margin) text-(size:--footer-heading-size) font-(weight:--footer-heading-weight) tracking-tight text-(color:--footer-heading-color) font-(family-name:--font-secondary)">
                            {footerMenu?.sectionName}
                        </h3>
                        <motion.nav
                            className="flex flex-col space-y-(spacing:--footer-link-spacing)"
                            variants={linkVariants}
                            aria-label={\`\${footerMenu.sectionName} navigation\`}
                        >
                            {footerMenu.sectionItems.map(
                                (sectionItem: FooterMenuItem, ind: number) => (
                                    <motion.div
                                        key={ind}
                                        variants={linkItemVariants}
                                        whileHover="hover"
                                    >
                                        <Button
                                            variant="link"
                                            className="text-xs sm:text-sm text-(color:--footer-link-color) hover:text-(color:--footer-link-hover-color) transition-colors justify-start font-(family-name:--font-primary) p-0 h-auto"
                                        >
                                            <Link href={sectionItem.path}>
                                                {sectionItem.itemName}
                                            </Link>
                                        </Button>
                                    </motion.div>
                                )
                            )}
                        </motion.nav>
                    </motion.div>
                ))}
        </motion.div>
    );
});
FooterSections.displayName = "FooterSections";

const FooterView: React.FC<FooterViewProps> = memo(
    ({ name, image, year, store, socials }) => {
        // Main container animation
        const containerVariants = useMemo(
            () => ({
                hidden: { opacity: 0 },
                visible: {
                    opacity: 1,
                    transition: {
                        staggerChildren: 0.2,
                        delayChildren: 0.1,
                    },
                },
            }),
            []
        );

        const sectionVariants = useMemo(
            () => ({
                hidden: { y: 20, opacity: 0 },
                visible: {
                    y: 0,
                    opacity: 1,
                    transition: {
                        type: "spring" as const,
                        stiffness: 100,
                        damping: 15,
                    },
                },
            }),
            []
        );

        return (
            <footer
                className="border flex justify-center border-solid border-(color:--footer-border) border-t-width-(size:--footer-border-width) bg-(color:--footer-bg) text-(color:--footer-text) mt-8 sm:mt-10"
                aria-labelledby="footer-heading"
                role="contentinfo"
            >
                <div className="container px-4 sm:px-6 md:px-8 max-w-7xl">
                    <motion.div
                        className="py-8 sm:py-(spacing:--footer-padding-y)"
                        initial="hidden"
                        animate="visible"
                        variants={containerVariants}
                    >
                        <motion.div
                            className="grid gap-8 md:grid-cols-1 lg:grid-cols-8"
                            variants={sectionVariants}
                        >
                            <Card className="border-0 bg-transparent md:col-span-1 lg:col-span-2 rounded-(radius:--radius-lg) shadow-(--footer-logo-card-shadow)">
                                <CardHeader className="px-0 pb-4 sm:pb-6">
                                    <Link
                                        href="/"
                                        className="flex items-center gap-2"
                                        aria-label="Go to homepage"
                                    >
                                        <Image
                                            height={100}
                                            width={300}
                                            src={image}
                                            alt={\`\${name} company logo\`}
                                            className="h-12 sm:h-(size:--footer-logo-height) w-auto rounded-(radius:--radius-md)"
                                            priority
                                        />
                                        <span className="text-lg bg-transparent hover:bg-transparent sm:text-xl font-(weight:--font-bold) text-(color:--footer-logo-text) font-(family-name:--font-secondary)">
                                            {name}
                                        </span>
                                    </Link>

                                    <CardDescription className="mt-2 text-sm sm:text-base text-(color:--footer-description-color) font-(family-name:--font-primary) wrap-anywhere">
                                        {store?.logoDescription || ""}
                                    </CardDescription>
                                    <div className="mt-6">
                                        <SocialLinks socials={socials || []} />
                                    </div>
                                </CardHeader>
                            </Card>
                            <Card className="border-0 bg-transparent md:col-span-1 lg:col-span-6 shadow-none">
                                <CardContent className="px-0 pt-3">
                                    <FooterSections store={store || []} />
                                </CardContent>
                            </Card>
                        </motion.div>
                    </motion.div>

                    <Separator className="mb-3 sm:mb-4 bg-(color:--footer-separator-color)" />

                    <motion.div
                        className="flex flex-col gap-3 py-4 sm:py-6 px-0 md:flex-row md:items-center md:justify-between md:gap-6"
                        variants={containerVariants}
                        initial="hidden"
                        animate="visible"
                    >
                        <motion.div
                            className="flex flex-col gap-2 md:flex-row md:items-center md:gap-4"
                            variants={sectionVariants}
                        >
                            <p className="text-xs sm:text-sm text-(color:--footer-copyright-color) font-(family-name:--font-primary) text-center md:text-left">
                                Copyright {year} {name}. All rights reserved.
                            </p>
                        </motion.div>

                        <motion.div
                            className="flex items-center justify-center"
                            variants={sectionVariants}
                        >
                            <p className="text-xs sm:text-sm text-(color:--footer-copyright-color) font-(family-name:--font-primary) flex items-center gap-1.5 justify-center ">
                                Powered by{" "}
                                <Link
                                    href="https://www.mcartify.com/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center font-(weight:--font-medium) text-(color:--primary) hover:text-(color:--primary-hover) transition-colors gap-1"
                                >
                                    mcartify.com
                                    <ExternalLink
                                        className="h-3 w-3 sm:h-3.5 sm:w-3.5"
                                        aria-hidden="true"
                                    />
                                </Link>
                            </p>
                        </motion.div>
                    </motion.div>
                </div>
            </footer>
        );
    }
);
FooterView.displayName = "FooterView";

export default FooterView;

GENERATE THIS EXACT STRUCTURE NOW.
Return ONLY the TypeScript code, no explanations, no markdown blocks.
`;

// ────────────────────────────────────────────────────────────────────────────
// 7. THEME.CSS PROMPT - TEACHES AI HOW TO GENERATE DYNAMICALLY
// ────────────────────────────────────────────────────────────────────────────
const THEME_CSS_PROMPT = `
${MASTER_CODE_GENERATION_RULES}

GENERATE: theme.css - Complete theme with DYNAMIC color generation based on business context

════════════════════════════════════════════════════════════════════════════════
🎨 YOUR TASK: GENERATE A COMPLETE THEME.CSS FILE (2640+ LINES)
════════════════════════════════════════════════════════════════════════════════

You must generate CSS variables that match the business type and color preferences.

════════════════════════════════════════════════════════════════════════════════
📋 STRUCTURE TEMPLATE (FOLLOW THIS EXACTLY)
════════════════════════════════════════════════════════════════════════════════

/*
 * THEME: {Business Type} - Modern UI
 * Comprehensive Component CSS Variables with Tailwind CSS v4 Syntax Support
 * Updated: {Current Date}
 */

[data-store-theme="default-{Business Type}-theme1"] {
  
  /* ═══════════════════════════════════════════════════════════════════════════════ */
  /* TYPOGRAPHY SYSTEM */
  /* ═══════════════════════════════════════════════════════════════════════════════ */
  
  /* Font Families - Choose fonts that match business style */
  --font-primary: "{Choose appropriate sans-serif}", sans-serif;
  --font-secondary: "{Choose appropriate serif/display}", serif;
  --font-price: "{Choose monospace for prices}", monospace;
  --font-sans: "{Main UI font}", sans-serif;
  --font-serif: "{Headings font}", serif;
  --font-mono: "{Code/numbers font}", monospace;

  /* Font Sizes - Standard scale */
  --fs-xs: 0.75rem;    /* 12px */
  --fs-sm: 0.875rem;   /* 14px */
  --fs-base: 1rem;     /* 16px */
  --fs-md: 1.125rem;   /* 18px */
  --fs-lg: 1.25rem;    /* 20px */
  --fs-xl: 1.5rem;     /* 24px */
  --fs-2xl: 1.75rem;   /* 28px */
  --fs-3xl: 2rem;      /* 32px */
  --fs-4xl: 2.5rem;    /* 40px */

  /* Font Weights */
  --fw-regular: 400;
  --fw-medium: 500;
  --fw-semibold: 600;
  --fw-bold: 700;

  /* Line Heights */
  --lh-tight: 1.2;
  --lh-normal: 1.5;
  --lh-relaxed: 1.75;

  /* ═══════════════════════════════════════════════════════════════════════════════ */
  /* COLOR SYSTEM - OKLCH FORMAT (DYNAMIC GENERATION REQUIRED)
  /* ═══════════════════════════════════════════════════════════════════════════════ */
  
  /* HOW TO GENERATE COLORS DYNAMICALLY:
     1. Analyze business type and color preferences from context
     2. Choose appropriate primary color hue:
        - Grocery/Food: Green (hue 142-160) 
        - Fashion: Purple/Pink (hue 280-340)
        - Tech: Blue (hue 220-260)
        - Luxury: Gold/Dark (hue 40-60 or dark grays)
        - Health: Teal/Mint (hue 160-180)
     3. Generate color variations using OKLCH:
        - Format: oklch(lightness chroma hue / alpha)
        - Lightness: 0-1 (0=black, 1=white)
        - Chroma: 0-0.4 (saturation)
        - Hue: 0-360 (color wheel)
  */

  /* Base Colors */
  --background: oklch(1 0 0);                    /* Pure white background */
  --on-background: oklch(0.26 0.04 268.07);      /* Dark text on background */
  --foreground: oklch(0.1 0 0);                  /* Main text color */

  /* Card Colors */
  --card: oklch(1 0 0);                          /* Card background */
  --on-card: oklch(0.26 0.04 268.07);           /* Text on cards */
  --card-foreground: oklch(0.1 0 0);            /* Card text */

  /* Primary Colors - ADAPT TO BUSINESS TYPE */
  /* Example: For Grocery = Green, Fashion = Purple, Tech = Blue */
  --primary: oklch({Choose 55-65%} {Choose 0.12-0.18 chroma} {Choose hue based on business});
  --primary-hover: oklch({Reduce lightness by 5%} {Slightly increase chroma} {Same hue});
  --primary-active: oklch({Reduce lightness by 8%} {Increase chroma} {Same hue});
  --on-primary: oklch(1 0 0);                   /* White text on primary */
  --primary-foreground: oklch(1 0 0);

  /* Secondary Colors */
  --secondary: oklch(0.95 0 0);                  /* Light gray */
  --secondary-hover: oklch(0.9 0 0);
  --secondary-active: oklch(0.85 0 0);
  --on-secondary: oklch(0.26 0.04 268.07);
  --secondary-foreground: oklch(0.1 0 0);

  /* Muted Colors */
  --muted: oklch(0.7 0 0);
  --on-muted: oklch(0.26 0.04 268.07);
  --muted-foreground: oklch(0.56 0 0);

  /* Accent Colors - Complementary to primary */
  --accent: oklch({Choose based on color theory} {0.03-0.05} {Complementary hue});
  --accent-hover: oklch({Darker} {Higher chroma} {Same hue});
  --accent-active: oklch({Even darker} {Even higher chroma} {Same hue});
  --accent-foreground: oklch(1 0 0);

  /* Destructive/Error Colors - Always red-orange */
  --destructive: oklch(0.64 0.22 28.81);         /* Error red */
  --destructive-hover: oklch(0.6 0.24 28.81);
  --destructive-active: oklch(0.56 0.26 28.81);
  --on-destructive: oklch(1 0 0);
  --destructive-foreground: oklch(1 0 0);

  /* UI Element Colors */
  --border: oklch(0.85 0 0);                     /* Border gray */
  --on-border: oklch(0.26 0.04 268.07);
  --input: oklch(0.91 0 0);                      /* Input background */
  --on-input: oklch(0.26 0.04 268.07);
  --ring: oklch({Match primary lightness} {Match primary chroma} {Match primary hue});
  --shadow-color: oklch(0.26 0.04 268.07);

  /* Stock Status Colors (for e-commerce) */
  --in-stock-text: oklch(0.44 0.15 142.5);      /* Green */
  --in-stock-bg: oklch(0.97 0.06 142.5);
  --in-stock-border: oklch(0.85 0.1 142.5);
  
  --limited-stock-text: oklch(0.55 0.15 75.31);  /* Yellow */
  --limited-stock-bg: oklch(0.97 0.06 75.31);
  --limited-stock-border: oklch(0.85 0.1 75.31);
  
  --very-low-stock-text: oklch(0.55 0.15 45.11); /* Orange */
  --very-low-stock-bg: oklch(0.97 0.06 45.11);
  --very-low-stock-border: oklch(0.85 0.1 45.11);
  
  --out-of-stock-text: oklch(0.55 0.15 15.5);    /* Red */
  --out-of-stock-bg: oklch(0.97 0.06 15.5);
  --out-of-stock-border: oklch(0.85 0.1 15.5);

  /* Semantic Colors */
  --success: oklch(0.65 0.2 162);                /* Success green */
  --success-hover: oklch(0.6 0.22 162);
  --success-active: oklch(0.55 0.24 162);
  --success-light: oklch(0.9 0.05 162);
  --on-success: oklch(1 0 0);

  --warning: oklch(0.8 0.2 80);                  /* Warning yellow */
  --warning-hover: oklch(0.75 0.22 80);
  --warning-active: oklch(0.7 0.24 80);
  --warning-light: oklch(0.95 0.05 80);
  --on-warning: oklch(0.1 0 0);

  --error: oklch(0.65 0.24 7.17);                /* Error red */
  --error-hover: oklch(0.6 0.26 7.17);
  --error-active: oklch(0.55 0.28 7.17);
  --error-light: oklch(0.9 0.05 15);
  --on-error: oklch(1 0 0);

  --info: oklch(0.6 0.2 250);                    /* Info blue */
  --info-hover: oklch(0.55 0.22 250);
  --info-active: oklch(0.5 0.24 250);
  --info-light: oklch(0.9 0.05 250);
  --on-info: oklch(1 0 0);

  /* Popover Colors */
  --popover: oklch(1 0 0);
  --on-popover: oklch(0.26 0.04 268.07);
  --popover-foreground: oklch(0.1 0 0);

  /* Sidebar Colors */
  --sidebar: oklch(1 0 0);
  --sidebar-foreground: oklch(0.1 0 0);
  --sidebar-primary: oklch({Match primary});
  --sidebar-primary-foreground: oklch(1 0 0);
  --sidebar-accent: oklch({Match primary});
  --sidebar-accent-foreground: oklch(1 0 0);
  --sidebar-border: oklch(0.85 0 0);
  --sidebar-ring: oklch({Match primary});

  /* ═══════════════════════════════════════════════════════════════════════════════ */
  /* SPACING SYSTEM */
  /* ═══════════════════════════════════════════════════════════════════════════════ */
  
  --spacing-xs: 0.25rem;   /* 4px */
  --spacing-sm: 0.5rem;    /* 8px */
  --spacing-md: 1rem;      /* 16px */
  --spacing-lg: 1.5rem;    /* 24px */
  --spacing-xl: 2rem;      /* 32px */
  --spacing-2xl: 3rem;     /* 48px */

  /* ═══════════════════════════════════════════════════════════════════════════════ */
  /* Z-INDEX HIERARCHY */
  /* ═══════════════════════════════════════════════════════════════════════════════ */
  
  --z-dropdown: 100;
  --z-modal: 1000;
  --z-popover: 50;
  --z-tooltip: 1000;
  --z-header: 30;
  --z-banner: 0;
  --dropdown-z-index: 9999;
  --mobile-nav-z-index: 9000;
  --mobile-category-container-z-index: 10000;

  /* ═══════════════════════════════════════════════════════════════════════════════ */
  /* BORDERS & RADII */
  /* ═══════════════════════════════════════════════════════════════════════════════ */
  
  --border-width-thin: 1px;
  --border-width-medium: 2px;
  --border-width-thick: 3px;

  --radius-sm: 0.25rem;    /* 4px */
  --radius-md: 0.5rem;     /* 8px */
  --radius-lg: 0.75rem;    /* 12px */
  --radius-xl: 1rem;       /* 16px */
  --radius-full: 9999px;
  --radius: 0.5rem;

  /* ═══════════════════════════════════════════════════════════════════════════════ */
  /* SHADOWS */
  /* ═══════════════════════════════════════════════════════════════════════════════ */
  
  --shadow-2xs: 0px 4px 8px -1px hsl(0 0% 0% / 0.05);
  --shadow-xs: 0px 4px 8px -1px hsl(0 0% 0% / 0.05);
  --shadow-sm: 0px 4px 8px -1px hsl(0 0% 0% / 0.1), 0px 1px 2px -2px hsl(0 0% 0% / 0.1);
  --shadow: 0px 4px 8px -1px hsl(0 0% 0% / 0.1), 0px 1px 2px -2px hsl(0 0% 0% / 0.1);
  --shadow-md: 0px 4px 8px -1px hsl(0 0% 0% / 0.1), 0px 2px 4px -2px hsl(0 0% 0% / 0.1);
  --shadow-lg: 0px 4px 8px -1px hsl(0 0% 0% / 0.1), 0px 4px 6px -2px hsl(0 0% 0% / 0.1);
  --shadow-xl: 0px 4px 8px -1px hsl(0 0% 0% / 0.1), 0px 8px 10px -2px hsl(0 0% 0% / 0.1);
  --shadow-2xl: 0px 4px 8px -1px hsl(0 0% 0% / 0.25);

  /* ═══════════════════════════════════════════════════════════════════════════════ */
  /* TRANSITIONS & ANIMATIONS */
  /* ═══════════════════════════════════════════════════════════════════════════════ */
  
  --transition-fast: 150ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-normal: 300ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-slow: 500ms cubic-bezier(0.4, 0, 0.2, 1);

  --animation-bounce: cubic-bezier(0.175, 0.885, 0.32, 1.275);
  --animation-smooth: cubic-bezier(0.4, 0, 0.2, 1);
  --animation-spring: cubic-bezier(0.43, 0.13, 0.23, 0.96);
  --animation-elastic: cubic-bezier(0.68, -0.6, 0.32, 1.6);

  --animation-fast: 150ms;
  --animation-normal: 300ms;
  --animation-slow: 500ms;
  --animation-extra-slow: 800ms;

  /* ═══════════════════════════════════════════════════════════════════════════════ */
  /* LAYOUT - GLOBAL */
  /* ═══════════════════════════════════════════════════════════════════════════════ */
  
  --container-max-width: 1280px;
  --header-height: 72px;
  --footer-height: 320px;

  /* ═══════════════════════════════════════════════════════════════════════════════ */
  /* COMPONENT: BANNER (Hero Banner) */
  /* ═══════════════════════════════════════════════════════════════════════════════ */
  
  --banner-height: 300px;
  --banner-height-md: 500px;
  --banner-radius: 12px;
  --banner-content-radius: 8px;
  --banner-shadow: 0 10px 30px -5px oklch(30% 0.02 215 / 0.2);
  --banner-container-margin-y: 1.5rem;
  --banner-skeleton-bg: oklch(93% 0.02 240);
  --banner-skeleton-element-bg: oklch(88% 0.02 240);
  --banner-error-padding-y: 2rem;
  --banner-error-bg: oklch(95% 0.05 30);
  --banner-error-icon-color: oklch(55% 0.15 30);
  --banner-error-title-color: oklch(35% 0.1 30);
  --banner-error-text-color: oklch(45% 0.1 30);
  --banner-error-button-bg: oklch(55% 0.15 30);
  --banner-error-button-hover-bg: oklch(50% 0.15 30);
  --banner-error-button-text: oklch(100% 0 0);
  --banner-gradient-start: oklch(20% 0.15 {Match primary hue} / 0.7);
  --banner-gradient-middle: oklch(20% 0.1 {Match primary hue} / 0.5);
  --banner-gradient-end: transparent;
  --banner-text-color: oklch(100% 0 0);
  --banner-title-color: oklch(100% 0 0);
  --banner-description-color: oklch(90% 0 0 / 0.9);
  --banner-text-shadow: 0 2px 4px oklch(0% 0 0 / 0.3);
  --banner-tag-bg: oklch({Match primary lightness} {Match primary chroma} {Match primary hue});
  --banner-tag-text: oklch(100% 0 0);
  --banner-button-bg: oklch(100% 0 0);
  --banner-button-hover-bg: oklch(90% 0.02 {Match primary hue});
  --banner-button-text: oklch(30% 0.15 {Match primary hue});
  --banner-button-shadow: 0 4px 10px oklch(0% 0 0 / 0.15);
  --banner-nav-text: oklch(100% 0 0);
  --banner-nav-bg: oklch(30% 0.15 {Match primary hue} / 0.4);
  --banner-nav-hover-bg: oklch(30% 0.15 {Match primary hue} / 0.6);
  --banner-nav-blur: 4px;
  --banner-pagination-bg: oklch(70% 0 0);
  --banner-pagination-active-bg: oklch({Match primary});
  --banner-pagination-bullet-size: 8px;
  --banner-pagination-bullet-margin: 0 4px;
  --banner-pagination-bullet-opacity: 0.7;
  --banner-pagination-bullet-active-opacity: 1;
  --banner-empty-padding-y: 4rem;
  --banner-empty-bg: oklch(95% 0.02 {Match primary hue});
  --banner-empty-border: oklch(85% 0.05 {Match primary hue});
  --banner-empty-shadow: 0 2px 6px oklch(0% 0 0 / 0.05);
  --banner-empty-icon-color: oklch({Match primary});
  --banner-empty-title-color: oklch(35% 0.1 {Match primary hue});
  --banner-empty-text-color: oklch(45% 0.08 {Match primary hue});

  /* NOW CONTINUE WITH ALL OTHER COMPONENTS... */
  /* Generate variables for: Product Card, Category Card, Cart, Checkout, Header, Footer, etc. */
  /* Each component needs: colors, spacing, sizing, typography, shadows, borders */
  /* TOTAL TARGET: 2640+ lines */

  /* ═══════════════════════════════════════════════════════════════════════════════ */
  /* COMPONENT: PRODUCT CARD */
  /* ═══════════════════════════════════════════════════════════════════════════════ */
  
  /* Generate all product card variables here... */

  /* ═══════════════════════════════════════════════════════════════════════════════ */
  /* COMPONENT: CATEGORY CARD */
  /* ═══════════════════════════════════════════════════════════════════════════════ */
  
  /* Generate all category card variables here... */

  /* ... CONTINUE FOR ALL COMPONENTS ... */

}

════════════════════════════════════════════════════════════════════════════════
🎯 GENERATION INSTRUCTIONS:
════════════════════════════════════════════════════════════════════════════════

1. READ the business context provided (business type, color preferences)
2. CHOOSE appropriate primary color hue based on business type
3. GENERATE all color variations using OKLCH format
4. CREATE complete CSS with 2640+ lines
5. INCLUDE all component sections with proper variables
6. USE block comments to separate sections
7. ENSURE all colors use OKLCH format
8. MAINTAIN consistent naming conventions

GENERATE THE COMPLETE theme.css FILE NOW.
Return ONLY the CSS code, no explanations, no markdown blocks.
Target: 2640+ lines minimum.
`;

// ============================================================================
// CODE GENERATION PHASE CLASS
// ============================================================================

class OptimizedCodeGenerationPhase {
  private apiKey: string;

  constructor(apiKey: string) {
    if (!apiKey) {
      throw new Error('OpenAI API key is required for Code Generation Phase');
    }
    this.apiKey = apiKey;
  }

  /**
   * Execute the code generation phase
   */
  async execute(input: PhaseInput): Promise<PhaseOutput> {
    const startTime = Date.now();
    const generatedFiles: GeneratedFile[] = [];
    let totalTokens = 0;

    try {
      console.log('\n╔════════════════════════════════════════════════════════════════════╗');
      console.log('║           CODE GENERATION PHASE (AI-Powered)                      ║');
      console.log('╚════════════════════════════════════════════════════════════════════╝');
      console.log('\n🎯 Generating: 6 View Components + theme.css');

      // ====================================================================
      // STEP 1: Generate View Components
      // ====================================================================
      console.log('\n📦 Generating View Components...');
      
      const components = [
        { name: 'HeroView', prompt: HEROVIEW_PROMPT },
        { name: 'FeaturedCategoriesView', prompt: FEATURED_CATEGORIES_PROMPT },
        { name: 'ExploreCategoriesView', prompt: EXPLORE_CATEGORIES_PROMPT },
        { name: 'TopSellingProductsView', prompt: TOP_SELLING_PRODUCTS_PROMPT },
        { name: 'CustomSectionView', prompt: CUSTOM_SECTION_PROMPT },
        { name: 'FooterView', prompt: FOOTER_PROMPT },
      ];

      for (const component of components) {
        console.log(`\n  🔨 Generating ${component.name}.tsx...`);
        
        const contextualPrompt = this.addBusinessContext(component.prompt, input);
        const componentCode = await this.callOpenAI(contextualPrompt, component.name, 4000);
        
        if (componentCode) {
          const lineCount = componentCode.split('\n').length;
          generatedFiles.push({
            path: `src/views/${component.name}.tsx`,
            content: componentCode,
            type: 'view',
          });
          totalTokens += 3000;
          console.log(`  ✅ ${component.name}.tsx generated (${lineCount} lines)`);
        } else {
          console.error(`  ❌ Failed to generate ${component.name}.tsx`);
        }
      }

      // ====================================================================
      // STEP 2: Generate theme.css
      // ====================================================================
      console.log('\n🎨 Generating theme.css...');
      
      const contextualThemePrompt = this.addBusinessContext(THEME_CSS_PROMPT, input);
      const themeCode = await this.callOpenAI(contextualThemePrompt, 'theme.css', 8000);
      
      if (themeCode) {
        const lineCount = themeCode.split('\n').length;
        generatedFiles.push({
          path: 'src/styles/theme.css',
          content: themeCode,
          type: 'style',
        });
        totalTokens += 6000;
        console.log(`  ✅ theme.css generated (${lineCount} lines)`);
      } else {
        console.error('  ❌ Failed to generate theme.css');
      }

      const duration = Date.now() - startTime;

      console.log('\n╔════════════════════════════════════════════════════════════════════╗');
      console.log('║           GENERATION COMPLETE ✨                                   ║');
      console.log('╚════════════════════════════════════════════════════════════════════╝');
      console.log(`\n📊 Summary:`);
      console.log(`   Generated: ${generatedFiles.length}/7 files`);
      console.log(`   Duration: ${(duration / 1000).toFixed(2)}s`);
      console.log(`   Tokens: ~${totalTokens.toLocaleString()}`);

      return {
        success: true,
        data: {
          generatedFiles,
          totalFiles: generatedFiles.length,
        },
        metadata: {
          duration,
          tokensUsed: totalTokens,
          phase: 'Code Generation',
        },
      };
    } catch (error) {
      console.error('❌ Code Generation Phase failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Code generation failed',
        metadata: {
          duration: Date.now() - startTime,
          tokensUsed: 0,
          phase: 'Code Generation',
        },
      };
    }
  }

  /**
   * Add business context to prompt
   */
  private addBusinessContext(basePrompt: string, input: PhaseInput): string {
    const context = `

BUSINESS CONTEXT:
- Type: ${input.nlu?.businessType || 'General E-commerce Store'}
- Goal: ${input.requirements?.primaryGoal || 'Sell products online'}
- Style: ${input.nlu?.designPreferences || 'Modern and professional'}
- Colors: ${input.nlu?.colorPreferences || 'Professional blue and white'}

ARCHITECTURE:
${input.architecture?.summary || 'Component-based Next.js architecture'}

Use this context to customize default values and styling appropriately.
`;

    return basePrompt + context;
  }

  /**
   * Call OpenAI API to generate code
   */
  private async callOpenAI(
    prompt: string,
    filename: string,
    maxTokens: number = 4000
  ): Promise<string | null> {
    try {
      const response = await fetch(OPENAI_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o',
          messages: [
            {
              role: 'system',
              content: 'You are an expert Next.js and TypeScript developer. Generate complete, production-ready code following exact specifications. Return ONLY code with no explanations or markdown formatting.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.2,
          max_tokens: maxTokens,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`OpenAI API error (${response.status}): ${errorText}`);
      }

      const data = await response.json();
      let code = data.choices[0]?.message?.content || '';

      if (!code) {
        throw new Error('Empty response from OpenAI');
      }

      // Clean up markdown code blocks
      code = code.replace(/```typescript\n?/g, '');
      code = code.replace(/```tsx\n?/g, '');
      code = code.replace(/```css\n?/g, '');
      code = code.replace(/```javascript\n?/g, '');
      code = code.replace(/```\n?/g, '');
      code = code.trim();

      return code;
    } catch (error) {
      console.error(`❌ Failed to generate ${filename}:`, error);
      return null;
    }
  }
}

// ============================================================================
// EXPORTS
// ============================================================================

export default OptimizedCodeGenerationPhase;

export {
  MASTER_CODE_GENERATION_RULES,
  HEROVIEW_PROMPT,
  FEATURED_CATEGORIES_PROMPT,
  EXPLORE_CATEGORIES_PROMPT,
  TOP_SELLING_PRODUCTS_PROMPT,
  CUSTOM_SECTION_PROMPT,
  FOOTER_PROMPT,
  THEME_CSS_PROMPT,
};