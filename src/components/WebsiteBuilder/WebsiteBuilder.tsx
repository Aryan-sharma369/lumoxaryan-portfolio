/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Settings, Layers, Palette, Type, Smartphone, Tablet, Laptop, Monitor, 
  RotateCcw, RotateCw, Save, Plus, Trash2, Copy, Eye, EyeOff, Check,
  ArrowUp, ArrowDown, ExternalLink, Globe, Code, Sliders, Menu, ChevronDown,
  FileText, Shield, Sparkles, Navigation, CheckCircle2, ChevronRight, HelpCircle
} from 'lucide-react';
import { 
  WebsiteBuilderConfig, BuilderPage, BuilderSection, SectionType, 
  SectionSettings, NavigationItem, ContactFormField 
} from './types';
import { DEFAULT_BUILDER_CONFIG } from './defaultSettings';
import LivePreview from './LivePreview';
import { PHOTOGRAPHS, resolveAsset } from '../../data';
import { Photograph } from '../../types';
import { 
  isSupabaseConfigured, 
  saveSettingToSupabase, 
  fetchSettingFromSupabase 
} from '../../lib/supabaseClient';

export default function WebsiteBuilder() {
  // Master Configuration State
  const [config, setConfig] = useState<WebsiteBuilderConfig>(() => {
    const local = localStorage.getItem('lumox_builder_config');
    return local ? JSON.parse(local) : DEFAULT_BUILDER_CONFIG;
  });

  // Load and manage photographs state
  const [photos, setPhotos] = useState<Photograph[]>(() => {
    const local = localStorage.getItem('lumox_photographs');
    if (local) {
      try {
        const parsed = JSON.parse(local) as Photograph[];
        return parsed.map(photo => ({
          ...photo,
          src: resolveAsset(photo.src)
        }));
      } catch (e) {
        return PHOTOGRAPHS.map(photo => ({
          ...photo,
          src: resolveAsset(photo.src)
        }));
      }
    }
    return PHOTOGRAPHS.map(photo => ({
      ...photo,
      src: resolveAsset(photo.src)
    }));
  });

  // Keep photos in sync with updates from MediaLibrary or other tabs/editors
  useEffect(() => {
    const handleStorageChange = () => {
      const local = localStorage.getItem('lumox_photographs');
      if (local) {
        try {
          const parsed = JSON.parse(local) as Photograph[];
          const mapped = parsed.map(photo => ({
            ...photo,
            src: resolveAsset(photo.src)
          }));
          if (JSON.stringify(mapped) !== JSON.stringify(photos)) {
            setPhotos(mapped);
          }
        } catch (e) {
          // fallback
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [photos]);

  // Undo / Redo / Snapshot History Stacks
  const [history, setHistory] = useState<string[]>([JSON.stringify(config)]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [historySnapshots, setHistorySnapshots] = useState<{ id: string; time: string; desc: string; data: string }[]>(() => {
    const local = localStorage.getItem('lumox_builder_snapshots');
    return local ? JSON.parse(local) : [
      { id: 'snap-1', time: 'Initial System Load', desc: 'Pre-configured black & gold preset loaded', data: JSON.stringify(DEFAULT_BUILDER_CONFIG) }
    ];
  });

  // Interactive UI states
  const [selectedPageId, setSelectedPageId] = useState<string>('home');
  const [breakpoint, setBreakpoint] = useState<'desktop' | 'laptop' | 'tablet' | 'mobile-landscape' | 'mobile-portrait'>('desktop');
  const [activeSidebarTab, setActiveSidebarTab] = useState<string>('pages');
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  // Modal / Form helper states
  const [newPageName, setNewPageName] = useState('');
  const [newPageSlug, setNewPageSlug] = useState('');
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);

  // Save current config to history stack (for Undo/Redo)
  const pushToHistory = (newConfig: WebsiteBuilderConfig) => {
    const serialized = JSON.stringify(newConfig);
    const updatedHistory = history.slice(0, historyIndex + 1);
    updatedHistory.push(serialized);
    
    // Cap history length to 30 items
    if (updatedHistory.length > 30) {
      updatedHistory.shift();
    }
    
    setHistory(updatedHistory);
    setHistoryIndex(updatedHistory.length - 1);
  };

  // Helper to safely update config & push to stack
  const updateConfig = (newConfig: WebsiteBuilderConfig) => {
    setConfig(newConfig);
    pushToHistory(newConfig);
  };

  // Trigger brief alert notification
  const triggerNotification = (msg: string) => {
    setSaveStatus(msg);
    setTimeout(() => setSaveStatus(null), 3000);
  };

  // Undo action
  const handleUndo = () => {
    if (historyIndex > 0) {
      const prevIdx = historyIndex - 1;
      setHistoryIndex(prevIdx);
      setConfig(JSON.parse(history[prevIdx]));
      triggerNotification('Undo applied');
    }
  };

  // Redo action
  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const nextIdx = historyIndex + 1;
      setHistoryIndex(nextIdx);
      setConfig(JSON.parse(history[nextIdx]));
      triggerNotification('Redo applied');
    }
  };

  // Create explicit version history snapshot
  const takeSnapshot = (description: string) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString() + ' - ' + now.toLocaleDateString();
    const newSnapshot = {
      id: `snap-${Date.now()}`,
      time: timeStr,
      desc: description,
      data: JSON.stringify(config)
    };

    const updated = [newSnapshot, ...historySnapshots];
    setHistorySnapshots(updated);
    localStorage.setItem('lumox_builder_snapshots', JSON.stringify(updated));
    triggerNotification('Version history checkpoint saved!');
  };

  // Restore snapshot
  const restoreSnapshot = (snapData: string) => {
    const parsed = JSON.parse(snapData);
    setConfig(parsed);
    pushToHistory(parsed);
    triggerNotification('Snapshot restored successfully!');
  };

  // Load config from Supabase on mount
  useEffect(() => {
    if (isSupabaseConfigured) {
      fetchSettingFromSupabase('lumox_builder_config')
        .then(fetched => {
          if (fetched) {
            setConfig(fetched);
            localStorage.setItem('lumox_builder_config', JSON.stringify(fetched));
            window.dispatchEvent(new Event('storage'));
          }
        })
        .catch(err => {
          console.error('Failed to fetch website builder config from Supabase:', err);
        });
    }
  }, []);

  // Publish / Save globally to LocalStorage & Supabase
  const handlePublish = () => {
    localStorage.setItem('lumox_builder_config', JSON.stringify(config));
    // Trigger standard custom storage event to update live client previews if open in secondary tab
    window.dispatchEvent(new Event('storage'));
    
    if (isSupabaseConfigured) {
      saveSettingToSupabase('lumox_builder_config', config)
        .then(() => {
          triggerNotification('Website configurations published LIVE to Cloud and updated successfully!');
        })
        .catch(err => {
          console.error('Failed to save website builder config to Supabase:', err);
          triggerNotification('Website configurations saved locally. Cloud sync failed.');
        });
    } else {
      triggerNotification('Website configurations published LIVE!');
    }
    takeSnapshot('Published Live Website Version');
  };

  // Reset to default settings
  const handleReset = () => {
    if (confirm('Restore Website Builder settings to the factory luxury black & gold defaults? All unpublished changes will be lost.')) {
      setConfig(DEFAULT_BUILDER_CONFIG);
      pushToHistory(DEFAULT_BUILDER_CONFIG);
      triggerNotification('Restored to default template values.');
    }
  };

  // MODULE 1: PAGE MANAGER HANDLERS
  const handleCreatePage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPageName.trim()) return;

    const slug = newPageSlug.trim() || newPageName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const pageId = slug;

    // Check duplicate
    if (config.pages.some(p => p.id === pageId)) {
      alert('A page with this identifier or slug already exists.');
      return;
    }

    const newPage: BuilderPage = {
      id: pageId,
      name: newPageName,
      slug: slug,
      status: 'draft',
      seo: {
        metaTitle: `${newPageName} — Aryan Sharma`,
        metaDescription: `Artistic ${newPageName} page.`,
        keywords: 'photography, custom, portfolio',
        openGraphImage: '',
        twitterCard: 'summary',
        canonicalUrl: `https://lumoxaryan.com/${slug}`,
        robots: 'index,follow'
      },
      sections: [
        {
          id: `sec-${pageId}-header-block`,
          type: 'text',
          name: 'Hero Title Block',
          enabled: true,
          settings: {
            textTitle: newPageName,
            textContent: 'Create luxurious customized narratives visually using modular grids and column sections. Customize details inside the sidebar.',
            textColumns: 1,
            textAlignment: 'center'
          }
        },
        {
          id: `sec-${pageId}-gallery`,
          type: 'gallery',
          name: 'Exhibition Section',
          enabled: true,
          settings: {
            galleryId: 'street',
            galleryLayout: 'grid',
            columns: 3,
            gallerySpacing: 'medium',
            hoverStyle: 'zoom-caption'
          }
        }
      ]
    };

    const updatedPages = [...config.pages, newPage];
    updateConfig({ ...config, pages: updatedPages });
    setSelectedPageId(pageId);
    setNewPageName('');
    setNewPageSlug('');
    triggerNotification(`Created page: ${newPageName}`);
  };

  const handleDuplicatePage = (page: BuilderPage) => {
    const copyId = `${page.id}-copy-${Date.now()}`;
    const copyPage: BuilderPage = {
      ...page,
      id: copyId,
      name: `${page.name} Copy`,
      slug: `${page.slug}-copy`,
      isLocked: false,
      sections: page.sections.map(s => ({
        ...s,
        id: `${s.id}-copy`
      }))
    };

    updateConfig({ ...config, pages: [...config.pages, copyPage] });
    setSelectedPageId(copyId);
    triggerNotification(`Duplicated page: ${page.name}`);
  };

  const handleDeletePage = (pageId: string) => {
    const page = config.pages.find(p => p.id === pageId);
    if (!page || page.isLocked) {
      alert('Core website pages cannot be deleted.');
      return;
    }

    if (confirm(`Are you absolutely sure you want to delete the "${page.name}" page?`)) {
      const filtered = config.pages.filter(p => p.id !== pageId);
      updateConfig({ ...config, pages: filtered });
      setSelectedPageId('home');
      triggerNotification('Page deleted.');
    }
  };

  const handleTogglePagePublish = (pageId: string) => {
    const updated = config.pages.map(p => {
      if (p.id === pageId) {
        return { ...p, status: p.status === 'published' ? ('draft' as const) : ('published' as const) };
      }
      return p;
    });
    updateConfig({ ...config, pages: updated });
    triggerNotification('Page status updated.');
  };

  // MODULE 2: SECTION MANAGER HANDLERS
  const handleAddSection = (type: SectionType) => {
    const page = config.pages.find(p => p.id === selectedPageId);
    if (!page) return;

    // Default settings based on type
    let defaultSettings: SectionSettings = {};
    switch (type) {
      case 'hero':
        defaultSettings = {
          headline: 'LUMOX CINEMATIC TITLE',
          subtitle: 'Visual Narrative Focus',
          description: 'Introduce editorial campaigns, exhibitions, or project narratives with rich fullscreen overlays.',
          button1Text: 'View Grid',
          backgroundImage: resolveAsset('/src/assets/images/Hero-cover.jpg'),
          overlayColor: '#000000',
          overlayOpacity: 60,
          alignment: 'center',
          height: 'medium'
        };
        break;
      case 'text':
        defaultSettings = {
          textTitle: 'Exhibition Focus Title',
          textContent: 'Write custom notes, backstory details, travel timelines, or lens settings. Separate paragraphs with double enters.',
          textColumns: 2,
          textAlignment: 'left'
        };
        break;
      case 'quote':
        defaultSettings = {
          quoteText: 'The photograph is the raw unmanipulated trace of existence.',
          quoteAuthor: 'Aryan Sharma'
        };
        break;
      case 'gallery':
        defaultSettings = {
          galleryId: 'street',
          galleryLayout: 'masonry',
          columns: 3,
          gallerySpacing: 'medium',
          hoverStyle: 'zoom-caption'
        };
        break;
      case 'contactForm':
        defaultSettings = {
          title: 'Direct Message Inquiry',
          subtitle: 'We coordinates commissions within 24 hours.',
          submitButtonText: 'Deliver Brief',
          successMessage: 'Message logged successfully.'
        };
        break;
      case 'services':
        defaultSettings = {
          servicesTitle: 'Specialized Licensing & Production packages'
        };
        break;
      case 'timeline':
        defaultSettings = {
          timelineTitle: 'Story Milestones',
          timelineItems: [
            { year: '2020', title: 'Odyssey Begins', desc: 'Sourced 1968 analog double-focal lens.' },
            { year: '2026', title: 'Studio Varanasi', desc: 'Centralized curation labs on Varanasi waterfront.' }
          ]
        };
        break;
      case 'map':
        defaultSettings = {
          mapLocation: 'Varanasi, India',
          mapZoom: 12
        };
        break;
      case 'newsletter':
        defaultSettings = {
          title: 'Join the Chronicles',
          subtitle: 'Receive notifications on secret shoot maps.'
        };
        break;
      case 'customHtml':
        defaultSettings = {
          htmlCode: '<div class="text-center py-6 border border-amber-500/10 bg-amber-500/5 text-amber-500 font-mono text-[10px] uppercase">Custom Widget Frame</div>'
        };
        break;
    }

    const newSection: BuilderSection = {
      id: `sec-${type}-${Date.now()}`,
      type,
      name: `New ${type.charAt(0).toUpperCase() + type.slice(1)} Section`,
      enabled: true,
      settings: defaultSettings
    };

    const updatedPages = config.pages.map(p => {
      if (p.id === selectedPageId) {
        return { ...p, sections: [...p.sections, newSection] };
      }
      return p;
    });

    updateConfig({ ...config, pages: updatedPages });
    setEditingSectionId(newSection.id);
    triggerNotification(`Added ${type} section`);
  };

  const handleReorderSection = (index: number, direction: 'up' | 'down') => {
    const page = config.pages.find(p => p.id === selectedPageId);
    if (!page) return;

    const updatedSections = [...page.sections];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;

    if (targetIdx < 0 || targetIdx >= updatedSections.length) return;

    const temp = updatedSections[index];
    updatedSections[index] = updatedSections[targetIdx];
    updatedSections[targetIdx] = temp;

    const updatedPages = config.pages.map(p => {
      if (p.id === selectedPageId) {
        return { ...p, sections: updatedSections };
      }
      return p;
    });

    updateConfig({ ...config, pages: updatedPages });
    triggerNotification('Section sequence reordered');
  };

  const handleDeleteSection = (sectionId: string) => {
    const page = config.pages.find(p => p.id === selectedPageId);
    if (!page) return;

    const filtered = page.sections.filter(s => s.id !== sectionId);

    const updatedPages = config.pages.map(p => {
      if (p.id === selectedPageId) {
        return { ...p, sections: filtered };
      }
      return p;
    });

    updateConfig({ ...config, pages: updatedPages });
    if (editingSectionId === sectionId) setEditingSectionId(null);
    triggerNotification('Section removed.');
  };

  const handleDuplicateSection = (sec: BuilderSection) => {
    const page = config.pages.find(p => p.id === selectedPageId);
    if (!page) return;

    const duplicate: BuilderSection = {
      ...sec,
      id: `sec-${sec.type}-${Date.now()}`,
      name: `${sec.name} Copy`
    };

    const idx = page.sections.findIndex(s => s.id === sec.id);
    const updatedSections = [...page.sections];
    updatedSections.splice(idx + 1, 0, duplicate);

    const updatedPages = config.pages.map(p => {
      if (p.id === selectedPageId) {
        return { ...p, sections: updatedSections };
      }
      return p;
    });

    updateConfig({ ...config, pages: updatedPages });
    triggerNotification('Section duplicated');
  };

  const handleToggleSectionEnabled = (sectionId: string) => {
    const page = config.pages.find(p => p.id === selectedPageId);
    if (!page) return;

    const updatedSections = page.sections.map(s => {
      if (s.id === sectionId) {
        return { ...s, enabled: !s.enabled };
      }
      return s;
    });

    const updatedPages = config.pages.map(p => {
      if (p.id === selectedPageId) {
        return { ...p, sections: updatedSections };
      }
      return p;
    });

    updateConfig({ ...config, pages: updatedPages });
    triggerNotification('Section status updated');
  };

  // Helper to modify settings of an active editing section
  const handleUpdateSectionSettings = (secId: string, settings: Partial<SectionSettings>) => {
    const page = config.pages.find(p => p.id === selectedPageId);
    if (!page) return;

    const updatedSections = page.sections.map(s => {
      if (s.id === secId) {
        return { ...s, settings: { ...s.settings, ...settings } };
      }
      return s;
    });

    const updatedPages = config.pages.map(p => {
      if (p.id === selectedPageId) {
        return { ...p, sections: updatedSections };
      }
      return p;
    });

    // We do not push to history stack on every keypress to prevent rapid bloated changes; we do a silent update of config
    setConfig({ ...config, pages: updatedPages });
  };

  const handleSaveSectionSettingsFinished = () => {
    // Commit the current state to history on modal save click
    pushToHistory(config);
    setEditingSectionId(null);
    triggerNotification('Section settings committed');
  };

  return (
    <div className="relative min-h-[85vh] flex flex-col xl:flex-row gap-6 text-neutral-100 select-none">
      
      {/* Save Toast Notification */}
      <AnimatePresence>
        {saveStatus && (
          <motion.div 
            initial={{ opacity: 0, y: -20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -20, x: '-50%' }}
            className="fixed top-6 left-1/2 z-50 flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-neutral-900 border border-amber-500/40 shadow-2xl text-xs font-mono uppercase tracking-widest text-amber-500 font-semibold"
          >
            <CheckCircle2 className="w-4 h-4 text-amber-500" />
            <span>{saveStatus}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ========================================================
          LEFT EDITOR CONTROL SIDEBAR
          ======================================================== */}
      <div className="w-full xl:w-[420px] bg-neutral-900/40 border border-neutral-900 rounded-2xl flex flex-col shrink-0 overflow-hidden backdrop-blur-md">
        
        {/* SIDEBAR TABS HEADER */}
        <div className="grid grid-cols-4 border-b border-neutral-900 bg-neutral-950/40 text-[9px] font-mono uppercase tracking-wider text-center">
          {[
            { id: 'pages', label: 'Pages', icon: Layers },
            { id: 'sections', label: 'Sections', icon: Sliders },
            { id: 'styles', label: 'Styling', icon: Palette },
            { id: 'globals', label: 'Global', icon: Settings },
          ].map(tab => {
            const TabIcon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSidebarTab(tab.id)}
                className={`py-3.5 flex flex-col items-center justify-center gap-1.5 transition-colors border-r border-neutral-900 last:border-r-0 ${activeSidebarTab === tab.id ? 'bg-amber-500/10 text-amber-500 font-bold border-b border-amber-500/40' : 'text-neutral-400 hover:text-white'}`}
              >
                <TabIcon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB WORK AREA */}
        <div className="p-5 flex-1 max-h-[70vh] overflow-y-auto custom-scrollbar space-y-6">

          {/* TAB 1: PAGES MANAGER */}
          {activeSidebarTab === 'pages' && (
            <div className="space-y-6">
              
              {/* PAGE LISTING */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest block font-bold">Active Pages Index</span>
                
                <div className="space-y-1.5">
                  {config.pages.map(page => (
                    <div 
                      key={page.id} 
                      onClick={() => setSelectedPageId(page.id)}
                      className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${selectedPageId === page.id ? 'bg-amber-500/10 border-amber-500/30 text-white font-medium' : 'bg-neutral-950/20 border-neutral-900 text-neutral-400 hover:text-white hover:border-neutral-800'}`}
                    >
                      <div className="flex items-center gap-2 overflow-hidden">
                        <span className="text-[10px] font-mono text-neutral-600">
                          {page.status === 'published' ? '●' : '○'}
                        </span>
                        <div className="truncate">
                          <span className="text-xs font-mono uppercase tracking-wide block">{page.name}</span>
                          <span className="text-[9px] font-mono text-neutral-500">/{page.slug}</span>
                        </div>
                      </div>

                      {/* Controls */}
                      <div className="flex items-center gap-1 opacity-85 hover:opacity-100" onClick={e => e.stopPropagation()}>
                        <button 
                          onClick={() => handleTogglePagePublish(page.id)}
                          title={page.status === 'published' ? 'Draft page' : 'Publish page'}
                          className="p-1 rounded bg-neutral-950/50 border border-neutral-900 hover:text-amber-500 text-neutral-500"
                        >
                          {page.status === 'published' ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        </button>
                        <button 
                          onClick={() => handleDuplicatePage(page)}
                          title="Duplicate"
                          className="p-1 rounded bg-neutral-950/50 border border-neutral-900 hover:text-white text-neutral-500"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        {!page.isLocked && (
                          <button 
                            onClick={() => handleDeletePage(page.id)}
                            title="Delete"
                            className="p-1 rounded bg-neutral-950/50 border border-neutral-900 hover:text-red-400 text-neutral-500 animate-pulse"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* CREATE PAGE FORM */}
              <form onSubmit={handleCreatePage} className="p-4 rounded-xl border border-dashed border-neutral-800 bg-neutral-950/10 space-y-3">
                <span className="text-[9px] font-mono text-amber-500 uppercase tracking-widest font-bold block flex items-center gap-1">
                  <Plus className="w-3.5 h-3.5" /> Create Custom Page
                </span>
                
                <div className="space-y-1.5">
                  <label className="text-[9px] font-mono text-neutral-400 uppercase">Page Title</label>
                  <input 
                    type="text"
                    required
                    value={newPageName}
                    onChange={e => setNewPageName(e.target.value)}
                    placeholder="e.g. Journal, Exhibitions"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded p-2 text-xs focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-mono text-neutral-400 uppercase">Custom URL Slug (Optional)</label>
                  <input 
                    type="text"
                    value={newPageSlug}
                    onChange={e => setNewPageSlug(e.target.value)}
                    placeholder="e.g. secret-stories"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded p-2 text-xs focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full py-2 bg-amber-500 text-neutral-950 font-mono text-[9px] uppercase tracking-widest font-bold hover:bg-amber-400 rounded transition-colors"
                >
                  Confirm Page Ingestion
                </button>
              </form>

              {/* DYNAMIC SEO SETTINGS PER PAGE */}
              <div className="p-4 rounded-xl border border-neutral-900 bg-neutral-950/20 space-y-3">
                <span className="text-[9px] font-mono text-neutral-500 uppercase tracking-widest font-bold block">
                  SEO Configuration (Active Page: {config.pages.find(p => p.id === selectedPageId)?.name})
                </span>
                
                {config.pages.map(page => {
                  if (page.id !== selectedPageId) return null;
                  return (
                    <div key={page.id} className="space-y-2.5">
                      <div className="space-y-1">
                        <label className="text-[8px] font-mono text-neutral-400 uppercase block">Meta Title Tag</label>
                        <input 
                          type="text"
                          value={page.seo.metaTitle}
                          onChange={e => {
                            const updated = config.pages.map(p => p.id === page.id ? { ...p, seo: { ...p.seo, metaTitle: e.target.value } } : p);
                            setConfig({ ...config, pages: updated });
                          }}
                          className="w-full bg-neutral-950 border border-neutral-800 rounded p-2 text-xs focus:border-amber-500 focus:outline-none text-neutral-300"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[8px] font-mono text-neutral-400 uppercase block">Meta Description</label>
                        <textarea 
                          rows={2}
                          value={page.seo.metaDescription}
                          onChange={e => {
                            const updated = config.pages.map(p => p.id === page.id ? { ...p, seo: { ...p.seo, metaDescription: e.target.value } } : p);
                            setConfig({ ...config, pages: updated });
                          }}
                          className="w-full bg-neutral-950 border border-neutral-800 rounded p-2 text-xs focus:border-amber-500 focus:outline-none text-neutral-300"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[8px] font-mono text-neutral-400 uppercase block">Keywords</label>
                        <input 
                          type="text"
                          value={page.seo.keywords}
                          onChange={e => {
                            const updated = config.pages.map(p => p.id === page.id ? { ...p, seo: { ...p.seo, keywords: e.target.value } } : p);
                            setConfig({ ...config, pages: updated });
                          }}
                          className="w-full bg-neutral-950 border border-neutral-800 rounded p-2 text-xs focus:border-amber-500 focus:outline-none text-neutral-300"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          )}

          {/* TAB 2: SECTIONS BUILDER */}
          {activeSidebarTab === 'sections' && (
            <div className="space-y-6">
              
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest block font-bold">
                  Active Sections ({config.pages.find(p => p.id === selectedPageId)?.sections.length})
                </span>
                <span className="text-[9px] font-mono text-amber-500 uppercase tracking-widest bg-amber-500/5 border border-amber-500/15 px-2 py-0.5 rounded">
                  Drag & Reorder
                </span>
              </div>

              {/* CURRENT SECTIONS LIST */}
              <div className="space-y-2">
                {config.pages.find(p => p.id === selectedPageId)?.sections.map((sec, idx, arr) => (
                  <div 
                    key={sec.id}
                    className={`p-3 rounded-xl border bg-neutral-950 border-neutral-900 hover:border-neutral-800 transition-all ${editingSectionId === sec.id ? 'ring-1 ring-amber-500/50 border-transparent' : ''}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 overflow-hidden">
                        <span className="text-[8px] font-mono text-neutral-600">0{idx + 1}</span>
                        <div className="truncate">
                          <span className="text-xs text-white uppercase font-mono tracking-wide font-semibold block">{sec.name}</span>
                          <span className="text-[8px] font-mono text-amber-500 uppercase">{sec.type}</span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1">
                        <button 
                          onClick={() => handleReorderSection(idx, 'up')}
                          disabled={idx === 0}
                          className="p-1 rounded bg-neutral-900 border border-neutral-800 hover:text-amber-500 text-neutral-500 disabled:opacity-30"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button 
                          onClick={() => handleReorderSection(idx, 'down')}
                          disabled={idx === arr.length - 1}
                          className="p-1 rounded bg-neutral-900 border border-neutral-800 hover:text-amber-500 text-neutral-500 disabled:opacity-30"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <button 
                          onClick={() => handleToggleSectionEnabled(sec.id)}
                          className={`p-1 rounded border ${sec.enabled ? 'bg-neutral-900 border-neutral-800 text-green-500' : 'bg-red-500/5 border-red-500/10 text-red-400'}`}
                        >
                          {sec.enabled ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3.5 h-3.5" />}
                        </button>
                        <button 
                          onClick={() => setEditingSectionId(editingSectionId === sec.id ? null : sec.id)}
                          className="px-2 py-1 rounded bg-neutral-900 border border-neutral-800 text-[9px] font-mono uppercase text-neutral-300 hover:text-amber-500"
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => handleDeleteSection(sec.id)}
                          className="p-1 rounded bg-neutral-900 border border-neutral-800 hover:text-red-400 text-neutral-600"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* ADD NEW MODULAR BLOCK PANEL */}
              <div className="p-4 rounded-xl border border-dashed border-neutral-800 bg-neutral-950/10 space-y-2.5">
                <span className="text-[9px] font-mono text-amber-500 uppercase tracking-widest font-bold block">
                  Add New Modular Content Block
                </span>
                
                <div className="grid grid-cols-2 gap-1.5 text-[9px] font-mono uppercase">
                  {[
                    { type: 'hero', label: 'Cinematic Hero' },
                    { type: 'gallery', label: 'Photo Exhibition' },
                    { type: 'text', label: 'Editorial Text' },
                    { type: 'quote', label: 'Philosopher Quote' },
                    { type: 'timeline', label: 'Odyssey Timeline' },
                    { type: 'testimonials', label: 'Press Review' },
                    { type: 'services', label: 'Pricing package' },
                    { type: 'contactForm', label: 'Contact Form' },
                    { type: 'newsletter', label: 'Chronicle news' },
                    { type: 'map', label: 'Location Map' },
                    { type: 'customHtml', label: 'Custom HTML' },
                  ].map((btn) => (
                    <button
                      key={btn.type}
                      onClick={() => handleAddSection(btn.type as SectionType)}
                      className="p-2 border border-neutral-900 bg-neutral-950/60 rounded text-left hover:border-amber-500/40 hover:text-white transition-colors"
                    >
                      + {btn.label}
                    </button>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: COLORS & TYPOGRAPHY SYSTEM */}
          {activeSidebarTab === 'styles' && (
            <div className="space-y-6">
              
              {/* DYNAMIC COLOR PALETTES */}
              <div className="space-y-3.5 p-4 rounded-xl border border-neutral-900 bg-neutral-950/10">
                <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest block font-bold flex items-center gap-1">
                  <Palette className="w-4 h-4 text-amber-500" /> Color Token Palette
                </span>

                <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                  {[
                    { label: 'Primary Accent', key: 'primary', desc: 'Gold/Highlights' },
                    { label: 'Secondary text', key: 'secondary', desc: 'Muted captions' },
                    { label: 'Accent hover', key: 'accent', desc: 'Button gradients' },
                    { label: 'Canvas Background', key: 'background', desc: 'Deep body bg' },
                    { label: 'Body Text Color', key: 'text', desc: 'Readability color' },
                    { label: 'Button Color', key: 'buttons', desc: 'Action fills' },
                    { label: 'Cards Background', key: 'cards', desc: 'Overlay grids' },
                    { label: 'Borders / Divider', key: 'borders', desc: 'Structural lines' }
                  ].map((pal) => (
                    <div key={pal.key} className="space-y-1">
                      <label className="text-[8px] text-neutral-400 uppercase block">{pal.label}</label>
                      <div className="flex gap-1.5 items-center">
                        <input 
                          type="color"
                          value={config.colors[pal.key as keyof typeof config.colors]}
                          onChange={e => {
                            const updatedColors = { ...config.colors, [pal.key]: e.target.value };
                            setConfig({ ...config, colors: updatedColors });
                          }}
                          className="w-6 h-6 rounded cursor-pointer border border-neutral-800 bg-transparent"
                        />
                        <input 
                          type="text"
                          value={config.colors[pal.key as keyof typeof config.colors]}
                          onChange={e => {
                            const updatedColors = { ...config.colors, [pal.key]: e.target.value };
                            setConfig({ ...config, colors: updatedColors });
                          }}
                          className="flex-1 text-[10px] uppercase font-mono bg-neutral-950 border border-neutral-800 rounded px-1.5 py-0.5 text-neutral-300 focus:outline-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* DYNAMIC TYPOGRAPHY ENGINES */}
              <div className="space-y-3 p-4 rounded-xl border border-neutral-900 bg-neutral-950/10">
                <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest block font-bold flex items-center gap-1">
                  <Type className="w-4 h-4 text-amber-500" /> Typography System
                </span>

                <div className="space-y-2.5 text-xs font-mono">
                  <div className="space-y-1">
                    <label className="text-[8px] text-neutral-400 uppercase">Heading Font</label>
                    <select
                      value={config.typography.headingFont}
                      onChange={e => setConfig({ ...config, typography: { ...config.typography, headingFont: e.target.value as any } })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded p-1.5 text-[11px] text-neutral-300 focus:outline-none cursor-pointer"
                    >
                      {['Playfair Display', 'Inter', 'Space Grotesk', 'Outfit', 'JetBrains Mono'].map(font => (
                        <option key={font} value={font}>{font}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[8px] text-neutral-400 uppercase">Body Paragraph Font</label>
                    <select
                      value={config.typography.bodyFont}
                      onChange={e => setConfig({ ...config, typography: { ...config.typography, bodyFont: e.target.value as any } })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded p-1.5 text-[11px] text-neutral-300 focus:outline-none cursor-pointer"
                    >
                      {['Inter', 'Fira Sans', 'System-ui'].map(font => (
                        <option key={font} value={font}>{font}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[8px] text-neutral-400 uppercase">Letter Spacing</label>
                    <select
                      value={config.typography.letterSpacing}
                      onChange={e => setConfig({ ...config, typography: { ...config.typography, letterSpacing: e.target.value as any } })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded p-1.5 text-[11px] text-neutral-300 focus:outline-none cursor-pointer"
                    >
                      <option value="tracking-normal">Normal</option>
                      <option value="tracking-wide">Wide</option>
                      <option value="tracking-widest">Widest</option>
                      <option value="tracking-[0.2em]">0.2em (Luxury spacing)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[8px] text-neutral-400 uppercase">Line Height</label>
                    <select
                      value={config.typography.lineHeight}
                      onChange={e => setConfig({ ...config, typography: { ...config.typography, lineHeight: e.target.value as any } })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded p-1.5 text-[11px] text-neutral-300 focus:outline-none cursor-pointer"
                    >
                      <option value="leading-normal">Normal</option>
                      <option value="leading-relaxed">Relaxed</option>
                      <option value="leading-loose">Loose</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* DYNAMIC SPACING SYSTEM */}
              <div className="space-y-3 p-4 rounded-xl border border-neutral-900 bg-neutral-950/10">
                <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest block font-bold">
                  Grid & Border Radius Spacing
                </span>

                <div className="space-y-2.5 text-xs font-mono">
                  <div className="space-y-1">
                    <label className="text-[8px] text-neutral-400 uppercase">Border Radius (Global)</label>
                    <select
                      value={config.spacing.borderRadius}
                      onChange={e => setConfig({ ...config, spacing: { ...config.spacing, borderRadius: e.target.value as any } })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded p-1.5 text-[11px] text-neutral-300 focus:outline-none cursor-pointer"
                    >
                      <option value="rounded-none">None (Strict Minimalist)</option>
                      <option value="rounded-md">Medium (6px)</option>
                      <option value="rounded-xl">Large (12px)</option>
                      <option value="rounded-3xl">Extra Large (24px)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[8px] text-neutral-400 uppercase">Container Max-Width</label>
                    <select
                      value={config.spacing.containerWidth}
                      onChange={e => setConfig({ ...config, spacing: { ...config.spacing, containerWidth: e.target.value as any } })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded p-1.5 text-[11px] text-neutral-300 focus:outline-none cursor-pointer"
                    >
                      <option value="max-w-5xl">Contained (1024px)</option>
                      <option value="max-w-7xl">Wide (1280px)</option>
                      <option value="max-w-full">Fluid Full-Width</option>
                    </select>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 4: NAVIGATION, FOOTER, FORMS, SEO & VERSIONS */}
          {activeSidebarTab === 'globals' && (
            <div className="space-y-6">
              
              {/* NAVIGATION BUILDER */}
              <div className="p-4 rounded-xl border border-neutral-900 bg-neutral-950/10 space-y-3">
                <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest font-bold block flex items-center gap-1">
                  <Navigation className="w-4 h-4 text-amber-500" /> Header Nav Items
                </span>
                
                <div className="space-y-1.5">
                  {config.navigation.menuItems.map((item, mIdx) => (
                    <div key={item.id} className="flex gap-2 items-center">
                      <input 
                        type="text"
                        value={item.label}
                        onChange={e => {
                          const updated = [...config.navigation.menuItems];
                          updated[mIdx].label = e.target.value;
                          setConfig({ ...config, navigation: { ...config.navigation, menuItems: updated } });
                        }}
                        className="flex-1 bg-neutral-950 border border-neutral-850 rounded p-1.5 text-[11px] font-mono focus:outline-none text-white"
                      />
                      <input 
                        type="text"
                        value={item.link}
                        onChange={e => {
                          const updated = [...config.navigation.menuItems];
                          updated[mIdx].link = e.target.value;
                          setConfig({ ...config, navigation: { ...config.navigation, menuItems: updated } });
                        }}
                        className="w-24 bg-neutral-950 border border-neutral-850 rounded p-1.5 text-[10px] font-mono focus:outline-none text-neutral-400"
                      />
                      <button 
                        onClick={() => {
                          const filtered = config.navigation.menuItems.filter(i => i.id !== item.id);
                          setConfig({ ...config, navigation: { ...config.navigation, menuItems: filtered } });
                        }}
                        className="p-1 text-neutral-500 hover:text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={() => {
                      const newItem = { id: `nav-${Date.now()}`, label: 'Custom', link: '/#custom' };
                      setConfig({ ...config, navigation: { ...config.navigation, menuItems: [...config.navigation.menuItems, newItem] } });
                    }}
                    className="w-full py-1.5 text-[9px] font-mono bg-neutral-900 border border-neutral-850 rounded hover:text-white"
                  >
                    + Add Menu Node
                  </button>
                </div>
              </div>

              {/* FOOTER BUILDER */}
              <div className="p-4 rounded-xl border border-neutral-900 bg-neutral-950/10 space-y-3">
                <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest font-bold block">
                  Footer Settings
                </span>
                
                <div className="space-y-2 text-xs font-mono">
                  <div className="space-y-1">
                    <label className="text-[8px] text-neutral-400 uppercase">Footer Logo Title</label>
                    <input 
                      type="text"
                      value={config.footer.logo}
                      onChange={e => setConfig({ ...config, footer: { ...config.footer, logo: e.target.value } })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded p-2 focus:outline-none text-neutral-300"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[8px] text-neutral-400 uppercase">Operational Location</label>
                    <input 
                      type="text"
                      value={config.footer.location}
                      onChange={e => setConfig({ ...config, footer: { ...config.footer, location: e.target.value } })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded p-2 focus:outline-none text-neutral-300"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[8px] text-neutral-400 uppercase">Copyright Footer Note</label>
                    <input 
                      type="text"
                      value={config.footer.copyright}
                      onChange={e => setConfig({ ...config, footer: { ...config.footer, copyright: e.target.value } })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded p-2 focus:outline-none text-neutral-300"
                    />
                  </div>
                </div>
              </div>

              {/* ADVANCED CUSTOM CODE MANAGER */}
              <div className="p-4 rounded-xl border border-neutral-900 bg-neutral-950/10 space-y-3">
                <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest font-bold block flex items-center gap-1">
                  <Code className="w-4 h-4 text-amber-500" /> Custom Code Ingestion
                </span>

                <div className="space-y-2.5 text-xs font-mono">
                  <div className="space-y-1">
                    <label className="text-[8px] text-neutral-400 uppercase">Header Script Ingress (HTML/GTM)</label>
                    <textarea 
                      rows={2}
                      value={config.customCode.headerCode}
                      onChange={e => setConfig({ ...config, customCode: { ...config.customCode, headerCode: e.target.value } })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded p-2 text-[10px] focus:outline-none text-neutral-300 font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[8px] text-neutral-400 uppercase">Google Analytics Tracking ID</label>
                    <input 
                      type="text"
                      value={config.customCode.analyticsId}
                      onChange={e => setConfig({ ...config, customCode: { ...config.customCode, analyticsId: e.target.value } })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded p-2 focus:outline-none text-neutral-300 text-[10px]"
                    />
                  </div>
                </div>
              </div>

              {/* VERSION HISTORY ACCORDION */}
              <div className="p-4 rounded-xl border border-neutral-900 bg-neutral-950/10 space-y-3">
                <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest font-bold block flex items-center gap-1">
                  <RotateCcw className="w-4 h-4 text-amber-500" /> History Checkpoints
                </span>

                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input 
                      type="text"
                      id="snapshot-desc"
                      placeholder="Checkpoint label (e.g. Hero changed)"
                      className="flex-1 bg-neutral-950 border border-neutral-800 rounded px-2 py-1 text-xs focus:outline-none"
                    />
                    <button
                      onClick={() => {
                        const inputEl = document.getElementById('snapshot-desc') as HTMLInputElement;
                        const desc = inputEl?.value || 'Manual custom backup';
                        takeSnapshot(desc);
                        if (inputEl) inputEl.value = '';
                      }}
                      className="px-3 py-1 bg-neutral-900 border border-neutral-800 hover:text-white text-[10px] font-mono uppercase tracking-wider rounded"
                    >
                      Save
                    </button>
                  </div>

                  <div className="space-y-1.5 max-h-40 overflow-y-auto custom-scrollbar">
                    {historySnapshots.map(snap => (
                      <div key={snap.id} className="p-2.5 rounded bg-neutral-950 border border-neutral-900 flex justify-between items-center text-[10px] font-mono">
                        <div className="overflow-hidden">
                          <span className="text-white block font-bold truncate">{snap.desc}</span>
                          <span className="text-neutral-500 text-[8px] block">{snap.time}</span>
                        </div>
                        <button 
                          onClick={() => restoreSnapshot(snap.data)}
                          className="px-2 py-0.5 border border-neutral-800 hover:border-amber-500 rounded hover:text-amber-500 text-[9px]"
                        >
                          Restore
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

            </div>
          )}

        </div>

        {/* PERSISTENT ACTIONS FOOTER */}
        <div className="p-4 border-t border-neutral-900 bg-neutral-950/30 flex gap-2">
          <button 
            onClick={handleReset}
            className="flex-1 py-2 rounded-xl border border-neutral-850 hover:border-red-500/20 text-neutral-400 hover:text-red-400 font-mono text-[9px] uppercase tracking-widest transition-all"
          >
            Reset Builder
          </button>
          <button 
            onClick={handlePublish}
            className="flex-1 py-2.5 rounded-xl bg-amber-500 text-neutral-950 font-mono text-[10px] uppercase tracking-widest font-bold hover:bg-amber-400 transition-colors flex items-center justify-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Publish Site</span>
          </button>
        </div>

      </div>

      {/* ========================================================
          RIGHT LIVE PREVIEW CANVAS AREA
          ======================================================== */}
      <div className="flex-1 flex flex-col gap-4">
        
        {/* VIEWPORT CONTROLS */}
        <div className="p-4 bg-neutral-900/40 border border-neutral-900 rounded-2xl flex flex-wrap items-center justify-between gap-4 backdrop-blur-md">
          
          {/* A. RESPONSIVE BREAKPOINT CONTROLS */}
          <div className="flex items-center gap-1 border border-neutral-900 bg-neutral-950/60 p-1 rounded-xl">
            {[
              { id: 'desktop', icon: Monitor, label: 'Desktop' },
              { id: 'laptop', icon: Laptop, label: 'Laptop' },
              { id: 'tablet', icon: Tablet, label: 'Tablet' },
              { id: 'mobile-portrait', icon: Smartphone, label: 'Mobile' },
            ].map(bp => {
              const BpIcon = bp.icon;
              return (
                <button
                  key={bp.id}
                  onClick={() => setBreakpoint(bp.id as any)}
                  className={`p-2 rounded-lg text-xs font-mono transition-colors flex items-center gap-1.5 uppercase ${breakpoint === bp.id ? 'bg-amber-500 text-neutral-950 font-bold' : 'text-neutral-400 hover:text-white'}`}
                  title={bp.label}
                >
                  <BpIcon className="w-4 h-4" />
                  <span className="hidden sm:inline text-[9px]">{bp.label}</span>
                </button>
              );
            })}
          </div>

          {/* B. HISTORIC UNDO / REDO CONTROLS */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 border border-neutral-900 bg-neutral-950/30 p-1 rounded-xl">
              <button 
                onClick={handleUndo}
                disabled={historyIndex === 0}
                className="p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-900/40 disabled:opacity-20 transition-colors"
                title="Undo (Ctrl+Z)"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button 
                onClick={handleRedo}
                disabled={historyIndex === history.length - 1}
                className="p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-900/40 disabled:opacity-20 transition-colors"
                title="Redo"
              >
                <RotateCw className="w-4 h-4" />
              </button>
            </div>

            {/* PREVIEW PAGE SELECTOR */}
            <div className="flex items-center gap-1.5 border border-neutral-900 bg-neutral-950/60 px-3 py-1.5 rounded-xl">
              <span className="text-[9px] font-mono text-neutral-500 uppercase tracking-wider">Preview Page:</span>
              <select
                value={selectedPageId}
                onChange={e => setSelectedPageId(e.target.value)}
                className="bg-neutral-900 border border-neutral-800 rounded px-2 py-0.5 text-[11px] font-mono text-amber-500 focus:outline-none cursor-pointer uppercase tracking-wider font-bold"
              >
                {config.pages.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>

        </div>

        {/* B. ACTUAL VIEWPORT CANVAS (RESPONSIVE HEIGHT RENDERER) */}
        <div className="flex-1 min-h-[60vh] flex items-center justify-center relative">
          <LivePreview 
            config={config} 
            selectedPageId={selectedPageId} 
            breakpoint={breakpoint} 
            photos={photos}
          />
        </div>

      </div>

      {/* ========================================================
          POPUP EDIT DIALOG PORTAL (SECTION SETTINGS MODAL)
          ======================================================== */}
      <AnimatePresence>
        {editingSectionId && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 select-text">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-2xl bg-neutral-900 border border-neutral-850 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
            >
              
              {/* Modal Header */}
              <div className="p-5 border-b border-neutral-850 flex items-center justify-between bg-neutral-950/30">
                <div>
                  <h3 className="text-sm font-serif font-bold text-white uppercase tracking-wider">
                    Configure Block Settings
                  </h3>
                  <p className="text-[10px] font-mono text-amber-500 uppercase">
                    Section Type: {config.pages.find(p => p.id === selectedPageId)?.sections.find(s => s.id === editingSectionId)?.type}
                  </p>
                </div>
                <button 
                  onClick={handleSaveSectionSettingsFinished}
                  className="px-4 py-2 bg-amber-500 text-neutral-950 font-mono text-[10px] uppercase tracking-widest font-bold hover:bg-amber-400 rounded-lg"
                >
                  Commit Changes
                </button>
              </div>

              {/* Modal Content Scroll Area */}
              <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-4">
                {config.pages.find(p => p.id === selectedPageId)?.sections.map(sec => {
                  if (sec.id !== editingSectionId) return null;

                  return (
                    <div key={sec.id} className="space-y-4 text-xs font-mono">
                      
                      {/* Section Identification */}
                      <div className="space-y-1">
                        <label className="text-[9px] text-neutral-400 uppercase">Custom Block Label</label>
                        <input 
                          type="text"
                          value={sec.name}
                          onChange={e => {
                            const updatedPages = config.pages.map(p => {
                              if (p.id === selectedPageId) {
                                return { ...p, sections: p.sections.map(s => s.id === sec.id ? { ...s, name: e.target.value } : s) };
                              }
                              return p;
                            });
                            setConfig({ ...config, pages: updatedPages });
                          }}
                          className="w-full bg-neutral-950 border border-neutral-800 rounded p-2.5 focus:outline-none text-white text-xs font-sans"
                        />
                      </div>

                      <div className="h-px bg-neutral-850 my-4" />

                      {/* HERO BLOCK CONTROLS */}
                      {sec.type === 'hero' && (
                        <div className="space-y-3.5">
                          <div className="space-y-1">
                            <label className="text-[9px] text-neutral-400 uppercase">Main Title Headline</label>
                            <input 
                              type="text"
                              value={sec.settings.headline || ''}
                              onChange={e => handleUpdateSectionSettings(sec.id, { headline: e.target.value })}
                              className="w-full bg-neutral-950 border border-neutral-800 rounded p-2 text-white"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] text-neutral-400 uppercase">Sub-headline Cover Text</label>
                            <input 
                              type="text"
                              value={sec.settings.subtitle || ''}
                              onChange={e => handleUpdateSectionSettings(sec.id, { subtitle: e.target.value })}
                              className="w-full bg-neutral-950 border border-neutral-800 rounded p-2 text-white"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] text-neutral-400 uppercase">Intro Narrative Description</label>
                            <textarea 
                              rows={3}
                              value={sec.settings.description || ''}
                              onChange={e => handleUpdateSectionSettings(sec.id, { description: e.target.value })}
                              className="w-full bg-neutral-950 border border-neutral-800 rounded p-2 text-white font-sans"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <label className="text-[9px] text-neutral-400 uppercase">Button 1 Label</label>
                              <input 
                                type="text"
                                value={sec.settings.button1Text || ''}
                                onChange={e => handleUpdateSectionSettings(sec.id, { button1Text: e.target.value })}
                                className="w-full bg-neutral-950 border border-neutral-800 rounded p-2 text-white"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] text-neutral-400 uppercase">Button 2 Label</label>
                              <input 
                                type="text"
                                value={sec.settings.button2Text || ''}
                                onChange={e => handleUpdateSectionSettings(sec.id, { button2Text: e.target.value })}
                                className="w-full bg-neutral-950 border border-neutral-800 rounded p-2 text-white"
                              />
                            </div>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[9px] text-neutral-400 uppercase">Background Cover Image URL Path</label>
                            <input 
                              type="text"
                              value={sec.settings.backgroundImage || ''}
                              onChange={e => handleUpdateSectionSettings(sec.id, { backgroundImage: e.target.value })}
                              className="w-full bg-neutral-950 border border-neutral-800 rounded p-2 text-white"
                            />
                          </div>

                          <div className="grid grid-cols-3 gap-3">
                            <div className="space-y-1">
                              <label className="text-[9px] text-neutral-400 uppercase">Overlay Color</label>
                              <input 
                                type="color"
                                value={sec.settings.overlayColor || '#000000'}
                                onChange={e => handleUpdateSectionSettings(sec.id, { overlayColor: e.target.value })}
                                className="w-full h-8 bg-neutral-950 border border-neutral-800 rounded cursor-pointer"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] text-neutral-400 uppercase">Overlay Opacity (%)</label>
                              <input 
                                type="number"
                                min={0}
                                max={100}
                                value={sec.settings.overlayOpacity || 60}
                                onChange={e => handleUpdateSectionSettings(sec.id, { overlayOpacity: Number(e.target.value) })}
                                className="w-full bg-neutral-950 border border-neutral-800 rounded p-1.5 text-white"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] text-neutral-400 uppercase">Cover Height</label>
                              <select
                                value={sec.settings.height || 'medium'}
                                onChange={e => handleUpdateSectionSettings(sec.id, { height: e.target.value as any })}
                                className="w-full bg-neutral-950 border border-neutral-800 rounded p-1.5 text-neutral-300 focus:outline-none"
                              >
                                <option value="small">Small (40vh)</option>
                                <option value="medium">Medium (60vh)</option>
                                <option value="large">Large (80vh)</option>
                                <option value="fullscreen">Fullscreen (100vh)</option>
                              </select>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* TEXT BLOCK CONTROLS */}
                      {sec.type === 'text' && (
                        <div className="space-y-3.5">
                          <div className="space-y-1">
                            <label className="text-[9px] text-neutral-400 uppercase">Section Header Title</label>
                            <input 
                              type="text"
                              value={sec.settings.textTitle || ''}
                              onChange={e => handleUpdateSectionSettings(sec.id, { textTitle: e.target.value })}
                              className="w-full bg-neutral-950 border border-neutral-800 rounded p-2 text-white"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] text-neutral-400 uppercase">Narrative Text Content</label>
                            <textarea 
                              rows={6}
                              value={sec.settings.textContent || ''}
                              onChange={e => handleUpdateSectionSettings(sec.id, { textContent: e.target.value })}
                              className="w-full bg-neutral-950 border border-neutral-800 rounded p-2.5 text-white text-xs font-sans leading-relaxed"
                              placeholder="Write paragraphs. Separate with double enters to format cleanly in the grid columns."
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <label className="text-[9px] text-neutral-400 uppercase">Text Columns Count</label>
                              <select
                                value={sec.settings.textColumns || 1}
                                onChange={e => handleUpdateSectionSettings(sec.id, { textColumns: Number(e.target.value) as any })}
                                className="w-full bg-neutral-950 border border-neutral-800 rounded p-1.5 text-neutral-300"
                              >
                                <option value={1}>Single Editorial Column</option>
                                <option value={2}>Two Split Columns</option>
                                <option value={3}>Three Magazine Columns</option>
                              </select>
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] text-neutral-400 uppercase">Alignment</label>
                              <select
                                value={sec.settings.textAlignment || 'left'}
                                onChange={e => handleUpdateSectionSettings(sec.id, { textAlignment: e.target.value as any })}
                                className="w-full bg-neutral-950 border border-neutral-800 rounded p-1.5 text-neutral-300"
                              >
                                <option value="left">Left Aligned</option>
                                <option value="center">Centered Block</option>
                                <option value="justify">Justified text block</option>
                              </select>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* GALLERY BUILDER CONTROLS */}
                      {sec.type === 'gallery' && (
                        <div className="space-y-3.5">
                          <div className="space-y-1">
                            <label className="text-[9px] text-neutral-400 uppercase">Exhibition Header Title</label>
                            <input 
                              type="text"
                              value={sec.settings.textTitle || ''}
                              onChange={e => handleUpdateSectionSettings(sec.id, { textTitle: e.target.value })}
                              className="w-full bg-neutral-950 border border-neutral-800 rounded p-2 text-white"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <label className="text-[9px] text-neutral-400 uppercase">Active Curated Genre Source</label>
                              <select
                                value={sec.settings.galleryId || 'all'}
                                onChange={e => handleUpdateSectionSettings(sec.id, { galleryId: e.target.value })}
                                className="w-full bg-neutral-950 border border-neutral-800 rounded p-1.5 text-neutral-300"
                              >
                                <option value="all">Complete Curated Archive</option>
                                <option value="street">Street Photography</option>
                                <option value="documentary">Documentary Portfolio</option>
                                <option value="portrait">Portrait Sessions</option>
                                <option value="landscape">Landscape Exposures</option>
                              </select>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[9px] text-neutral-400 uppercase">Grid Layout Preset</label>
                              <select
                                value={sec.settings.galleryLayout || 'masonry'}
                                onChange={e => handleUpdateSectionSettings(sec.id, { galleryLayout: e.target.value as any })}
                                className="w-full bg-neutral-950 border border-neutral-800 rounded p-1.5 text-neutral-300"
                              >
                                <option value="grid">Structured Grid</option>
                                <option value="masonry">Aesthetic Masonry</option>
                                <option value="magazine">Editorial Magazine</option>
                                <option value="pinterest">Pinterest Columns</option>
                              </select>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <label className="text-[9px] text-neutral-400 uppercase">Target Columns Count</label>
                              <select
                                value={sec.settings.columns || 3}
                                onChange={e => handleUpdateSectionSettings(sec.id, { columns: Number(e.target.value) })}
                                className="w-full bg-neutral-950 border border-neutral-800 rounded p-1.5 text-neutral-300"
                              >
                                <option value={2}>Double Columns (Spacious)</option>
                                <option value={3}>Triple Columns (Curated)</option>
                                <option value={4}>Four Columns (Dense Archive)</option>
                              </select>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[9px] text-neutral-400 uppercase">Gutter Padding</label>
                              <select
                                value={sec.settings.gallerySpacing || 'medium'}
                                onChange={e => handleUpdateSectionSettings(sec.id, { gallerySpacing: e.target.value as any })}
                                className="w-full bg-neutral-950 border border-neutral-800 rounded p-1.5 text-neutral-300"
                              >
                                <option value="none">Seamless Grid (No Gutters)</option>
                                <option value="small">Small spacing (8px)</option>
                                <option value="medium">Medium gaps (16px)</option>
                                <option value="large">Spacious editorial gaps (24px)</option>
                              </select>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* QUOTE BLOCK CONTROLS */}
                      {sec.type === 'quote' && (
                        <div className="space-y-3.5">
                          <div className="space-y-1">
                            <label className="text-[9px] text-neutral-400 uppercase">Philosopher / Author Quote Text</label>
                            <textarea 
                              rows={3}
                              value={sec.settings.quoteText || ''}
                              onChange={e => handleUpdateSectionSettings(sec.id, { quoteText: e.target.value })}
                              className="w-full bg-neutral-950 border border-neutral-800 rounded p-2.5 text-white"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] text-neutral-400 uppercase">Author Name</label>
                            <input 
                              type="text"
                              value={sec.settings.quoteAuthor || ''}
                              onChange={e => handleUpdateSectionSettings(sec.id, { quoteAuthor: e.target.value })}
                              className="w-full bg-neutral-950 border border-neutral-800 rounded p-2 text-white"
                            />
                          </div>
                        </div>
                      )}

                      {/* TIMELINE CONTROLS */}
                      {sec.type === 'timeline' && (
                        <div className="space-y-3.5">
                          <div className="space-y-1">
                            <label className="text-[9px] text-neutral-400 uppercase">Timeline Section Header</label>
                            <input 
                              type="text"
                              value={sec.settings.timelineTitle || ''}
                              onChange={e => handleUpdateSectionSettings(sec.id, { timelineTitle: e.target.value })}
                              className="w-full bg-neutral-950 border border-neutral-800 rounded p-2 text-white"
                            />
                          </div>

                          <div className="p-3 bg-neutral-950 rounded-xl space-y-3 border border-neutral-850">
                            <span className="text-[9px] text-neutral-400 block font-bold">Timeline Milestone nodes</span>
                            {[0, 1, 2].map(nodeIdx => {
                              const items = sec.settings.timelineItems || [];
                              const nodeVal = items[nodeIdx] || { year: '2026', title: 'Phase', desc: 'Narrative description' };
                              return (
                                <div key={nodeIdx} className="grid grid-cols-4 gap-2 border-b border-neutral-900 pb-2.5 last:border-0 last:pb-0">
                                  <input 
                                    type="text"
                                    value={nodeVal.year}
                                    placeholder="Year"
                                    onChange={e => {
                                      const updated = [...items];
                                      updated[nodeIdx] = { ...nodeVal, year: e.target.value };
                                      handleUpdateSectionSettings(sec.id, { timelineItems: updated });
                                    }}
                                    className="bg-neutral-900 border border-neutral-800 rounded p-1 text-[11px] text-amber-500"
                                  />
                                  <input 
                                    type="text"
                                    value={nodeVal.title}
                                    placeholder="Title"
                                    onChange={e => {
                                      const updated = [...items];
                                      updated[nodeIdx] = { ...nodeVal, title: e.target.value };
                                      handleUpdateSectionSettings(sec.id, { timelineItems: updated });
                                    }}
                                    className="col-span-3 bg-neutral-900 border border-neutral-800 rounded p-1 text-[11px] text-white"
                                  />
                                  <input 
                                    type="text"
                                    value={nodeVal.desc}
                                    placeholder="Brief event description"
                                    onChange={e => {
                                      const updated = [...items];
                                      updated[nodeIdx] = { ...nodeVal, desc: e.target.value };
                                      handleUpdateSectionSettings(sec.id, { timelineItems: updated });
                                    }}
                                    className="col-span-4 bg-neutral-900 border border-neutral-800 rounded p-1 text-[10px] text-neutral-400"
                                  />
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* CUSTOM HTML CONTROLS */}
                      {sec.type === 'customHtml' && (
                        <div className="space-y-1">
                          <label className="text-[9px] text-neutral-400 uppercase">Input Raw HTML/CSS Markup Code</label>
                          <textarea 
                            rows={8}
                            value={sec.settings.htmlCode || ''}
                            onChange={e => handleUpdateSectionSettings(sec.id, { htmlCode: e.target.value })}
                            className="w-full bg-neutral-950 border border-neutral-800 rounded p-2.5 text-xs text-amber-500 font-mono"
                          />
                        </div>
                      )}

                    </div>
                  );
                })}
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
