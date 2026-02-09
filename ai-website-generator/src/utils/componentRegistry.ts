// src/utils/componentRegistry.ts

import { ComponentType } from '../types/website.types';

export interface ComponentDefinition {
  type: ComponentType;
  name: string;
  description: string;
  category: 'layout' | 'content' | 'ecommerce' | 'interactive';
  props: Record<string, string>;
  defaultData?: any;
}

export const COMPONENT_REGISTRY: ComponentDefinition[] = [
  {
    type: 'hero',
    name: 'Hero Section',
    description: 'Large banner with headline, subtitle, and call-to-action',
    category: 'content',
    props: {
      title: 'string',
      subtitle: 'string',
      backgroundImage: 'string',
      ctaPrimary: 'object',
      ctaSecondary: 'object',
    },
    defaultData: {
      title: 'Welcome to Our Store',
      subtitle: 'Discover amazing products at great prices',
      backgroundImage: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8',
      ctaPrimary: { text: 'Shop Now', link: '/products' },
      ctaSecondary: { text: 'Learn More', link: '/about' },
    },
  },
  {
    type: 'banner-slider',
    name: 'Banner Slider',
    description: 'Auto-rotating image carousel with captions',
    category: 'content',
    props: {
      slides: 'array',
      autoPlay: 'boolean',
      interval: 'number',
    },
    defaultData: {
      slides: [
        {
          image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8',
          title: 'Summer Sale',
          subtitle: 'Up to 50% off',
        },
        {
          image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da',
          title: 'New Arrivals',
          subtitle: 'Check out our latest products',
        },
      ],
      autoPlay: true,
      interval: 5000,
    },
  },
  {
    type: 'category-grid',
    name: 'Category Grid',
    description: 'Grid of product categories with images',
    category: 'ecommerce',
    props: {
      categories: 'array',
      columns: 'number',
    },
    defaultData: {
      categories: [
        { id: '1', name: 'Electronics', image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661' },
        { id: '2', name: 'Fashion', image: 'https://images.unsplash.com/photo-1445205170230-053b83016050' },
        { id: '3', name: 'Home & Garden', image: 'https://images.unsplash.com/photo-1484101403633-562f891dc89a' },
        { id: '4', name: 'Sports', image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211' },
      ],
      columns: 4,
    },
  },
  {
    type: 'product-grid',
    name: 'Product Grid',
    description: 'Grid layout of products with images and prices',
    category: 'ecommerce',
    props: {
      products: 'array',
      columns: 'number',
      showAddToCart: 'boolean',
    },
    defaultData: {
      products: [],
      columns: 4,
      showAddToCart: true,
    },
  },
  {
    type: 'testimonials',
    name: 'Testimonials Slider',
    description: 'Customer reviews and testimonials carousel',
    category: 'content',
    props: {
      testimonials: 'array',
      showRating: 'boolean',
    },
    defaultData: {
      testimonials: [
        {
          name: 'John Doe',
          role: 'Customer',
          content: 'Great products and excellent service!',
          rating: 5,
        },
        {
          name: 'Jane Smith',
          role: 'Customer',
          content: 'Fast delivery and quality items.',
          rating: 5,
        },
      ],
      showRating: true,
    },
  },
  {
    type: 'custom',
    name: 'Custom Section',
    description: 'Flexible custom content section',
    category: 'content',
    props: {
      content: 'string',
      layout: 'string',
    },
    defaultData: {
      content: '<p>Custom content goes here</p>',
      layout: 'single-column',
    },
  },
];

export class ComponentRegistry {
  static getComponent(type: ComponentType): ComponentDefinition | undefined {
    return COMPONENT_REGISTRY.find(c => c.type === type);
  }

  static getComponentsByCategory(category: ComponentDefinition['category']): ComponentDefinition[] {
    return COMPONENT_REGISTRY.filter(c => c.category === category);
  }

  static getAllComponents(): ComponentDefinition[] {
    return COMPONENT_REGISTRY;
  }

  static getComponentNames(): string[] {
    return COMPONENT_REGISTRY.map(c => c.name);
  }

  static getComponentTypes(): ComponentType[] {
    return COMPONENT_REGISTRY.map(c => c.type);
  }

  static isValidComponentType(type: string): type is ComponentType {
    return COMPONENT_REGISTRY.some(c => c.type === type);
  }

  static getDefaultData(type: ComponentType): any {
    const component = this.getComponent(type);
    return component?.defaultData || {};
  }
}

export default ComponentRegistry;