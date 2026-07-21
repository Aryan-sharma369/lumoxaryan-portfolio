/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Breakpoint = 'desktop' | 'laptop' | 'tablet' | 'mobile-landscape' | 'mobile-portrait';

export type SectionType = 
  | 'hero' 
  | 'gallery' 
  | 'text' 
  | 'image' 
  | 'quote' 
  | 'video' 
  | 'awards' 
  | 'testimonials' 
  | 'services' 
  | 'timeline' 
  | 'map' 
  | 'contactForm' 
  | 'newsletter' 
  | 'customHtml';

export interface SectionSettings {
  // Hero section settings
  headline?: string;
  subtitle?: string;
  description?: string;
  button1Text?: string;
  button1Type?: 'primary' | 'secondary' | 'outline' | 'ghost';
  button1Link?: string;
  button2Text?: string;
  button2Type?: 'primary' | 'secondary' | 'outline' | 'ghost';
  button2Link?: string;
  backgroundImage?: string;
  backgroundVideo?: string;
  overlayColor?: string;
  overlayOpacity?: number;
  alignment?: 'left' | 'center' | 'right';
  height?: 'small' | 'medium' | 'large' | 'fullscreen';
  animation?: 'fade' | 'slide-up' | 'zoom-in' | 'none';
  headlineFont?: 'serif' | 'sans' | 'mono';
  spacing?: 'compact' | 'normal' | 'relaxed';

  // Gallery settings
  galleryId?: string;
  galleryLayout?: 'grid' | 'masonry' | 'magazine' | 'editorial' | 'fullscreen' | 'carousel' | 'pinterest' | 'filmstrip' | 'journal';
  columns?: number;
  gallerySpacing?: 'none' | 'small' | 'medium' | 'large';
  hoverStyle?: 'zoom' | 'caption' | 'minimalist' | 'golden-border' | 'classic' | 'zoom-caption';
  galleryAnimation?: 'fade-up' | 'scale-in' | 'slide-in' | 'none';
  pagination?: boolean;
  sorting?: 'newest' | 'oldest' | 'alpha' | 'featured' | 'views';

  // Text block settings
  textTitle?: string;
  textContent?: string;
  textColumns?: 1 | 2 | 3;
  textAlignment?: 'left' | 'center' | 'justify';

  // Image settings
  imageSrc?: string;
  imageCaption?: string;
  imageAspectRatio?: '1:1' | '3:2' | '4:3' | '16:9' | 'original';

  // Quote settings
  quoteText?: string;
  quoteAuthor?: string;

  // Video settings
  videoUrl?: string;
  videoAutoplay?: boolean;
  videoMuted?: boolean;

  // Custom HTML
  htmlCode?: string;

  // Map settings
  mapLocation?: string;
  mapZoom?: number;

  // Services
  servicesTitle?: string;

  // Timeline
  timelineTitle?: string;
  timelineItems?: { year: string; title: string; desc: string }[];

  // General fields used across multiple modules
  title?: string;
  successMessage?: string;
  submitButtonText?: string;

  // General wrapper setting
  customPaddingTop?: string;
  customPaddingBottom?: string;
}

export interface BuilderSection {
  id: string;
  type: SectionType;
  name: string;
  enabled: boolean;
  settings: SectionSettings;
}

export interface BuilderPage {
  id: string;
  name: string;
  slug: string;
  status: 'published' | 'draft';
  isLocked?: boolean;
  seo: {
    metaTitle: string;
    metaDescription: string;
    keywords: string;
    openGraphImage: string;
    twitterCard: 'summary' | 'summary_large_image';
    canonicalUrl: string;
    robots: 'index,follow' | 'noindex,nofollow';
  };
  sections: BuilderSection[];
}

export interface GlobalColorSystem {
  primary: string;      // gold/accent
  secondary: string;    // muted texts
  accent: string;       // high contrast accent
  background: string;   // body bg
  text: string;         // regular text
  buttons: string;      // button fill
  cards: string;        // card background
  borders: string;      // line/borders
  hover: string;        // hover backgrounds
}

