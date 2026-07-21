/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { WebsiteBuilderConfig } from './types';
import { resolveAsset } from '../../data';

export const DEFAULT_BUILDER_CONFIG: WebsiteBuilderConfig = {
  pages: [
    {
      id: 'home',
      name: 'Home',
      slug: 'index',
      status: 'published',
      isLocked: true,
      seo: {
        metaTitle: 'LUMOXARYAN — Luxury Documentary Photography',
        metaDescription: 'Visual storytelling, cultural preservation, and raw emotional photography of high-altitude and rural territories by Aryan Sharma.',
        keywords: 'photography, documentary, street photography, India, Varanasi, Leica',
        openGraphImage: resolveAsset('/src/assets/images/Hero-cover.jpg'),
        twitterCard: 'summary_large_image',
        canonicalUrl: 'https://lumoxaryan.com',
        robots: 'index,follow'
      },
      sections: [
        {
          id: 'sec-home-hero',
          type: 'hero',
          name: 'Main Hero',
          enabled: true,
          settings: {
            headline: 'LUMOXARYAN',
            subtitle: 'Aryan Sharma Photography',
            description: 'Witnessing and preserving authentic human narratives across rural and high-altitude territories.',
            button1Text: 'View Exhibition',
            button1Type: 'primary',
            button1Link: '#portfolio',
            button2Text: 'Request Commission',
            button2Type: 'outline',
            button2Link: '#contact',
            backgroundImage: resolveAsset('/src/assets/images/Hero-cover.jpg'),
            backgroundVideo: '',
            overlayColor: '#000000',
            overlayOpacity: 0.65,
            alignment: 'center',
            height: 'fullscreen',
            animation: 'fade',
            headlineFont: 'serif',
            spacing: 'normal'
          }
        },
        {
          id: 'sec-home-quote',
          type: 'quote',
          name: 'Philosophical Anchor',
          enabled: true,
          settings: {
            quoteText: 'We do not create stories. We witness them and give them a voice.',
            quoteAuthor: 'Aryan Sharma'
          }
        },
        {
          id: 'sec-home-gallery',
          type: 'gallery',
          name: 'Curated Exhibition',
          enabled: true,
          settings: {
            galleryId: 'street',
            galleryLayout: 'masonry',
            columns: 3,
            gallerySpacing: 'medium',
            hoverStyle: 'zoom-caption',
            galleryAnimation: 'fade-up',
            pagination: true,
            sorting: 'newest'
          }
        },
        {
          id: 'sec-home-testimonials',
          type: 'testimonials',
          name: 'Critical Acclaim',
          enabled: true,
          settings: {
            servicesTitle: 'Press & Critical Acclaim'
          }
        }
      ]
    },
    {
      id: 'about',
      name: 'About',
      slug: 'about',
      status: 'published',
      isLocked: true,
      seo: {
        metaTitle: 'About — Aryan Sharma',
        metaDescription: 'Biography and artistic philosophy of Indian documentary photographer Aryan Sharma.',
        keywords: 'Aryan Sharma, photographer biography, Leica photographer',
        openGraphImage: '',
        twitterCard: 'summary',
        canonicalUrl: 'https://lumoxaryan.com/about',
        robots: 'index,follow'
      },
      sections: [
        {
          id: 'sec-about-text',
          type: 'text',
          name: 'Artistic Biography',
          enabled: true,
          settings: {
            textTitle: 'The RAW Witness',
            textContent: "I'm Aryan Sharma, a documentary photographer based in India. My work focuses on people, culture, traditions, and everyday life in rural villages and sacred centers. Through photography, I aim to preserve authentic moments and tell stories that might otherwise go unnoticed.\n\nEvery photograph must possess a narrative structure. Without a soul or an inherent human story, an image is merely a static arrangement of light. Preserving raw colors, real-world textures, and authentic ambient lighting is my core value.",
            textColumns: 2,
            textAlignment: 'left'
          }
        },
        {
          id: 'sec-about-timeline',
          type: 'timeline',
          name: 'Career Timeline',
          enabled: true,
          settings: {
            timelineTitle: 'Milestones & Exhibitions',
            timelineItems: [
              { year: '2019', title: 'The Varanasi Alleys', desc: 'First long-term street photo project in the sacred city.' },
              { year: '2022', title: 'Editorial Debut', desc: 'Featured in UNESCO Cultural Heritage publications.' },
              { year: '2025', title: 'National Documentary Honor', desc: 'Recognized for preserving rural craft communities on film.' }
            ]
          }
        },
        {
          id: 'sec-about-awards',
          type: 'awards',
          name: 'Professional Awards',
          enabled: true,
          settings: {}
        }
      ]
    },
    {
      id: 'portfolio',
      name: 'Portfolio',
      slug: 'portfolio',
      status: 'published',
      isLocked: true,
      seo: {
        metaTitle: 'Galleries — Photographic Portfolios',
        metaDescription: 'Browse street, portrait, landscape, and documentary portfolios.',
        keywords: 'portfolios, street gallery, portrait photo, documentary series',
        openGraphImage: '',
        twitterCard: 'summary_large_image',
        canonicalUrl: 'https://lumoxaryan.com/portfolio',
        robots: 'index,follow'
      },
      sections: [
        {
          id: 'sec-portfolio-gallery',
          type: 'gallery',
          name: 'Complete Portfolio Galleries',
          enabled: true,
          settings: {
            galleryId: 'all',
            galleryLayout: 'masonry',
            columns: 3,
            gallerySpacing: 'medium',
            hoverStyle: 'golden-border',
            galleryAnimation: 'scale-in',
            pagination: true,
            sorting: 'featured'
          }
        }
      ]
    },
    {
      id: 'services',
      name: 'Services & Commissions',
      slug: 'services',
      status: 'published',
      isLocked: true,
      seo: {
        metaTitle: 'Services — Commission Booking',
        metaDescription: 'Hire Aryan Sharma for editorial projects, documentary assignments, and licensing.',
        keywords: 'photography service, book photographer, licensing documentary',
        openGraphImage: '',
        twitterCard: 'summary',
        canonicalUrl: 'https://lumoxaryan.com/services',
        robots: 'index,follow'
      },
      sections: [
        {
          id: 'sec-services-list',
          type: 'services',
          name: 'Commission Pricing Packages',
          enabled: true,
          settings: {
            servicesTitle: 'Commercial & Editorial Assignments'
          }
        },
        {
          id: 'sec-services-booking',
          type: 'contactForm',
          name: 'Booking Contact Form',
          enabled: true,
          settings: {
            title: 'Inquire About an Assignment',
            subtitle: 'Secure routing of commercial briefs and licensing requests.',
            submitButtonText: 'Submit Inquiry',
            successMessage: 'Your assignment brief has been received. Our team will coordinate within 24 hours.'
          }
        }
      ]
    },
    {
      id: 'contact',
      name: 'Contact',
      slug: 'contact',
      status: 'published',
      isLocked: true,
      seo: {
        metaTitle: 'Contact — Aryan Sharma',
        metaDescription: 'Reach out for assignments, gallery sales, and print orders.',
        keywords: 'contact photographer, email Aryan Sharma, Varanasi studio',
        openGraphImage: '',
        twitterCard: 'summary',
        canonicalUrl: 'https://lumoxaryan.com/contact',
        robots: 'index,follow'
      },
      sections: [
        {
          id: 'sec-contact-details',
          type: 'text',
          name: 'Contact Information',
          enabled: true,
          settings: {
            textTitle: 'Varanasi Studio Operations',
            textContent: "Our central operations office is situated along the historic riverfront of Varanasi, Uttar Pradesh, India.\n\nEmail: aryan@lumoxaryan.com\nWhatsApp & Telegram: +91 98765 43210\nAvailability: Actively traveling for editorial and documentary assignments globally.\n\nCustom archival exhibition print orders can be customized upon request.",
            textColumns: 1,
            textAlignment: 'center'
          }
        },
        {
          id: 'sec-contact-form',
          type: 'contactForm',
          name: 'Direct Contact Form',
          enabled: true,
          settings: {
            title: 'Communicate Directly',
            subtitle: 'Leave a private correspondence below. Encrypted SSL transmission standard.',
            submitButtonText: 'Deliver Message',
            successMessage: 'Your message has been safely delivered.'
          }
        }
      ]
    }
  ],
  colors: {
    primary: '#e5c158',      // Gold
    secondary: '#a3a3a3',    // Neutral text
    accent: '#d97706',       // Amber accent
    background: '#050505',   // Coal Black
    text: '#f5f5f5',         // Soft White
    buttons: '#e5c158',      // Gold Button
    cards: '#0d0d0d',        // Card charcoal
    borders: '#1a1a1a',      // Clean dark border
    hover: '#f59e0b'         // Bright amber
  },
  typography: {
    headingFont: 'Playfair Display',
    bodyFont: 'Inter',
    letterSpacing: 'tracking-wide',
    lineHeight: 'leading-relaxed',
    buttonFont: 'JetBrains Mono',
    navigationFont: 'Inter',
    weights: {
      headings: 'font-medium',
      body: 'font-light'
    }
  },
  spacing: {
    margins: 'mb-8',
    padding: 'py-16',
    containerWidth: 'max-w-7xl',
    borderRadius: 'rounded-xl',
    shadows: 'shadow-2xl',
    transitions: 'duration-300'
  },
  navigation: {
    menuItems: [
      { id: 'nav-home', label: 'Home', link: '/' },
      { id: 'nav-portfolio', label: 'Portfolio', link: '/#portfolio' },
      { id: 'nav-about', label: 'About', link: '/#about' },
      { id: 'nav-services', label: 'Services', link: '/#services' },
      { id: 'nav-contact', label: 'Contact', link: '/#contact' }
    ],
    sticky: true,
    transparent: true,
    mobileMenu: true
  },
  footer: {
    logo: 'LUMOXARYAN',
    copyright: '© 2026 Aryan Sharma. All rights reserved.',
    email: 'aryan@lumoxaryan.com',
    phone: '+91 98765 43210',
    location: 'Varanasi, India',
    showNewsletter: true,
    newsletterHeadline: 'Receive the Chronicles & Exhibition Previews',
    socialLinks: ['instagram', 'youtube', 'linkedin', 'behance']
  },
  buttonBuilder: {
    primary: {
      bg: 'bg-[#e5c158]',
      text: 'text-neutral-950',
      border: 'border-transparent',
      hoverBg: 'hover:bg-[#f59e0b]'
    },
    secondary: {
      bg: 'bg-neutral-800',
      text: 'text-neutral-100',
      border: 'border-neutral-700',
      hoverBg: 'hover:bg-neutral-700'
    },
    outline: {
      bg: 'bg-transparent',
      text: 'text-[#e5c158]',
      border: 'border-[#e5c158]/50',
      hoverBg: 'hover:bg-[#e5c158]/10'
    },
    ghost: {
      bg: 'bg-transparent',
      text: 'text-neutral-400',
      border: 'border-transparent',
      hoverBg: 'hover:text-neutral-100 hover:bg-neutral-900/60'
    },
    radius: 'rounded'
  },
  contactForm: {
    title: 'Inquire About an Assignment',
    subtitle: 'Secure routing of commercial briefs and licensing requests.',
    successMessage: 'Your inquiry has been successfully logged. We will reach back within 24 hours.',
    submitButtonText: 'Deliver Brief',
    fields: [
      { id: 'field-name', type: 'text', label: 'Your Name', required: true, width: 'half' },
      { id: 'field-email', type: 'email', label: 'Email Address', required: true, width: 'half' },
      { id: 'field-phone', type: 'tel', label: 'Phone / Telegram', required: false, width: 'half' },
      { id: 'field-budget', type: 'select', label: 'Assignment Budget', required: false, options: ['Editorial Standard ($500-$1500)', 'Commercial Campaign ($1500-$5000)', 'NGO Storytelling Project', 'Custom Inquiry'], width: 'half' },
      { id: 'field-timeline', type: 'text', label: 'Proposed Shoot Dates', required: false, width: 'full' },
      { id: 'field-message', type: 'textarea', label: 'Project Brief Narrative', required: true, width: 'full' }
    ]
  },
  socials: {
    instagram: 'https://instagram.com/lumoxaryan',
    youtube: 'https://youtube.com',
    linkedin: 'https://linkedin.com',
    behance: 'https://behance.net',
    facebook: 'https://facebook.com',
    twitter: 'https://twitter.com'
  },
  customCode: {
    headerCode: '<!-- Google Tag Manager Preset -->',
    footerCode: '<!-- Custom Analytics Verification Code -->',
    analyticsId: 'UA-10002932-1',
    gtmId: 'GTM-N8X29PL',
    metaPixelId: 'PX-1293882'
  },
  globalSettings: {
    websiteName: 'LUMOXARYAN',
    logoUrl: '',
    faviconUrl: '',
    loadingText: 'LUMOX',
    enableCustomCursor: true,
    watermarkText: 'LUMOXARYAN © 2026',
    enableWatermark: true,
    copyrightText: 'Aryan Sharma Photography © 2026',
    language: 'en-US',
    timezone: 'Asia/Kolkata'
  }
};
