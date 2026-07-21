/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Camera, Feather, Eye, Sparkles } from 'lucide-react';
import { isSupabaseConfigured, fetchSettingFromSupabase } from '../lib/supabaseClient';
import ProgressiveImage from './ProgressiveImage';

export default function AboutAndAwards() {
  const [settings, setSettings] = useState(() => {
    const local = localStorage.getItem('lumox_about_settings');
    return local ? JSON.parse(local) : {
      quote: '"We do not create stories. We witness them and give them a voice."',
      biography_p1: "I'm Aryan Sharma, a documentary photographer based in India.",
      biography_p2: 'My work focuses on people, culture, traditions, and everyday life. Through photography, I aim to preserve authentic moments and tell stories that might otherwise go unnoticed.',
      biography_p3: 'I am currently building long-form documentary projects while working on photography assignments, editorial storytelling, and portrait work.',
      philosophy1_title: 'Narrative First',
      philosophy1_desc: 'Every photograph must possess a narrative structure. Without a soul or an inherent human story, an image is merely a static arrangement of light.',
      philosophy2_title: 'Technical Honesty',
      philosophy2_desc: 'Preserving raw colors, real-world textures, and authentic ambient lighting. No synthetic manipulations—only organic exposure adjustments.'
    };
  });

  // Keep synced in real-time with administrative updates (Supabase + localStorage polling)
  useEffect(() => {
    const syncSettings = () => {
      // 1. First sync with local storage if it exists (for immediate same-tab or cross-tab same-origin changes)
      const local = localStorage.getItem('lumox_about_settings');
      if (local) {
        try {
          const parsed = JSON.parse(local);
          setSettings((prev: any) => {
            if (JSON.stringify(prev) !== JSON.stringify(parsed)) {
              return parsed;
            }
            return prev;
          });
        } catch (e) {
          console.error('Failed to parse local about settings:', e);
        }
      }

      // 2. Fetch from Supabase for cross-device, cross-domain, or sandboxed environments
      if (isSupabaseConfigured) {
        fetchSettingFromSupabase('lumox_about_settings')
          .then(fetched => {
            if (fetched) {
              setSettings((prev: any) => {
                if (JSON.stringify(prev) !== JSON.stringify(fetched)) {
                  localStorage.setItem('lumox_about_settings', JSON.stringify(fetched));
                  return fetched;
                }
                return prev;
              });
            }
          })
          .catch(err => {
            console.error('Failed to sync about settings from Supabase:', err);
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

  return (
    <section id="about-section" className="relative py-24 sm:py-32 bg-neutral-950 border-t border-neutral-900 overflow-hidden">
      
      {/* Background radial accent */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full bg-amber-500/5 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-12 relative z-10">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16 border-b border-neutral-900 pb-10">
          <div className="space-y-4">
            <span className="text-xs font-mono uppercase tracking-[0.3em] text-amber-500 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500 stroke-[1.5]" />
              The Storyteller Behind The Lens
            </span>
            <h2
              id="about-headline"
              className="text-3xl sm:text-5xl font-serif text-white tracking-tight leading-tight"
            >
              About Me
            </h2>
          </div>
          <p className="text-neutral-400 text-xs sm:text-sm font-mono max-w-sm leading-relaxed uppercase tracking-wider">
            {settings.quote}
          </p>
        </div>

        {/* Biography & Philosophy Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Column 1: Bio & Philosophy (Left) */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-6">
              <p className="text-xl sm:text-2xl font-light text-neutral-200 leading-relaxed font-serif italic">
                {settings.biography_p1}
              </p>
              <p className="text-neutral-400 text-sm sm:text-base font-light leading-relaxed">
                {settings.biography_p2}
              </p>
              <p className="text-neutral-400 text-sm sm:text-base font-light leading-relaxed">
                {settings.biography_p3}
              </p>
            </div>

            {/* Core Values / Philosophy Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
              <div className="p-6 bg-neutral-900/40 border border-neutral-900 rounded-lg hover:border-amber-500/20 transition-colors">
                <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500 mb-4">
                  <Feather className="w-5 h-5 stroke-[1.5]" />
                </div>
                <h3 className="text-white font-serif text-lg mb-2">{settings.philosophy1_title}</h3>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  {settings.philosophy1_desc}
                </p>
              </div>

              <div className="p-6 bg-neutral-900/40 border border-neutral-900 rounded-lg hover:border-amber-500/20 transition-colors">
                <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500 mb-4">
                  <Eye className="w-5 h-5 stroke-[1.5]" />
                </div>
                <h3 className="text-white font-serif text-lg mb-2">{settings.philosophy2_title}</h3>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  {settings.philosophy2_desc}
                </p>
              </div>
            </div>
          </div>

          {/* Column 2: Professional Portrait (Right) */}
          <div className="lg:col-span-5 flex flex-col space-y-4">
            {settings.portraitUrl ? (
              <div className="relative aspect-[4/5] rounded-xl overflow-hidden border border-neutral-900/60 bg-neutral-900/20 group shadow-2xl">
                <ProgressiveImage
                  src={settings.portraitUrl}
                  alt="Aryan Sharma Portrait"
                  aspectRatio="aspect-[4/5]"
                  focusPoint={settings.portraitFocusPoint || 'center'}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <div className="absolute top-6 left-6 w-4 h-4 border-t border-l border-white/20" />
                <div className="absolute top-6 right-6 w-4 h-4 border-t border-r border-white/20" />
                <div className="absolute bottom-6 left-6 w-4 h-4 border-b border-l border-white/20" />
                <div className="absolute bottom-6 right-6 w-4 h-4 border-b border-r border-white/20" />
                
                <div className="absolute bottom-6 left-6 right-6 text-center z-10 bg-black/45 backdrop-blur-xs py-2 px-4 rounded-md border border-white/5">
                  <p className="text-white text-[10px] font-mono uppercase tracking-widest">
                    Varanasi, India
                  </p>
                </div>
              </div>
            ) : (
              <div className="relative aspect-[4/5] rounded-xl overflow-hidden border border-dashed border-neutral-800 bg-neutral-900/20 flex flex-col items-center justify-center p-8 text-center group hover:bg-neutral-900/40 hover:border-amber-500/20 transition-all duration-500">
                {/* Decorative Corner Brackets (Mock Viewfinder Camera Focus) */}
                <div className="absolute top-6 left-6 w-4 h-4 border-t border-l border-neutral-700 group-hover:border-amber-500/40 transition-colors duration-500" />
                <div className="absolute top-6 right-6 w-4 h-4 border-t border-r border-neutral-700 group-hover:border-amber-500/40 transition-colors duration-500" />
                <div className="absolute bottom-6 left-6 w-4 h-4 border-b border-l border-neutral-700 group-hover:border-amber-500/40 transition-colors duration-500" />
                <div className="absolute bottom-6 right-6 w-4 h-4 border-b border-r border-neutral-700 group-hover:border-amber-500/40 transition-colors duration-500" />
                
                {/* Centered Minimal Camera/Icon Visual */}
                <div className="relative flex items-center justify-center w-16 h-16 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-500 group-hover:text-amber-500/70 group-hover:border-amber-500/20 transition-all duration-500 mb-4 shadow-inner">
                  <Camera className="w-7 h-7 stroke-[1.2]" />
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-500 block">
                    Portrait Placeholder
                  </span>
                  <p className="text-neutral-300 font-serif text-sm italic">
                    "Add Aryan Sharma portrait here"
                  </p>
                </div>

                <div className="absolute bottom-6 left-6 right-6 text-center">
                  <p className="text-neutral-600 text-[9px] font-mono uppercase tracking-widest">
                    Varanasi, India
                  </p>
                </div>
              </div>
            )}
            
            <div className="p-4 bg-neutral-900/30 border border-neutral-900/60 rounded-lg text-center text-xs font-mono text-neutral-500 uppercase tracking-widest">
              Available for assignments worldwide
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