export interface GlobalTypographySystem {
  headingFont: 'Playfair Display' | 'Inter' | 'Space Grotesk' | 'Outfit' | 'JetBrains Mono';
  bodyFont: 'Inter' | 'Fira Sans' | 'System-ui';
  letterSpacing: 'tracking-normal' | 'tracking-wide' | 'tracking-widest' | 'tracking-[0.2em]';
  lineHeight: 'leading-normal' | 'leading-relaxed' | 'leading-loose';
  buttonFont: 'JetBrains Mono' | 'Inter' | 'Space Grotesk';
  navigationFont: 'Inter' | 'Space Grotesk' | 'JetBrains Mono';
  weights: {
    headings: 'font-normal' | 'font-medium' | 'font-semibold' | 'font-bold';
    body: 'font-light' | 'font-normal' | 'font-medium';
  };
}

export interface GlobalSpacingSystem {
  margins: 'mb-4' | 'mb-8' | 'mb-12' | 'mb-16';
  padding: 'py-8' | 'py-16' | 'py-24' | 'py-32';
  containerWidth: 'max-w-5xl' | 'max-w-6xl' | 'max-w-7xl' | 'max-w-full';
  borderRadius: 'rounded-none' | 'rounded-md' | 'rounded-xl' | 'rounded-3xl' | 'rounded-full';
  shadows: 'shadow-none' | 'shadow-md' | 'shadow-lg' | 'shadow-2xl';
  transitions: 'duration-200' | 'duration-300' | 'duration-500' | 'duration-700';
}

export interface NavigationItem {
  id: string;
  label: string;
  link: string; // page slug or external
  isExternal?: boolean;
  dropdownItems?: { label: string; link: string }[];
}

export interface NavigationBuilder {
  menuItems: NavigationItem[];
  sticky: boolean;
  transparent: boolean;
  mobileMenu: boolean;
}

export interface FooterBuilder {
  logo: string;
  copyright: string;
  email: string;
  phone: string;
  location: string;
  showNewsletter: boolean;
  newsletterHeadline: string;
  socialLinks: string[]; // list of active social platform names
}

export interface ButtonStyleConfig {
  primary: {
    bg: string;
    text: string;
    border: string;
    hoverBg: string;
  };
  secondary: {
    bg: string;
    text: string;
    border: string;
    hoverBg: string;
  };
  outline: {
    bg: string;
    text: string;
    border: string;
    hoverBg: string;
  };
  ghost: {
    bg: string;
    text: string;
    border: string;
    hoverBg: string;
  };
  radius: 'none' | 'square' | 'rounded' | 'circle';
}

export interface ContactFormField {
  id: string;
  type: 'text' | 'email' | 'tel' | 'textarea' | 'select';
  label: string;
  required: boolean;
  options?: string[]; // for select dropdowns
  width: 'full' | 'half';
}

export interface ContactFormBuilder {
  title: string;
  subtitle: string;
  successMessage: string;
  fields: ContactFormField[];
  submitButtonText: string;
}

export interface CustomCodeSettings {
  headerCode: string;
  footerCode: string;
  analyticsId: string;
  gtmId: string;
  metaPixelId: string;
}

export interface GlobalSettings {
  websiteName: string;
  logoUrl: string;
  faviconUrl: string;
  loadingText: string;
  enableCustomCursor: boolean;
  watermarkText: string;
  enableWatermark: boolean;
  copyrightText: string;
  language: string;
  timezone: string;
}

export interface VersionSnapshot {
  id: string;
  timestamp: string;
  description: string;
  data: string; // stringified JSON of all config data
}

// Combine everything into a single master config state
export interface WebsiteBuilderConfig {
  pages: BuilderPage[];
  colors: GlobalColorSystem;
  typography: GlobalTypographySystem;
  spacing: GlobalSpacingSystem;
  navigation: NavigationBuilder;
  footer: FooterBuilder;
  buttonBuilder: ButtonStyleConfig;
  contactForm: ContactFormBuilder;
  socials: Record<string, string>; // platform -> URL
  customCode: CustomCodeSettings;
  globalSettings: GlobalSettings;
}
