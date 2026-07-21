/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Mail, Instagram, MessageSquare, Linkedin, Send, Check, User, Building, Briefcase, Youtube, Compass } from 'lucide-react';
import { isSupabaseConfigured, fetchSettingFromSupabase } from '../lib/supabaseClient';

export default function ServicesAndBooking() {
  const [bookingForm, setBookingForm] = useState({
    name: '',
    email: '',
    organization: '',
    serviceType: 'documentary',
    brief: ''
  });
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Dynamic Contact & Social Settings State
  const [contact, setContact] = useState(() => {
    const local = localStorage.getItem('lumox_contact_settings');
    return local ? JSON.parse(local) : {
      email: 'aryan@lumoxaryan.com',
      whatsapp: '+91 98765 43210',
      location: 'Varanasi, India',
      availability: 'Available for global travel & assignments'
    };
  });

  const [socials, setSocials] = useState(() => {
    const local = localStorage.getItem('lumox_social_settings');
    return local ? JSON.parse(local) : {
      instagram: 'https://instagram.com/lumoxaryan',
      youtube: 'https://youtube.com',
      linkedin: 'https://linkedin.com',
      behance: 'https://behance.net'
    };
  });

  // Keep synced in real-time with administrative updates (Supabase + localStorage polling)
  useEffect(() => {
    const syncSettings = () => {
      // 1. Sync contact settings
      const localContact = localStorage.getItem('lumox_contact_settings');
      if (localContact) {
        try {
          const parsed = JSON.parse(localContact);
          setContact((prev: any) => {
            if (JSON.stringify(prev) !== JSON.stringify(parsed)) {
              return parsed;
            }
            return prev;
          });
        } catch (e) {
          console.error('Failed to parse local contact settings:', e);
        }
      }

      // 2. Sync social settings
      const localSocial = localStorage.getItem('lumox_social_settings');
      if (localSocial) {
        try {
          const parsed = JSON.parse(localSocial);
          setSocials((prev: any) => {
            if (JSON.stringify(prev) !== JSON.stringify(parsed)) {
              return parsed;
            }
            return prev;
          });
        } catch (e) {
          console.error('Failed to parse local social settings:', e);
        }
      }

      // 3. Fetch from Supabase for cross-device, cross-domain, or sandboxed environments
      if (isSupabaseConfigured) {
        fetchSettingFromSupabase('lumox_contact_settings')
          .then(fetched => {
            if (fetched) {
              setContact((prev: any) => {
                if (JSON.stringify(prev) !== JSON.stringify(fetched)) {
                  localStorage.setItem('lumox_contact_settings', JSON.stringify(fetched));
                  return fetched;
                }
                return prev;
              });
            }
          })
          .catch(err => {
            console.error('Failed to sync contact settings from Supabase:', err);
          });

        fetchSettingFromSupabase('lumox_social_settings')
          .then(fetched => {
            if (fetched) {
              setSocials((prev: any) => {
                if (JSON.stringify(prev) !== JSON.stringify(fetched)) {
                  localStorage.setItem('lumox_social_settings', JSON.stringify(fetched));
                  return fetched;
                }
                return prev;
              });
            }
          })
          .catch(err => {
            console.error('Failed to sync social settings from Supabase:', err);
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

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setBookingSuccess(true);
    setTimeout(() => {
      setBookingSuccess(false);
      setBookingForm({
        name: '',
        email: '',
        organization: '',
        serviceType: 'documentary',
        brief: ''
      });
    }, 5000);
  };

  const getInstagramUsername = (url: string) => {
    if (!url) return '@lumoxaryan';
    const parts = url.replace(/\/$/, '').split('/');
    return parts.length > 0 ? `@${parts[parts.length - 1]}` : '@lumoxaryan';
  };

  return (
    <section id="services" className="relative py-24 sm:py-32 bg-neutral-950 px-6 sm:px-12 border-t border-neutral-900">
      
      {/* Background radial accent */}
      <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] rounded-full bg-amber-500/[0.03] blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-neutral-900 pb-8 mb-16 gap-6">
          <div className="space-y-4">
            <span className="text-xs font-mono uppercase tracking-[0.3em] text-amber-500">
              Get In Touch
            </span>
            <h2
              id="services-section-title"
              className="text-3xl sm:text-5xl font-serif text-white tracking-tight"
            >
              Contact & Commissions
            </h2>
          </div>
          <span className="text-[11px] font-mono text-neutral-500 uppercase tracking-widest border border-neutral-900 px-3 py-1.5 rounded-full">
            ● {contact.availability}
          </span>
        </div>

        {/* 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          
          {/* Column 1: Call to Action and Direct Channels (5 cols) */}
          <div className="lg:col-span-5 space-y-10">
            <div className="space-y-6">
              <span className="text-xs font-mono uppercase tracking-widest text-amber-500/80 bg-amber-500/5 px-3 py-1 border border-amber-500/10 rounded">
                Available for assignments and collaborations
              </span>
              <h3 className="text-2xl sm:text-3xl font-serif text-white tracking-tight leading-snug">
                Let's co-create powerful visual narratives.
              </h3>
              <p className="text-neutral-400 text-sm leading-relaxed">
                I combine visual storytelling with documentary rigor to produce raw, compelling imagery for institutions, publications, and commercial brands worldwide.
              </p>
            </div>

            {/* AVAILABLE FOR Bullet Grid */}
            <div className="p-6 bg-neutral-900/30 border border-neutral-900/80 rounded-xl space-y-4">
              <h4 className="text-xs font-mono text-amber-500 uppercase tracking-[0.25em] flex items-center gap-2">
                <Briefcase className="w-4 h-4 stroke-[1.5]" /> AVAILABLE FOR
              </h4>
              <ul className="space-y-3">
                {[
                  'Documentary Photography',
                  'Editorial Assignments',
                  'Portrait Sessions',
                  'Tourism Campaigns',
                  'NGO Storytelling Projects',
                ].map((item, index) => (
                  <li key={index} className="flex items-center gap-3 text-xs sm:text-sm text-neutral-300 font-light">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500/60 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Direct Contact Channels */}
            <div className="space-y-4 pt-4 border-t border-neutral-900">
              <h4 className="text-xs font-mono text-neutral-500 uppercase tracking-[0.25em]">
                Direct Coordinates
              </h4>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Email */}
                {contact.email && (
                  <a
                    href={`mailto:${contact.email}`}
                    className="flex items-center gap-3.5 p-4 rounded-xl bg-neutral-900/20 border border-neutral-900 hover:border-amber-500/30 hover:bg-neutral-900/40 transition-all group"
                  >
                    <div className="w-9 h-9 rounded-full bg-neutral-950 flex items-center justify-center text-neutral-400 group-hover:text-amber-500 transition-colors">
                      <Mail className="w-4.5 h-4.5 stroke-[1.5]" />
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-mono text-neutral-500 uppercase block">Email Me</span>
                      <span className="text-xs text-neutral-200 group-hover:text-white transition-colors truncate max-w-[130px] block">{contact.email}</span>
                    </div>
                  </a>
                )}

                {/* WhatsApp */}
                {contact.whatsapp && (
                  <a
                    href={`https://wa.me/${contact.whatsapp.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3.5 p-4 rounded-xl bg-neutral-900/20 border border-neutral-900 hover:border-amber-500/30 hover:bg-neutral-900/40 transition-all group"
                  >
                    <div className="w-9 h-9 rounded-full bg-neutral-950 flex items-center justify-center text-neutral-400 group-hover:text-amber-500 transition-colors">
                      <MessageSquare className="w-4.5 h-4.5 stroke-[1.5]" />
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-mono text-neutral-500 uppercase block">WhatsApp Chat</span>
                      <span className="text-xs text-neutral-200 group-hover:text-white transition-colors truncate max-w-[130px] block">{contact.whatsapp}</span>
                    </div>
                  </a>
                )}

                {/* Instagram */}
                {socials.instagram && (
                  <a
                    href={socials.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3.5 p-4 rounded-xl bg-neutral-900/20 border border-neutral-900 hover:border-amber-500/30 hover:bg-neutral-900/40 transition-all group"
                  >
                    <div className="w-9 h-9 rounded-full bg-neutral-950 flex items-center justify-center text-neutral-400 group-hover:text-amber-500 transition-colors">
                      <Instagram className="w-4.5 h-4.5 stroke-[1.5]" />
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-mono text-neutral-500 uppercase block">Instagram Feed</span>
                      <span className="text-xs text-neutral-200 group-hover:text-white transition-colors truncate max-w-[130px] block">
                        {getInstagramUsername(socials.instagram)}
                      </span>
                    </div>
                  </a>
                )}

                {/* LinkedIn */}
                {socials.linkedin && (
                  <a
                    href={socials.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3.5 p-4 rounded-xl bg-neutral-900/20 border border-neutral-900 hover:border-amber-500/30 hover:bg-neutral-900/40 transition-all group"
                  >
                    <div className="w-9 h-9 rounded-full bg-neutral-950 flex items-center justify-center text-neutral-400 group-hover:text-amber-500 transition-colors">
                      <Linkedin className="w-4.5 h-4.5 stroke-[1.5]" />
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-mono text-neutral-500 uppercase block">LinkedIn</span>
                      <span className="text-xs text-neutral-200 group-hover:text-white transition-colors block">Connect</span>
                    </div>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Column 2: Booking Proposal Form (7 cols) */}
          <div className="lg:col-span-7 bg-neutral-900/20 border border-neutral-900 p-6 sm:p-10 rounded-2xl space-y-8">
            <div className="space-y-2">
              <h3 className="text-xl font-serif text-white">Initiate Assignment Inquiry</h3>
              <p className="text-xs text-neutral-400 leading-relaxed font-light">
                Submit your project goals, geographic boundaries, or editorial pitches. I respond to inquiries within 24–48 hours with visual strategy ideas.
              </p>
            </div>

            <form onSubmit={handleBookingSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest block">Your Name</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500">
                      <User className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      required
                      value={bookingForm.name}
                      onChange={(e) => setBookingForm({ ...bookingForm, name: e.target.value })}
                      placeholder="e.g. Sarah Jenkins"
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-lg py-3 pl-10 pr-4 text-xs text-neutral-300 focus:outline-none focus:border-amber-500/80 transition-all"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest block">Email Address</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500">
                      <Mail className="w-4 h-4" />
                    </span>
                    <input
                      type="email"
                      required
                      value={bookingForm.email}
                      onChange={(e) => setBookingForm({ ...bookingForm, email: e.target.value })}
                      placeholder="e.g. sarah@tourismboard.org"
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-lg py-3 pl-10 pr-4 text-xs text-neutral-300 focus:outline-none focus:border-amber-500/80 transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest block">Organization / Agency</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500">
                      <Building className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      value={bookingForm.organization}
                      onChange={(e) => setBookingForm({ ...bookingForm, organization: e.target.value })}
                      placeholder="e.g. National Geographic, Tourism Board"
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-lg py-3 pl-10 pr-4 text-xs text-neutral-300 focus:outline-none focus:border-amber-500/80 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest block">Inquiry Type</label>
                  <select
                    value={bookingForm.serviceType}
                    onChange={(e) => setBookingForm({ ...bookingForm, serviceType: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg py-3 px-4 text-xs text-neutral-300 focus:outline-none focus:border-amber-500/80 transition-all font-mono"
                  >
                    <option value="documentary">Documentary Assignment</option>
                    <option value="editorial">Editorial Project</option>
                    <option value="tourism">Tourism Campaign</option>
                    <option value="portraits">Portrait Commission</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest block">Project Brief / Collaboration Objectives</label>
                <textarea
                  required
                  value={bookingForm.brief}
                  onChange={(e) => setBookingForm({ ...bookingForm, brief: e.target.value })}
                  rows={4}
                  placeholder="Tell me about your editorial narrative, schedule coordinates, target demographics, and publishing goals..."
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3 text-xs text-neutral-300 focus:outline-none focus:border-amber-500/80 leading-relaxed"
                />
              </div>

              {bookingSuccess ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center gap-3 text-amber-500 text-xs font-mono uppercase"
                >
                  <Check className="w-5 h-5 stroke-[2]" />
                  <span>Your proposal has been logged. I look forward to connecting.</span>
                </motion.div>
              ) : (
                <button
                  type="submit"
                  className="w-full py-4 bg-amber-500 hover:bg-amber-600 text-neutral-950 font-mono text-xs uppercase tracking-widest font-semibold transition-all flex items-center justify-center gap-2 rounded-lg"
                >
                  <Send className="w-4 h-4" />
                  <span>Submit Shoot Proposal</span>
                </button>
              )}
            </form>
          </div>

        </div>

      </div>
    </section>
  );
}
