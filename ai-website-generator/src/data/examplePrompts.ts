// src/data/examplePrompts.ts

export interface ExamplePrompt {
  id: string;
  title: string;
  prompt: string;
  category: 'ecommerce' | 'portfolio' | 'business' | 'blog';
  tags: string[];
}

export const EXAMPLE_PROMPTS: ExamplePrompt[] = [
  {
    id: 'basic-ecommerce',
    title: 'Basic E-commerce Store',
    prompt: 'Create a modern e-commerce website with product listing, shopping cart, and checkout pages',
    category: 'ecommerce',
    tags: ['beginner', 'complete'],
  },
  {
    id: 'fashion-store',
    title: 'Fashion Store',
    prompt: 'Build a fashion e-commerce website with elegant design, category filters, and product image galleries',
    category: 'ecommerce',
    tags: ['fashion', 'elegant'],
  },
  {
    id: 'electronics-shop',
    title: 'Electronics Shop',
    prompt: 'Create an electronics store with product specifications, comparison features, and tech-focused design',
    category: 'ecommerce',
    tags: ['electronics', 'technical'],
  },
  {
    id: 'food-delivery',
    title: 'Food Delivery',
    prompt: 'Build a food delivery website with restaurant listings, menu browsing, and cart functionality',
    category: 'ecommerce',
    tags: ['food', 'delivery'],
  },
  {
    id: 'handmade-crafts',
    title: 'Handmade Crafts Store',
    prompt: 'Create an artisan marketplace for handmade crafts with warm, creative design and product stories',
    category: 'ecommerce',
    tags: ['crafts', 'creative'],
  },
  {
    id: 'minimal-store',
    title: 'Minimal Store',
    prompt: 'Build a minimalist e-commerce site with clean design, focus on products, and simple navigation',
    category: 'ecommerce',
    tags: ['minimal', 'clean'],
  },
  {
    id: 'luxury-brand',
    title: 'Luxury Brand Store',
    prompt: 'Create an upscale luxury brand website with premium design, elegant animations, and high-end feel',
    category: 'ecommerce',
    tags: ['luxury', 'premium'],
  },
  {
    id: 'subscription-box',
    title: 'Subscription Box Service',
    prompt: 'Build a subscription box e-commerce site with monthly plans, featured products, and testimonials',
    category: 'ecommerce',
    tags: ['subscription', 'recurring'],
  },
];

export const getPromptsByCategory = (category: ExamplePrompt['category']): ExamplePrompt[] => {
  return EXAMPLE_PROMPTS.filter(prompt => prompt.category === category);
};

export const getPromptsByTag = (tag: string): ExamplePrompt[] => {
  return EXAMPLE_PROMPTS.filter(prompt => prompt.tags.includes(tag));
};

export const getRandomPrompts = (count: number = 3): ExamplePrompt[] => {
  const shuffled = [...EXAMPLE_PROMPTS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
};

export default EXAMPLE_PROMPTS;