// src/utils/constants.ts

export const APP_NAME = 'Website Generator AI';
export const APP_VERSION = '1.0.0';
export const APP_DESCRIPTION = 'AI-powered website builder';

/**
 * API Configuration - Now flexible and environment-driven
 * These are defaults that can be overridden via environment variables:
 * VITE_OPENAI_MODEL, VITE_OPENAI_MAX_TOKENS, VITE_OPENAI_TEMPERATURE
 */
export const API_CONFIG = {
  // Model is now dynamic - set via VITE_OPENAI_MODEL environment variable
  // Defaults to 'gpt-4o' if not specified
  OPENAI_MODEL: import.meta.env.VITE_OPENAI_MODEL || 'gpt-4o',
  
  // Max tokens adjusted based on model capability
  // Can be overridden via VITE_OPENAI_MAX_TOKENS
  MAX_TOKENS: parseInt(import.meta.env.VITE_OPENAI_MAX_TOKENS || '16384', 10),
  
  // Temperature for consistency in code generation
  // Can be overridden via VITE_OPENAI_TEMPERATURE
  TEMPERATURE: parseFloat(import.meta.env.VITE_OPENAI_TEMPERATURE || '0.3'),
  
  // Timeout for API requests
  TIMEOUT: 60000, // 60 seconds
};

export const STORAGE_KEYS = {
  PROJECTS: 'projects',
  CURRENT_PROJECT: 'current_project',
  CHAT_HISTORY: 'chat_history',
  USER_PREFERENCES: 'user_preferences',
  API_KEY: 'openai_api_key',
};

export const DEVICE_BREAKPOINTS = {
  mobile: 375,
  tablet: 768,
  desktop: 1024,
};

export const FILE_EXTENSIONS = {
  TYPESCRIPT: '.tsx',
  JAVASCRIPT: '.jsx',
  CSS: '.css',
  JSON: '.json',
};

export const DEFAULT_DEPENDENCIES = [
  'react',
  'react-dom',
  'react-router-dom',
  'lucide-react',
];

export const REQUIRED_FILES = [
  'src/App.tsx',
  'src/main.tsx',
];

export const MAX_FILE_SIZE = 1024 * 1024; // 1MB
export const MAX_CHAT_MESSAGES = 100;
export const MAX_PROJECTS = 50;export const ERROR_MESSAGES = {
  API_KEY_MISSING: 'OpenAI API key is not configured',
  GENERATION_FAILED: 'Failed to generate website',
  VALIDATION_FAILED: 'Generated code validation failed',
  STORAGE_FULL: 'Storage quota exceeded',
  NETWORK_ERROR: 'Network error occurred',
};

export const SUCCESS_MESSAGES = {
  PROJECT_CREATED: 'Project created successfully',
  PROJECT_SAVED: 'Project saved successfully',
  PROJECT_DELETED: 'Project deleted successfully',
  CODE_EXPORTED: 'Code exported successfully',
  CODE_COPIED: 'Code copied to clipboard',
};

export const PLACEHOLDER_IMAGES = {
  PRODUCT: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
  HERO: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200',
  CATEGORY: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=400',
  BANNER: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200',
};

export const ROUTES = {
  HOME: '/',
  PRODUCTS: '/products',
  PRODUCT_DETAIL: '/products/:id',
  CART: '/cart',
  CHECKOUT: '/checkout',
  ABOUT: '/about',
  CONTACT: '/contact',
};

export default {
  APP_NAME,
  APP_VERSION,
  API_CONFIG,
  STORAGE_KEYS,
  DEVICE_BREAKPOINTS,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
};