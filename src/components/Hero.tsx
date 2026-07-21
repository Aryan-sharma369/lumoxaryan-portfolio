/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Camera, MapPin, Compass, ArrowDown } from 'lucide-react';
import { resolveAsset } from '../data';
import { isSupabaseConfigured, fetchSettingFromSupabase } from '../lib/supabaseClient';

interface HeroProps {
  onNavClick: (sectionId: string) => void;
  activeSection: string;
}

export default function Hero({ onNavClick, activeSection }: HeroProps) {
  // Load settings from localStorage with static defaults
  const [settings, setSettings] = useState(() => {
    const local = localStorage.getItem('lumox_hero_settings');
    if (local) {
      try {
        const parsed = JSON.parse(local);
        return {
          ...parsed,
          coverUrl: resolveAsset(parsed.coverUrl)
        };
      } catch (e) {
        // fallback
      }
    }
    return {
      title: 'LUMOXARYAN',
      subtitle: 'Aryan Sharma Photography',
      tagline: 'I document people, culture, traditions, and everyday life through photography. My work focuses on authentic moments, human connection, and visual storytelling.',
      locationText: 'Varanasi, India',
      coverUrl: resolveAsset('/src/assets/images/Hero-cover.jpg')
    };
  });

  // Keep synced in real-time with administrative updates (Supabase + localStorage polling)
  useEffect(() => {
    const syncSettings = () => {
      // 1. First sync with local storage if it exists (for immediate same-tab or cross-tab same-origin changes)
      const local = localStorage.getItem('lumox_hero_settings');
      if (local) {
        try {
          const parsed = JSON.parse(local);
          const mapped = {
            ...parsed,
            coverUrl: resolveAsset(parsed.coverUrl)
          };
          setSettings((prev: any) => {
            if (JSON.stringify(prev) !== JSON.stringify(mapped)) {
              return mapped;
            }
            return prev;
          });
        } catch (e) {
          console.error('Failed to parse local hero settings:', e);
        }
      }

      // 2. Fetch from Supabase for cross-device, cross-domain, or sandboxed environments
      if (isSupabaseConfigured) {
        fetchSettingFromSupabase('lumox_hero_settings')
          .then(fetched => {
            if (fetched) {
              const mapped = {
                ...fetched,
                coverUrl: resolveAsset(fetched.coverUrl)
              };
              setSettings((prev: any) => {
                if (JSON.stringify(prev) !== JSON.stringify(mapped)) {
                  localStorage.setItem('lumox_hero_settings', JSON.stringify(fetched));
                  return mapped;
                }
                return prev;
              });
            }
          })
          .catch(err => {
            console.error('Failed to sync hero settings from Supabase:', err);
          });
      }
    };

    // Initial sync
    syncSettings();

    // Poll every 3 seconds for active sync
    const interval = setInterval(syncSettings, 3000);

    // Also listen to window storage events
    window.addEventListener('storage', syncSettings);

    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', syncSettings);
    };
  }, []);

  const heroBackgroundUrl = settings.coverUrl || resolveAsset('/src/assets/images/Hero-cover.jpg');

  const navItems = [
    { id: 'portfolio', label: 'Selected Work' },
    { id: 'about-section', label: 'About Me' },
    { id: 'services', label: 'Contact' },
  ];

  return (
    <div id="hero-section" className="relative min-h-screen bg-neutral-950 flex flex-col justify-between overflow-hidden">
      
      {/* Header/Navigation */}
      <header className="absolute top-0 left-0 w-full z-40 px-6 py-6 sm:px-12 md:py-8 flex justify-between items-center border-b border-white/5 backdrop-blur-sm bg-neutral-950/20">
        <motion.div
          id="header-brand-logo"
          className="cursor-pointer flex flex-col items-start select-none"
          onClick={() => onNavClick('hero')}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
        >
          <span className="text-xl sm:text-2xl font-sans tracking-[0.2em] font-light text-neutral-100 uppercase">
            {settings.title}
          </span>
          <span className="text-[9px] font-mono tracking-[0.15em] text-amber-500 uppercase">
            {settings.subtitle}
          </span>
        </motion.div>
 
        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-10">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onNavClick(item.id)}
              className={`text-xs font-mono uppercase tracking-[0.2em] transition-all hover:text-amber-500 relative py-1 ${
                activeSection === item.id ? 'text-amber-500' : 'text-neutral-400'
              }`}
            >
              {item.label}
              {activeSection === item.id && (
                <motion.div
                  layoutId="activeNavLine"
                  className="absolute bottom-0 left-0 w-full h-[1px] bg-amber-500"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
            </button>
          ))}
        </nav>
 
        {/* Contact/Booking CTA */}
        <motion.button
          id="cta-booking-button"
          onClick={() => onNavClick('services')}
          className="px-5 py-2 sm:px-6 sm:py-2.5 border border-amber-500/30 text-amber-500 text-xs font-mono uppercase tracking-widest bg-amber-500/5 hover:bg-amber-500 hover:text-neutral-950 transition-all duration-300"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
        >
          Hire Me
        </motion.button>
      </header>
 
      {/* Cinematic Background Layer with Ken Burns Zoom & Dark Vignette */}
      <div className="absolute inset-0 z-0 overflow-hidden select-none">
        <motion.div
          className="w-full h-full"
          initial={{ scale: 1.15, opacity: 0 }}
          animate={{ scale: 1.02, opacity: 1 }}
          transition={{ duration: 12, ease: 'easeOut' }}
        >
          <img
            src={heroBackgroundUrl || undefined}
            alt="Cinematic streets of India background"
            referrerPolicy="no-referrer"
            style={{
              opacity: (settings.opacity !== undefined ? settings.opacity : 60) / 100,
              filter: `brightness(${(settings.brightness !== undefined ? settings.brightness : 70) / 100}) contrast(${(settings.contrast !== undefined ? settings.contrast : 105) / 100})`
            }}
            className="w-full h-full object-cover transition-all duration-300"
          />
        </motion.div>
        {/* Multilayer gradient scrim overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/40 to-neutral-950/80" />
        <div className="absolute inset-0 bg-radial-gradient from-transparent via-neutral-950/20 to-neutral-950" />
      </div>
 
      {/* Main Content (Vertically Centered) */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-6 sm:px-12 pt-32 pb-16 flex-1 flex flex-col justify-center">
        <div className="max-w-4xl space-y-6 sm:space-y-8">
          
          {/* Metadata Tag */}
          <motion.div
            className="flex items-center gap-3 text-amber-500/80 font-mono text-xs uppercase tracking-[0.3em]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
          >
            <Camera className="w-4 h-4 text-amber-500 stroke-[1.5]" />
            <span>Documentary Photographer • Visual Storyteller</span>
          </motion.div>
 
          {/* Epic Main Headline */}
          <div className="space-y-4">
            <h2 className="sr-only">Aryan Sharma — LUMOXARYAN Portfolio</h2>
            <h1
              id="hero-main-title"
              className="text-4xl sm:text-6xl md:text-8xl font-serif text-white tracking-tight leading-[1.05] font-normal"
            >
              <motion.span
                className="block text-neutral-400"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.8 }}
              >
                {settings.headingLine1 || 'Stories Hidden'}
              </motion.span>
              <motion.span
                className="block font-light italic text-white"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7, duration: 0.8 }}
              >
                {settings.headingLine2 || 'In Plain Sight'}
              </motion.span>
            </h1>
          </div>
 
          {/* Supporting Pitch text */}
          <motion.p
            id="hero-supporting-description"
            className="text-neutral-400 text-sm sm:text-base md:text-lg max-w-xl font-sans font-light leading-relaxed tracking-wide"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.8 }}
          >
            {settings.tagline}
          </motion.p>
 
          {/* Interactive CTA Buttons */}
          <motion.div
            id="hero-action-buttons"
            className="flex flex-wrap gap-4 pt-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 0.8 }}
          >
            <button
              onClick={() => onNavClick('portfolio')}
              className="px-6 py-3.5 bg-amber-500 hover:bg-amber-600 text-neutral-950 font-mono text-xs uppercase tracking-widest font-semibold transition-all duration-300"
            >
              {settings.button1Text || 'View Work'}
            </button>
            <button
              onClick={() => onNavClick('services')}
              className="px-6 py-3.5 border border-white/20 hover:border-amber-500/50 text-neutral-100 hover:text-amber-500 font-mono text-xs uppercase tracking-widest backdrop-blur-sm bg-white/5 transition-all duration-300"
            >
              {settings.button2Text || 'Hire Me'}
            </button>
          </motion.div>
        </div>
      </div>

      {/* Hero Footer Meta Indicators & Scroll Down Indicator */}
      <div className="relative z-10 px-6 sm:px-12 py-8 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] sm:text-xs font-mono text-neutral-500 uppercase tracking-widest">
        <div className="flex items-center gap-6">
          <span className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-amber-500/50" /> Based in {settings.locationText}
          </span>
          <span className="hidden sm:inline">|</span>
          <span className="flex items-center gap-2">
            <Compass className="w-3.5 h-3.5 text-amber-500/50" /> Visual Journalist
          </span>
        </div>

        <motion.button
          onClick={() => onNavClick('portfolio')}
          className="flex items-center gap-2 text-neutral-400 hover:text-amber-500 transition-all group"
          animate={{ y: [0, 4, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
        >
          <span>Scroll to explore</span>
          <ArrowDown className="w-3.5 h-3.5 group-hover:translate-y-1 transition-transform" />
        </motion.button>
      </div>

    </div>
  );
}
