/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Camera, MapPin, Mail, Award, CheckCircle2, ChevronRight, 
  Send, ExternalLink, Menu, Sparkles, BookOpen, Clock, Heart, 
  Map, Star, Compass, AlertCircle
} from 'lucide-react';
import { WebsiteBuilderConfig, BuilderPage, BuilderSection } from './types';
import { Photograph } from '../../types';
import { resolveAsset } from '../../data';

interface LivePreviewProps {
  config: WebsiteBuilderConfig;
  selectedPageId: string;
  breakpoint: string; // desktop, laptop, tablet, mobile-landscape, mobile-portrait
  photos: Photograph[];
}

export default function LivePreview({ config, selectedPageId, breakpoint, photos }: LivePreviewProps) {
  const currentPage = config.pages.find(p => p.id === selectedPageId) || config.pages[0];
  const [activeTab, setActiveTab] = useState<string>('all');
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  // Map container dimensions based on device breakpoint
  const getDeviceDimensions = () => {
    switch (breakpoint) {
      case 'desktop':
        return { width: '100%', height: '100%', label: 'Desktop Viewport (1440px)' };
      case 'laptop':
        return { width: '1024px', height: '90%', label: 'Laptop Canvas (1024px)' };
      case 'tablet':
        return { width: '768px', height: '85%', label: 'Tablet Screen (768px)' };
      case 'mobile-landscape':
        return { width: '640px', height: '70%', label: 'Mobile Landscape (640px)' };
      case 'mobile-portrait':
        return { width: '375px', height: '75%', label: 'Mobile Portrait (375px)' };
      default:
        return { width: '100%', height: '100%', label: 'Default Viewport' };
    }
  };

  const dim = getDeviceDimensions();

  // Color mappings to local styles inside preview container
  const localThemeStyles = {
    '--preview-primary': config.colors.primary,
    '--preview-secondary': config.colors.secondary,
    '--preview-accent': config.colors.accent,
    '--preview-bg': config.colors.background,
    '--preview-text': config.colors.text,
    '--preview-cards': config.colors.cards,
    '--preview-borders': config.colors.borders,
    '--preview-hover': config.colors.hover,
    '--font-headline': config.typography.headingFont === 'Playfair Display' ? 'serif' : 'sans-serif',
    '--font-body': config.typography.bodyFont === 'Inter' ? 'sans-serif' : 'serif'
  } as React.CSSProperties;

  // Simulate contact form submission
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
    setTimeout(() => {
      setFormSubmitted(false);
      setFormData({});
    }, 5000);
  };

  // Simulate newsletter subscribe
  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail) {
      setNewsletterSubscribed(true);
      setTimeout(() => {
        setNewsletterSubscribed(false);
        setNewsletterEmail('');
      }, 5000);
    }
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-[#0a0a0a] border border-neutral-900 rounded-2xl overflow-hidden relative select-text">
      
      {/* 1. VIEWPORT IDENTIFIER RAIL */}
      <div className="w-full flex items-center justify-between border-b border-neutral-900 pb-2 mb-3 text-[10px] font-mono text-neutral-500 uppercase tracking-wider">
        <span>Device Canvas: <span className="text-amber-500 font-bold">{dim.label}</span></span>
        <div className="flex gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500/40" />
          <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/40" />
          <span className="w-2.5 h-2.5 rounded-full bg-green-500/40" />
        </div>
      </div>

      {/* 2. LIVE INTERACTIVE SIMULATOR FRAME */}
      <div 
        className="flex-1 overflow-y-auto border border-neutral-900 rounded-xl transition-all duration-300 custom-scrollbar relative shadow-3xl bg-[#030303]"
        style={{ 
          width: dim.width, 
          height: dim.height,
          maxHeight: '72vh',
          ...localThemeStyles
        }}
      >
        {/* Dynamic Theme Context wrapper to test settings */}
        <div className="min-h-full bg-[var(--preview-bg)] text-[var(--preview-text)] flex flex-col justify-between font-sans">
          
          {/* MOCK DYNAMIC HEADER & NAV */}
          <header className={`sticky top-0 z-40 transition-colors py-4 px-6 border-b border-[var(--preview-borders)] ${config.navigation.transparent ? 'bg-[var(--preview-bg)]/85 backdrop-blur-md' : 'bg-[var(--preview-bg)]'}`}>
            <div className="flex items-center justify-between max-w-7xl mx-auto">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono uppercase text-[var(--preview-primary)] tracking-[0.25em] font-bold">
                  {config.globalSettings.websiteName || 'LUMOXARYAN'}
                </span>
                {config.globalSettings.enableWatermark && (
                  <span className="text-[7px] font-mono border border-[var(--preview-borders)] px-1.5 py-0.5 rounded text-[var(--preview-secondary)] uppercase">
                    Watermarked
                  </span>
                )}
              </div>

              {/* Responsive Menu Icon or Navigation Items */}
              {breakpoint === 'mobile-portrait' || breakpoint === 'mobile-landscape' ? (
                <Menu className="w-4 h-4 text-[var(--preview-primary)]" />
              ) : (
                <nav className="flex items-center gap-6 text-[10px] font-mono uppercase tracking-widest">
                  {config.navigation.menuItems.map(item => (
                    <span 
                      key={item.id} 
                      className={`cursor-pointer transition-colors hover:text-[var(--preview-primary)] ${currentPage.name.toLowerCase() === item.label.toLowerCase() ? 'text-[var(--preview-primary)] font-bold border-b border-[var(--preview-primary)]/40 pb-0.5' : 'text-[var(--preview-secondary)]'}`}
                    >
                      {item.label}
                    </span>
                  ))}
                </nav>
              )}
            </div>
          </header>

          {/* MOCK CORE CONTAINER WITH DYNAMIC PAGES */}
          <main className="flex-1">
            {currentPage.sections.filter(s => s.enabled).map((sec: BuilderSection) => {
              
              // RENDER HERO BLOCK
              if (sec.type === 'hero') {
                const alignClass = sec.settings.alignment === 'left' ? 'text-left items-start' : sec.settings.alignment === 'right' ? 'text-right items-end' : 'text-center items-center';
                const heightClass = sec.settings.height === 'small' ? 'min-h-[40vh] py-12' : sec.settings.height === 'medium' ? 'min-h-[60vh] py-16' : sec.settings.height === 'large' ? 'min-h-[80vh] py-24' : 'min-h-[90vh] py-32';
                const opacityPercent = ((sec.settings.overlayOpacity || 60) / 100);

                return (
                  <section 
                    key={sec.id}
                    className={`relative ${heightClass} flex flex-col justify-center px-6 sm:px-12 bg-cover bg-center overflow-hidden border-b border-[var(--preview-borders)]`}
                    style={{ backgroundImage: `url(${resolveAsset(sec.settings.backgroundImage || '/src/assets/images/Hero-cover.jpg')})` }}
                  >
                    {/* Background Overlay */}
                    <div 
                      className="absolute inset-0 z-0" 
                      style={{ 
                        backgroundColor: sec.settings.overlayColor || '#000000', 
                        opacity: opacityPercent 
                      }} 
                    />

                    {/* Hero Content */}
                    <div className={`relative z-10 max-w-4xl mx-auto flex flex-col ${alignClass} space-y-4`}>
                      <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-[var(--preview-primary)]">
                        {sec.settings.subtitle || 'Aryan Sharma Photography'}
                      </span>
                      <h1 
                        className="text-2xl sm:text-4xl md:text-5xl tracking-tight leading-tight text-white font-medium"
                        style={{ fontFamily: 'var(--font-headline)' }}
                      >
                        {sec.settings.headline || 'LUMOXARYAN'}
                      </h1>
                      <p className="text-xs sm:text-sm text-neutral-300 max-w-xl leading-relaxed">
                        {sec.settings.description || 'Witnessing and preserving authentic human narratives across rural territories.'}
                      </p>
                      
                      {/* Action buttons */}
                      <div className="flex flex-wrap items-center gap-3 pt-3">
                        {sec.settings.button1Text && (
                          <button className="px-4 py-2 rounded text-[10px] font-mono uppercase tracking-widest bg-[var(--preview-primary)] text-neutral-950 font-bold hover:bg-[var(--preview-hover)] transition-all">
                            {sec.settings.button1Text}
                          </button>
                        )}
                        {sec.settings.button2Text && (
                          <button className="px-4 py-2 rounded text-[10px] font-mono uppercase tracking-widest border border-white/20 hover:border-white/50 text-white transition-all bg-transparent">
                            {sec.settings.button2Text}
                          </button>
                        )}
                      </div>
                    </div>
                  </section>
                );
              }

              // RENDER QUOTE BLOCK
              if (sec.type === 'quote') {
                return (
                  <section key={sec.id} className="py-12 px-6 border-b border-[var(--preview-borders)] text-center bg-[var(--preview-cards)]/20">
                    <div className="max-w-2xl mx-auto space-y-3">
                      <p className="text-sm italic font-serif text-[var(--preview-primary)] leading-relaxed">
                        "{sec.settings.quoteText || 'The photograph is the raw evidence of authentic reality.'}"
                      </p>
                      <p className="text-[9px] font-mono uppercase tracking-widest text-[var(--preview-secondary)]">
                        — {sec.settings.quoteAuthor || 'Aryan Sharma'}
                      </p>
                    </div>
                  </section>
                );
              }

              // RENDER GALLERY BLOCK
              if (sec.type === 'gallery') {
                const cols = sec.settings.columns || 3;
                const gapClass = sec.settings.gallerySpacing === 'none' ? 'gap-0' : sec.settings.gallerySpacing === 'small' ? 'gap-2' : sec.settings.gallerySpacing === 'large' ? 'gap-6' : 'gap-4';
                
                // Filter photos based on current tag
                const galleryPhotos = photos.slice(0, 6);

                return (
                  <section key={sec.id} className="py-16 px-6 max-w-7xl mx-auto space-y-8 border-b border-[var(--preview-borders)]">
                    <div className="text-center space-y-2">
                      <h2 className="text-lg font-serif font-medium uppercase tracking-wider text-white">
                        {sec.settings.textTitle || 'Exhibition Folio'}
                      </h2>
                      <div className="h-0.5 w-12 bg-[var(--preview-primary)] mx-auto" />
                    </div>

                    {/* Layout Filter Tabs */}
                    <div className="flex justify-center gap-2 border-b border-[var(--preview-borders)] pb-3 text-[9px] font-mono uppercase tracking-wider">
                      {['all', 'documentary', 'street', 'landscape', 'portrait'].map(cat => (
                        <span 
                          key={cat} 
                          onClick={() => setActiveTab(cat)}
                          className={`px-3 py-1 rounded cursor-pointer transition-colors ${activeTab === cat ? 'bg-[var(--preview-primary)] text-neutral-950 font-bold' : 'text-neutral-400 hover:text-white'}`}
                        >
                          {cat}
                        </span>
                      ))}
                    </div>

                    {/* Photo Grid based on columns and layout */}
                    <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-${cols} ${gapClass}`}>
                      {galleryPhotos
                        .filter(p => activeTab === 'all' || p.category === activeTab)
                        .map((photo, i) => (
                          <div 
                            key={photo.id || i}
                            className="group relative overflow-hidden rounded border border-[var(--preview-borders)] bg-[var(--preview-cards)] cursor-pointer"
                          >
                            <img 
                              src={photo.src || undefined} 
                              alt={photo.title}
                              className="w-full h-48 object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            {/* Hover caption styles */}
                            <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                              <span className="text-[8px] font-mono uppercase text-[var(--preview-primary)] tracking-widest">{photo.category}</span>
                              <h3 className="text-xs font-serif text-white">{photo.title}</h3>
                              <p className="text-[9px] text-neutral-400 font-mono flex items-center gap-1 mt-1">
                                <MapPin className="w-2.5 h-2.5 text-[var(--preview-primary)]" />
                                <span>{photo.location || 'Varanasi, India'}</span>
                              </p>
                            </div>
                          </div>
                        ))}
                    </div>
                  </section>
                );
              }

              // RENDER EDITORIAL TEXT BLOCK
              if (sec.type === 'text') {
                const colsClass = sec.settings.textColumns === 2 ? 'md:grid-cols-2' : sec.settings.textColumns === 3 ? 'md:grid-cols-3' : 'grid-cols-1';
                const alignClass = sec.settings.textAlignment === 'center' ? 'text-center' : sec.settings.textAlignment === 'justify' ? 'text-justify' : 'text-left';

                return (
                  <section key={sec.id} className="py-16 px-6 max-w-4xl mx-auto border-b border-[var(--preview-borders)] space-y-6">
                    <h2 className="text-xl font-serif text-white tracking-wide border-b border-[var(--preview-borders)] pb-3">
                      {sec.settings.textTitle || 'The Narrative Journey'}
                    </h2>
                    <div className={`grid grid-cols-1 gap-6 text-xs leading-relaxed text-[var(--preview-secondary)] ${colsClass} ${alignClass}`}>
                      {(sec.settings.textContent || '').split('\n\n').map((para, pIdx) => (
                        <p key={pIdx} className="first-of-type:text-white first-of-type:font-medium">
                          {para}
                        </p>
                      ))}
                    </div>
                  </section>
                );
              }

              // RENDER TESTIMONIALS
              if (sec.type === 'testimonials') {
                return (
                  <section key={sec.id} className="py-16 px-6 max-w-7xl mx-auto border-b border-[var(--preview-borders)] space-y-8">
                    <div className="text-center">
                      <span className="text-[9px] font-mono text-[var(--preview-primary)] uppercase tracking-widest font-bold">PRESS STATEMENTS</span>
                      <h2 className="text-lg font-serif text-white font-medium uppercase tracking-wider">CRITICAL ACCLAIM & REVIEW</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {[
                        { quote: "Sharma's photographs don't just capture light—they serve as an unmanipulated physical preservation of vulnerable heritages.", critic: "UNESCO Culture Portfolio Report", rating: 5 },
                        { quote: "Every print carries heavy emotional narrative density. The Indian rural landscapes breathe within these analog compositions.", critic: "National Editorial Review", rating: 5 }
                      ].map((item, idx) => (
                        <div key={idx} className="p-6 rounded-lg bg-[var(--preview-cards)] border border-[var(--preview-borders)] flex flex-col justify-between space-y-4">
                          <p className="text-xs italic text-[var(--preview-secondary)]">"{item.quote}"</p>
                          <div className="flex justify-between items-center pt-2 border-t border-[var(--preview-borders)]">
                            <span className="text-[10px] font-mono text-white uppercase">{item.critic}</span>
                            <div className="flex gap-0.5">
                              {Array.from({ length: item.rating }).map((_, rIdx) => (
                                <Star key={rIdx} className="w-3 h-3 fill-[var(--preview-primary)] text-[var(--preview-primary)]" />
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                );
              }

              // RENDER SERVICES PACKAGE LIST
              if (sec.type === 'services') {
                return (
                  <section key={sec.id} className="py-16 px-6 max-w-7xl mx-auto border-b border-[var(--preview-borders)] space-y-8">
                    <div className="text-center">
                      <span className="text-[9px] font-mono text-[var(--preview-primary)] uppercase tracking-widest font-bold">ENGAGEMENTS</span>
                      <h2 className="text-lg font-serif text-white font-medium uppercase tracking-wider">
                        {sec.settings.servicesTitle || 'Commission Packages'}
                      </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {[
                        { title: 'Documentary Story', price: 'From $1,500', desc: 'Long-form editorial shoots covering local cultural events or community archives.', details: ['Full EXIF details provided', 'Archival color-graded negatives', 'Publishing licensing rights'] },
                        { title: 'Editorial Assignment', price: 'From $800', desc: 'Single-day custom assignment for books, columns, or travel platforms.', details: ['Fast digital delivery', 'Full metadata mapping', 'Public web exhibition option'] },
                        { title: 'Archival Fine Print', price: 'From $250', desc: 'Limited edition high-density prints hand-signed and certified.', details: ['Signed by Aryan Sharma', '100% Cotton Rag paper', 'Global secure dispatch'] }
                      ].map((pkg, idx) => (
                        <div key={idx} className="p-6 rounded-xl bg-[var(--preview-cards)] border border-[var(--preview-borders)] flex flex-col justify-between relative overflow-hidden group hover:border-[var(--preview-primary)]/40 transition-colors">
                          <div className="space-y-4">
                            <div className="flex justify-between items-start">
                              <h3 className="text-sm font-mono uppercase tracking-wider text-white font-bold">{pkg.title}</h3>
                              <span className="text-xs font-serif text-[var(--preview-primary)] font-bold">{pkg.price}</span>
                            </div>
                            <p className="text-[11px] text-[var(--preview-secondary)] leading-relaxed">{pkg.desc}</p>
                            <ul className="space-y-1.5 pt-3">
                              {pkg.details.map((det, dIdx) => (
                                <li key={dIdx} className="text-[10px] text-neutral-400 flex items-center gap-1.5 font-mono">
                                  <span className="text-[var(--preview-primary)]">•</span> {det}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <button className="w-full mt-6 py-2 rounded text-[9px] font-mono uppercase tracking-wider border border-[var(--preview-borders)] group-hover:border-[var(--preview-primary)] group-hover:text-neutral-950 group-hover:bg-[var(--preview-primary)] transition-all">
                            Request Booking
                          </button>
                        </div>
                      ))}
                    </div>
                  </section>
                );
              }

              // RENDER CONTACT FORM BLOCK
              if (sec.type === 'contactForm') {
                return (
                  <section key={sec.id} className="py-16 px-6 max-w-xl mx-auto border-b border-[var(--preview-borders)] space-y-6">
                    <div className="text-center space-y-1.5">
                      <h2 className="text-lg font-serif text-white tracking-wide uppercase">
                        {sec.settings.title || 'Inquire About an Assignment'}
                      </h2>
                      <p className="text-[10px] text-[var(--preview-secondary)] leading-relaxed">
                        {sec.settings.subtitle || 'Secure routing of commercial briefs.'}
                      </p>
                    </div>

                    <form onSubmit={handleFormSubmit} className="space-y-4">
                      {formSubmitted ? (
                        <div className="p-6 text-center bg-green-500/5 border border-green-500/20 rounded-xl space-y-2">
                          <CheckCircle2 className="w-8 h-8 text-green-500 mx-auto" />
                          <h3 className="text-xs font-mono text-green-400 uppercase tracking-wider font-bold">Transmission Successful</h3>
                          <p className="text-[10px] text-neutral-400 max-w-sm mx-auto leading-relaxed">
                            {sec.settings.successMessage || 'Your inquiry was routed securely to our private desk.'}
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3.5">
                          {config.contactForm.fields.map(field => (
                            <div key={field.id} className="space-y-1">
                              <label className="text-[9px] font-mono text-neutral-400 uppercase flex items-center gap-1">
                                {field.label}
                                {field.required && <span className="text-red-500">*</span>}
                              </label>

                              {field.type === 'textarea' ? (
                                <textarea 
                                  rows={3}
                                  required={field.required}
                                  value={formData[field.id] || ''}
                                  onChange={e => setFormData({...formData, [field.id]: e.target.value})}
                                  placeholder={`Enter your message...`}
                                  className="w-full bg-[var(--preview-bg)] border border-[var(--preview-borders)] rounded p-2.5 text-xs focus:border-[var(--preview-primary)] focus:outline-none"
                                />
                              ) : field.type === 'select' ? (
                                <select
                                  required={field.required}
                                  value={formData[field.id] || ''}
                                  onChange={e => setFormData({...formData, [field.id]: e.target.value})}
                                  className="w-full bg-[var(--preview-bg)] border border-[var(--preview-borders)] rounded p-2.5 text-xs text-neutral-400 focus:border-[var(--preview-primary)] focus:outline-none cursor-pointer"
                                >
                                  <option value="">Select option...</option>
                                  {field.options?.map(opt => (
                                    <option key={opt} value={opt} className="bg-[var(--preview-cards)]">{opt}</option>
                                  ))}
                                </select>
                              ) : (
                                <input 
                                  type={field.type}
                                  required={field.required}
                                  value={formData[field.id] || ''}
                                  onChange={e => setFormData({...formData, [field.id]: e.target.value})}
                                  placeholder={`Provide ${field.label.toLowerCase()}`}
                                  className="w-full bg-[var(--preview-bg)] border border-[var(--preview-borders)] rounded p-2.5 text-xs focus:border-[var(--preview-primary)] focus:outline-none"
                                />
                              )}
                            </div>
                          ))}

                          <button 
                            type="submit"
                            className="w-full py-3 rounded text-[10px] font-mono uppercase tracking-widest font-bold bg-[var(--preview-primary)] text-neutral-950 hover:bg-[var(--preview-hover)] transition-all flex items-center justify-center gap-1.5"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>{sec.settings.submitButtonText || 'Submit Brief'}</span>
                          </button>
                        </div>
                      )}
                    </form>
                  </section>
                );
              }

              // RENDER TIMELINE
              if (sec.type === 'timeline') {
                const items = sec.settings.timelineItems || [];
                return (
                  <section key={sec.id} className="py-16 px-6 max-w-2xl mx-auto border-b border-[var(--preview-borders)] space-y-8">
                    <div className="text-center">
                      <span className="text-[9px] font-mono text-[var(--preview-primary)] uppercase tracking-widest font-bold">ODYSSEY</span>
                      <h2 className="text-lg font-serif text-white uppercase tracking-wider">{sec.settings.timelineTitle || 'Milestones & Exhibitions'}</h2>
                    </div>

                    <div className="relative pl-6 border-l border-[var(--preview-borders)] space-y-8">
                      {items.map((node, nIdx) => (
                        <div key={nIdx} className="relative group">
                          {/* Circle indicator */}
                          <div className="absolute -left-[30px] top-1 w-2 h-2 rounded-full bg-[var(--preview-primary)] border border-neutral-950 ring-4 ring-[var(--preview-bg)]" />
                          
                          <div className="space-y-1">
                            <span className="text-[10px] font-mono text-[var(--preview-primary)] font-bold">{node.year}</span>
                            <h3 className="text-xs text-white font-serif font-bold leading-tight">{node.title}</h3>
                            <p className="text-[11px] text-[var(--preview-secondary)] leading-relaxed">{node.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                );
              }

              // RENDER AWARDS
              if (sec.type === 'awards') {
                return (
                  <section key={sec.id} className="py-16 px-6 max-w-xl mx-auto border-b border-[var(--preview-borders)] space-y-6">
                    <h2 className="text-xs font-mono text-center text-[var(--preview-primary)] uppercase tracking-[0.2em] font-bold">
                      RECOGNITION INDEX
                    </h2>
                    <div className="space-y-3">
                      {[
                        { title: 'National Documentary Honor', host: 'Ministry of Information', year: '2025' },
                        { title: 'Varanasi Alleys Solo Exhibition', host: 'Ganga Art Gallery', year: '2024' },
                        { title: 'Rural Heritage Photography Award', host: 'UNESCO India Council', year: '2023' }
                      ].map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center p-3 rounded bg-[var(--preview-cards)] border border-[var(--preview-borders)] text-[11px] font-mono text-neutral-300">
                          <div className="space-y-0.5">
                            <span className="text-white uppercase font-bold">{item.title}</span>
                            <span className="text-neutral-500 text-[10px] block">{item.host}</span>
                          </div>
                          <span className="text-[var(--preview-primary)]">{item.year}</span>
                        </div>
                      ))}
                    </div>
                  </section>
                );
              }

              // RENDER MAP
              if (sec.type === 'map') {
                return (
                  <section key={sec.id} className="py-16 px-6 border-b border-[var(--preview-borders)] text-center space-y-4">
                    <div className="max-w-xl mx-auto space-y-2">
                      <span className="text-[9px] font-mono text-[var(--preview-primary)] uppercase tracking-wider font-bold">LOCATION MATRIX</span>
                      <h3 className="text-xs text-white uppercase font-mono tracking-widest flex items-center gap-1 justify-center">
                        <MapPin className="w-3.5 h-3.5 text-[var(--preview-primary)]" />
                        <span>{sec.settings.mapLocation || 'Varanasi, Uttar Pradesh, India'}</span>
                      </h3>
                    </div>

                    {/* Styled Mock Dark Map Box */}
                    <div className="w-full max-w-4xl mx-auto h-48 rounded bg-[var(--preview-cards)] border border-[var(--preview-borders)] relative overflow-hidden flex flex-col items-center justify-center space-y-2">
                      <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#e5c158_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />
                      <div className="relative w-8 h-8 rounded-full bg-[var(--preview-primary)]/20 flex items-center justify-center animate-ping" />
                      <div className="absolute w-6 h-6 rounded-full bg-[var(--preview-primary)] border border-neutral-950 flex items-center justify-center text-neutral-950 shadow-lg">
                        <Compass className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-[9px] font-mono text-neutral-400 uppercase tracking-widest z-10 pt-4">Coordinates Indexed: 25.3176° N, 83.0062° E</span>
                    </div>
                  </section>
                );
              }

              // RENDER NEWSLETTER
              if (sec.type === 'newsletter') {
                return (
                  <section key={sec.id} className="py-16 px-6 border-b border-[var(--preview-borders)] text-center bg-[var(--preview-cards)]">
                    <div className="max-w-md mx-auto space-y-4">
                      <span className="text-[9px] font-mono text-[var(--preview-primary)] uppercase tracking-[0.25em] font-bold">JOURNAL</span>
                      <h2 className="text-sm font-serif text-white tracking-wider">
                        {sec.settings.title || 'Subscribe to the Chronicles'}
                      </h2>
                      <p className="text-[10px] text-neutral-400 leading-relaxed">
                        Weekly logs summarizing camera settings, photographic compositions, and project travel schedules.
                      </p>

                      <form onSubmit={handleSubscribe} className="flex gap-2">
                        {newsletterSubscribed ? (
                          <div className="w-full py-2 bg-green-500/10 border border-green-500/20 text-green-400 font-mono text-[9px] uppercase tracking-widest rounded flex items-center justify-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Indexed Successfully!
                          </div>
                        ) : (
                          <>
                            <input 
                              type="email" 
                              required
                              value={newsletterEmail}
                              onChange={e => setNewsletterEmail(e.target.value)}
                              placeholder="Enter your email" 
                              className="flex-1 bg-[var(--preview-bg)] border border-[var(--preview-borders)] rounded px-3 py-2 text-xs text-white focus:border-[var(--preview-primary)] focus:outline-none"
                            />
                            <button type="submit" className="px-4 py-2 bg-[var(--preview-primary)] text-neutral-950 font-mono font-bold text-[9px] uppercase tracking-wider rounded hover:bg-[var(--preview-hover)] transition-colors">
                              Subscribe
                            </button>
                          </>
                        )}
                      </form>
                    </div>
                  </section>
                );
              }

              // RENDER CUSTOM HTML
              if (sec.type === 'customHtml') {
                return (
                  <section key={sec.id} className="p-6 border-b border-[var(--preview-borders)]">
                    <div 
                      className="text-xs" 
                      dangerouslySetInnerHTML={{ __html: sec.settings.htmlCode || '<div class="text-center text-neutral-500 py-4 font-mono">Custom HTML Element</div>' }} 
                    />
                  </section>
                );
              }

              return null;
            })}
          </main>

          {/* MOCK DYNAMIC FOOTER */}
          <footer className="bg-[var(--preview-cards)] border-t border-[var(--preview-borders)] py-12 px-6">
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
              
              {/* Logo / Brand */}
              <div className="space-y-3">
                <h2 className="text-xs font-mono uppercase text-[var(--preview-primary)] tracking-[0.2em] font-bold">
                  {config.footer.logo || 'LUMOXARYAN'}
                </h2>
                <p className="text-[10px] text-[var(--preview-secondary)] leading-relaxed max-w-xs">
                  Cinematic documentary and street photography centered on unmanipulated cultural narratives.
                </p>
                <p className="text-[9px] font-mono text-neutral-600">
                  {config.footer.copyright || '© 2026 Aryan Sharma'}
                </p>
              </div>

              {/* Coordinates */}
              <div className="space-y-3 text-[10px] font-mono text-neutral-400">
                <span className="text-[9px] text-[var(--preview-primary)] uppercase font-bold block">OPERATIONAL DESK</span>
                <p className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-neutral-500" />
                  <span>{config.footer.location || 'Varanasi, India'}</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-neutral-500" />
                  <span>{config.footer.email || 'aryan@lumoxaryan.com'}</span>
                </p>
              </div>

              {/* Social Channels */}
              <div className="space-y-3">
                <span className="text-[9px] text-[var(--preview-primary)] uppercase font-bold block">PLATFORM LOGS</span>
                <div className="flex flex-wrap gap-2">
                  {config.footer.socialLinks.map(platform => (
                    <span 
                      key={platform}
                      className="px-2 py-1 rounded text-[8px] font-mono uppercase bg-[var(--preview-bg)] border border-[var(--preview-borders)] text-neutral-400 hover:text-white hover:border-[var(--preview-primary)] transition-all cursor-pointer"
                    >
                      {platform}
                    </span>
                  ))}
                </div>
              </div>

            </div>
          </footer>

        </div>
      </div>

    </div>
  );
}
