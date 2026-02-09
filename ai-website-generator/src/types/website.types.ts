// src/types/website.types.ts

export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  description: string;
  category: string;
  inStock: boolean;
  rating?: number;
}

export interface Category {
  id: string;
  name: string;
  image: string;
  description: string;
  productCount: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  content: string;
  rating: number;
  image?: string;
}

export interface BannerSlide {
  id: string;
  image: string;
  title: string;
  subtitle: string;
  cta?: {
    text: string;
    link: string;
  };
}

export interface HeroSection {
  title: string;
  subtitle: string;
  backgroundImage?: string;
  cta?: {
    primary: { text: string; link: string };
    secondary?: { text: string; link: string };
  };
}

export interface FooterSection {
  title: string;
  links: Array<{
    text: string;
    href: string;
  }>;
}

export interface NavLink {
  text: string;
  href: string;
  icon?: string;
}

export interface WebsiteConfig {
  siteName: string;
  logo?: string;
  navigation: NavLink[];
  footer: FooterSection[];
  theme: {
    primaryColor: string;
    secondaryColor: string;
    accentColor?: string;
  };
}

export type ComponentType = 
  | 'hero'
  | 'banner-slider'
  | 'category-grid'
  | 'product-grid'
  | 'testimonials'
  | 'custom';

export interface DynamicSection {
  id: string;
  type: ComponentType;
  title?: string;
  data: any;
  order: number;
}