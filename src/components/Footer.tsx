/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Mail, Instagram, Youtube, Compass, Send, Check } from 'lucide-react';

interface FooterProps {
  onNavClick: (sectionId: string) => void;
}

export default function Footer({ onNavClick }: FooterProps) {
  const [email, setEmail] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      setEmail('');
    }, 4000);
  };

  return (
    <footer className="bg-neutral-950 border-t border-neutral-900 pt-20 pb-10 px-6 sm:px-12 relative overflow-hidden select-none">
      
      {/* Visual Accent */}
      <div className="absolute bottom-0 right-0 w-[300px] h-[300px] bg-amber-500/5 blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10 space-y-16">
        
        {/* Upper footer grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start pb-12 border-b border-neutral-900">
          
          {/* Column 1: Brand details (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-1.5 cursor-pointer" onClick={() => onNavClick('hero')}>
              <span className="text-xl sm:text-2xl font-sans tracking-[0.25em] font-light text-neutral-100 uppercase block">
                LUMOXARYAN
              </span>
              <span className="text-xs font-mono tracking-[0.15em] text-amber-500 uppercase block">
                Aryan Sharma Photography
              </span>
            </div>
            
            <p className="text-neutral-500 text-sm max-w-sm font-light leading-relaxed">
              Documentary, Street, Landscape, and Portrait Photographer focused on visual storytelling, cultural preservation, and the preservation of human emotion across high-altitude and rural territories.
            </p>

            {/* Social handles */}
            <div className="flex gap-4 items-center pt-2">
              <a href="#" className="w-9 h-9 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-400 hover:text-amber-500 hover:border-amber-500/30 transition-all">
                <Instagram className="w-4.5 h-4.5 stroke-[1.5]" />
              </a>
              <a href="#" className="w-9 h-9 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-400 hover:text-amber-500 hover:border-amber-500/30 transition-all">
                <Youtube className="w-4.5 h-4.5 stroke-[1.5]" />
              </a>
              <a href="#" className="w-9 h-9 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-400 hover:text-amber-500 hover:border-amber-500/30 transition-all">
                <Compass className="w-4.5 h-4.5 stroke-[1.5]" />
              </a>
            </div>
          </div>

          {/* Column 2: Navigation Links (3 cols) */}
          <div className="lg:col-span-3 space-y-6">
            <h4 className="text-xs font-mono uppercase tracking-[0.2em] text-neutral-400 border-b border-neutral-900 pb-2">
              Directory
            </h4>
            <ul className="space-y-3 font-mono text-xs uppercase tracking-wider">
              {[
                { id: 'portfolio', label: 'Selected Work' },
                { id: 'about-section', label: 'About Me' },
                { id: 'services', label: 'Contact' },
              ].map((link) => (
                <li key={link.id}>
                  <button
                    onClick={() => onNavClick(link.id)}
                    className="text-neutral-400 hover:text-amber-500 transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Newsletter (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            <h4 className="text-xs font-mono uppercase tracking-[0.2em] text-neutral-400 border-b border-neutral-900 pb-2">
              The Dispatch Newsletter
            </h4>
            <p className="text-xs text-neutral-500 leading-relaxed font-light">
              Subscribe to receive exclusive catalogs of limited-edition prints, field journal releases, and schedule updates for upcoming travel assignments.
            </p>

            <form onSubmit={handleSubscribe} className="space-y-3">
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full bg-neutral-900 border border-neutral-800 rounded py-3 pl-4 pr-12 text-xs text-neutral-300 focus:outline-none focus:border-amber-500"
                />
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-amber-500 hover:text-amber-400 transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>

              {success && (
                <p className="text-[10px] font-mono text-amber-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Check className="w-4.5 h-4.5" /> Subscription logged successfully. Welcome.
                </p>
              )}
            </form>
          </div>

        </div>

        {/* Lower footer copyright details */}
        <div className="flex flex-col sm:flex-row justify-between items-center text-[10px] sm:text-xs font-mono text-neutral-600 uppercase tracking-widest gap-4">
          <span>Copyright © 2026 LUMOXARYAN. All rights reserved.</span>
          <div className="flex gap-6">
            <a href="#" className="hover:text-amber-500/80 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-amber-500/80 transition-colors">Licensing Terms</a>
            <span className="text-neutral-800">|</span>
            <a href="/admin" className="hover:text-amber-500 transition-colors">Admin Console</a>
          </div>
        </div>

      </div>
    </footer>
  );
}
