/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, Image as ImageIcon, Settings, LogOut, Sparkles, FolderHeart, 
  BookOpen, User as UserIcon, Briefcase, Award, Users, MessageSquareCode, 
  Mail, Share2, Globe, Database, BarChart3, Save, Trash2, Plus, 
  Camera, Sliders, CheckCircle2, AlertTriangle, RefreshCw, Upload, Eye,
  Layers, FileImage, CheckCircle, AlertCircle, Loader2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PHOTOGRAPHS, resolveAsset } from '../data';
import { Photograph } from '../types';
import MediaLibrary from './MediaLibrary/MediaLibrary';
import WebsiteBuilder from './WebsiteBuilder/WebsiteBuilder';
import { compressImage } from './MediaLibrary/UploadZone';
import { 
  isSupabaseConfigured, 
  saveSettingToSupabase, 
  uploadToSupabaseStorage, 
  savePhotoMetadataToSupabase,
  deletePhotoFromSupabase,
  fetchSettingFromSupabase,
  fetchPhotosFromSupabase
} from '../lib/supabaseClient';

type SidebarTab = 
  | 'dashboard' | 'builder' | 'hero' | 'portfolio' | 'categories' 
  | 'story-projects' | 'about' | 'services' | 'awards' 
  | 'clients' | 'testimonials' | 'contact' | 'social-links' 
  | 'seo' | 'settings' | 'backup' | 'analytics';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<SidebarTab>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  const [portraitUploading, setPortraitUploading] = useState(false);
  const [portraitProgress, setPortraitProgress] = useState(0);

  const handlePortraitUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0]) return;
    const file = e.target.files[0];
    
    setPortraitUploading(true);
    setPortraitProgress(5);
    
    try {
      const { url } = await uploadToSupabaseStorage(file, (percent) => {
        setPortraitProgress(percent);
      });
      
      const updated = {
        ...aboutMeSettings,
        portraitUrl: url,
        portraitFocusPoint: aboutMeSettings.portraitFocusPoint || 'center'
      };
      setAboutMeSettings(updated);
      handleSaveAll('lumox_about_settings', updated);
      triggerSaveNotification('Portrait uploaded successfully!');
    } catch (err: any) {
      console.error('Portrait upload failed:', err);
      triggerSaveNotification(err.message || 'Failed to upload portrait.');
    } finally {
      setPortraitUploading(false);
    }
  };

  const handlePortraitRemove = () => {
    const updated = {
      ...aboutMeSettings,
      portraitUrl: ''
    };
    setAboutMeSettings(updated);
    handleSaveAll('lumox_about_settings', updated);
    triggerSaveNotification('Portrait removed.');
  };

  // Load and manage state from localstorage or static data
  const [photosList, setPhotosList] = useState<Photograph[]>(() => {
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

  // Keep photosList in sync with updates from MediaLibrary or other tabs/editors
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
          if (JSON.stringify(mapped) !== JSON.stringify(photosList)) {
            setPhotosList(mapped);
          }
        } catch (e) {
          // fallback
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [photosList]);

  // Load and sync photographs and all configuration settings from Supabase on mount
  useEffect(() => {
    if (isSupabaseConfigured) {
      // Fetch photos
      fetchPhotosFromSupabase()
        .then(photos => {
          if (photos && photos.length > 0) {
            setPhotosList(photos);
            localStorage.setItem('lumox_photographs', JSON.stringify(photos));
            window.dispatchEvent(new Event('storage'));
          }
        })
        .catch(err => console.error('Failed to load photos from Supabase on dashboard mount:', err));

      // Fetch other settings
      fetchSettingFromSupabase('lumox_hero_settings')
        .then(val => { if (val) { setHeroSettings(val); localStorage.setItem('lumox_hero_settings', JSON.stringify(val)); } })
        .catch(err => console.error('Failed to load hero settings from Supabase:', err));

      fetchSettingFromSupabase('lumox_about_settings')
        .then(val => { if (val) { setAboutMeSettings(val); localStorage.setItem('lumox_about_settings', JSON.stringify(val)); } })
        .catch(err => console.error('Failed to load about settings from Supabase:', err));

      fetchSettingFromSupabase('lumox_contact_settings')
        .then(val => { if (val) { setContactSettings(val); localStorage.setItem('lumox_contact_settings', JSON.stringify(val)); } })
        .catch(err => console.error('Failed to load contact settings from Supabase:', err));

      fetchSettingFromSupabase('lumox_social_settings')
        .then(val => { if (val) { setSocialLinks(val); localStorage.setItem('lumox_social_settings', JSON.stringify(val)); } })
        .catch(err => console.error('Failed to load social settings from Supabase:', err));

      fetchSettingFromSupabase('lumox_seo_settings')
        .then(val => { if (val) { setSeoSettings(val); localStorage.setItem('lumox_seo_settings', JSON.stringify(val)); } })
        .catch(err => console.error('Failed to load seo settings from Supabase:', err));

      fetchSettingFromSupabase('lumox_system_settings')
        .then(val => { if (val) { setSystemSettings(val); localStorage.setItem('lumox_system_settings', JSON.stringify(val)); } })
        .catch(err => console.error('Failed to load system settings from Supabase:', err));
    }
  }, []);

  const [heroSettings, setHeroSettings] = useState(() => {
    const local = localStorage.getItem('lumox_hero_settings');
    if (local) {
      try {
        const parsed = JSON.parse(local);
        return {
          ...parsed,
          coverUrl: resolveAsset(parsed.coverUrl),
          coverMetadata: parsed.coverMetadata || {
            name: parsed.coverUrl?.split('/').pop() || 'Hero-cover.jpg',
            sizeStr: '342 KB',
            resolution: '3840×2160',
            status: 'ready'
          }
        };
      } catch (e) {
        // fallback
      }
    }
    return {
      title: 'LUMOXARYAN',
      subtitle: 'Aryan Sharma Photography',
      tagline: 'Witnessing and preserving authentic human narratives across rural territories.',
      locationText: 'Varanasi, Uttar Pradesh, India',
      coverUrl: resolveAsset('/src/assets/images/Hero-cover.jpg'),
      coverMetadata: {
        name: 'Hero-cover.jpg',
        sizeStr: '342 KB',
        resolution: '3840×2160',
        status: 'ready'
      }
    };
  });

  const [coverDragActive, setCoverDragActive] = useState(false);
  const [coverUploadError, setCoverUploadError] = useState<string | null>(null);
  const [coverUploadStatus, setCoverUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const coverFileInputRef = useRef<HTMLInputElement>(null);
  const activeBlobUrlRef = useRef<string | null>(null);

  const convertToDataUrl = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = (e) => reject(e);
      reader.readAsDataURL(file);
    });
  };

  const processCoverFile = async (file: File) => {
    setCoverUploadError(null);
    setCoverUploadStatus('uploading');

    // 1. Validate file format
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setCoverUploadError('Error: Invalid file format. Only JPEG, PNG, and WebP images are supported.');
      setCoverUploadStatus('error');
      setHeroSettings(prev => ({
        ...prev,
        coverMetadata: {
          name: file.name,
          sizeStr: '0 KB',
          resolution: 'Unknown',
          status: 'error'
        }
      }));
      return;
    }

    // 2. Validate file size (max 5 MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      setCoverUploadError('Error: File size exceeds the 5 MB limit. Please select a smaller file.');
      setCoverUploadStatus('error');
      setHeroSettings(prev => ({
        ...prev,
        coverMetadata: {
          name: file.name,
          sizeStr: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
          resolution: 'Unknown',
          status: 'error'
        }
      }));
      return;
    }

    // Revoke previous object URL if any to free memory
    if (activeBlobUrlRef.current) {
      try {
        URL.revokeObjectURL(activeBlobUrlRef.current);
      } catch (e) {}
    }

    // 3. Display the selected image preview immediately before any compression begins
    const previewUrl = URL.createObjectURL(file);
    activeBlobUrlRef.current = previewUrl;

    const initialSizeStr = file.size > 1024 * 1024 
      ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` 
      : `${(file.size / 1024).toFixed(0)} KB`;

    setHeroSettings(prev => ({
      ...prev,
      coverUrl: previewUrl,
      coverMetadata: {
        name: file.name,
        sizeStr: initialSizeStr,
        resolution: 'Detecting resolution...',
        status: 'processing'
      }
    }));

    // 4. Perform image compression asynchronously without blocking the UI
    setTimeout(async () => {
      const img = new Image();
      img.src = previewUrl;
      img.onload = async () => {
        const width = img.width;
        const height = img.height;
        const isRecommended = width >= 3840 && height >= 2160;

        try {
          let finalDataUrl = '';
          let finalSizeStr = '';

          if (isSupabaseConfigured) {
            try {
              const { url } = await uploadToSupabaseStorage(file);
              finalDataUrl = url;
              finalSizeStr = initialSizeStr;
            } catch (err: any) {
              console.error('Supabase upload failed, falling back to local compression:', err);
              if (file.size < 1024 * 1024) {
                finalDataUrl = await convertToDataUrl(file);
                finalSizeStr = initialSizeStr;
              } else {
                const { dataUrl, sizeStr } = await compressImage(file);
                finalDataUrl = dataUrl;
                finalSizeStr = sizeStr;
              }
            }
          } else {
            // 5. Do not recompress images that are already under 1 MB
            if (file.size < 1024 * 1024) {
              finalDataUrl = await convertToDataUrl(file);
              finalSizeStr = initialSizeStr;
            } else {
              // Reuse existing image compression utility from Portfolio uploader
              const { dataUrl, sizeStr } = await compressImage(file);
              finalDataUrl = dataUrl;
              finalSizeStr = sizeStr;
            }
          }

          // 6. Store the compressed image only after processing completes
          const updatedSettings = {
            ...heroSettings,
            coverUrl: finalDataUrl,
            coverMetadata: {
              name: file.name,
              sizeStr: finalSizeStr,
              resolution: `${width}×${height}`,
              status: 'ready' as const
            }
          };

          setHeroSettings(updatedSettings);
          setCoverUploadStatus('success');

          // Persist Hero settings instantly
          localStorage.setItem('lumox_hero_settings', JSON.stringify(updatedSettings));
          window.dispatchEvent(new Event('storage'));
          if (isSupabaseConfigured) {
            saveSettingToSupabase('lumox_hero_settings', updatedSettings).catch(err => {
              console.error('Failed to sync updated hero settings to Supabase:', err);
            });
          }

          if (!isRecommended) {
            setCoverUploadError(`Notice: Selected image resolution is ${width}×${height}. A resolution of at least 3840×2160 is recommended for the sharpest cinematic rendering, but your image has been processed and accepted.`);
          }
        } catch (err: any) {
          setCoverUploadError('Error: Image compression or preview generation failed.');
          setCoverUploadStatus('error');
          setHeroSettings(prev => ({
            ...prev,
            coverMetadata: {
              name: file.name,
              sizeStr: 'Error',
              resolution: `${width}×${height}`,
              status: 'error'
            }
          }));
        }
      };
      img.onerror = () => {
        setCoverUploadError('Error: Failed to load image. The file might be corrupted.');
        setCoverUploadStatus('error');
        setHeroSettings(prev => ({
          ...prev,
          coverMetadata: {
            name: file.name,
            sizeStr: 'Error',
            resolution: 'Unknown',
            status: 'error'
          }
        }));
      };
    }, 20);
  };

  const handleCoverDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setCoverDragActive(true);
    } else if (e.type === "dragleave") {
      setCoverDragActive(false);
    }
  };

  const handleCoverDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCoverDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processCoverFile(e.dataTransfer.files[0]);
    }
  };

  const handleCoverFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processCoverFile(e.target.files[0]);
    }
  };

  const [aboutMeSettings, setAboutMeSettings] = useState(() => {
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

  const [contactSettings, setContactSettings] = useState(() => {
    const local = localStorage.getItem('lumox_contact_settings');
    return local ? JSON.parse(local) : {
      email: 'aryan@lumoxaryan.com',
      whatsapp: '+91 98765 43210',
      location: 'Varanasi, India',
      availability: 'Available for global travel & assignments'
    };
  });

  const [socialLinks, setSocialLinks] = useState(() => {
    const local = localStorage.getItem('lumox_social_settings');
    return local ? JSON.parse(local) : {
      instagram: 'https://instagram.com/lumoxaryan',
      youtube: 'https://youtube.com',
      linkedin: 'https://linkedin.com',
      behance: 'https://behance.net'
    };
  });

  const [seoSettings, setSeoSettings] = useState(() => {
    const local = localStorage.getItem('lumox_seo_settings');
    return local ? JSON.parse(local) : {
      metaTitle: 'LUMOXARYAN — Documentary & Street Photographer',
      metaDescription: 'Visual storytelling, cultural preservation, and raw emotional photography of high-altitude and rural territories by Aryan Sharma.',
      keywords: 'photography, documentary, street photography, India, Varanasi, Leica'
    };
  });

  const [systemSettings, setSystemSettings] = useState(() => {
    const local = localStorage.getItem('lumox_system_settings');
    return local ? JSON.parse(local) : {
      watermark: 'LUMOXARYAN © 2026',
      cursorGlow: true,
      lazyLoading: true,
      highResCaching: true
    };
  });

  // Photo form states for creating/editing
  const [photoForm, setPhotoForm] = useState<Partial<Photograph>>({
    id: '',
    title: '',
    description: '',
    category: 'documentary',
    location: '',
    date: '',
    src: '',
    alt: '',
    exif: {
      camera: 'Leica M11-P',
      lens: 'Summilux-M 35mm f/1.4 ASPH',
      shutter: '1/250s',
      aperture: 'f/2.0',
      iso: 200,
      focalLength: '35mm'
    }
  });
  const [isEditingPhoto, setIsEditingPhoto] = useState(false);
  const [editingPhotoId, setEditingPhotoId] = useState<string | null>(null);

  const triggerSaveNotification = (msg: string) => {
    setSaveStatus(msg);
    setTimeout(() => setSaveStatus(null), 3000);
  };

  const handleSaveAll = (key: string, data: any) => {
    localStorage.setItem(key, JSON.stringify(data));
    // Also dispatch event so the public site is updated instantly if running side-by-side
    window.dispatchEvent(new Event('storage'));
    
    if (isSupabaseConfigured) {
      saveSettingToSupabase(key, data)
        .then(() => triggerSaveNotification('Settings synced to cloud and updated successfully!'))
        .catch(err => {
          console.error(`Failed to save ${key} to Supabase:`, err);
          triggerSaveNotification('Settings saved locally. Sync to Supabase failed.');
        });
    } else {
      triggerSaveNotification('Settings updated successfully!');
    }
  };

  const handleAddOrEditPhoto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoForm.title || !photoForm.src) {
      alert('Please provide at least a title and an image URL.');
      return;
    }

    let updatedList: Photograph[] = [];
    let savedPhoto: Photograph | null = null;

    if (isEditingPhoto && editingPhotoId) {
      const updatedPhoto = { ...(photoForm as Photograph), id: editingPhotoId };
      savedPhoto = updatedPhoto;
      updatedList = photosList.map(p => 
        p.id === editingPhotoId ? updatedPhoto : p
      );
      triggerSaveNotification('Photograph metadata updated!');
    } else {
      const newId = photoForm.id || `photo-${Date.now()}`;
      const newPhoto: Photograph = {
        ...(photoForm as Photograph),
        id: newId,
        exif: {
          camera: photoForm.exif?.camera || 'Leica M11-P',
          lens: photoForm.exif?.lens || 'Summilux-M 35mm',
          shutter: photoForm.exif?.shutter || '1/250s',
          aperture: photoForm.exif?.aperture || 'f/2.0',
          iso: Number(photoForm.exif?.iso) || 200,
          focalLength: photoForm.exif?.focalLength || '35mm'
        }
      };
      savedPhoto = newPhoto;
      updatedList = [newPhoto, ...photosList];
      triggerSaveNotification('New photograph added successfully!');
    }

    setPhotosList(updatedList);
    localStorage.setItem('lumox_photographs', JSON.stringify(updatedList));
    window.dispatchEvent(new Event('storage'));

    // If Supabase is configured, sync the specific added/edited photo metadata
    if (isSupabaseConfigured && savedPhoto) {
      savePhotoMetadataToSupabase(savedPhoto)
        .then(() => {
          triggerSaveNotification(isEditingPhoto ? 'Photograph updated and synced to Supabase!' : 'Photograph added and synced to Supabase!');
        })
        .catch(err => {
          console.error('Failed to sync photograph metadata to Supabase:', err);
          triggerSaveNotification('Saved locally. Sync to Supabase failed.');
        });
    }

    // Reset Form
    setPhotoForm({
      id: '',
      title: '',
      description: '',
      category: 'documentary',
      location: '',
      date: '',
      src: '',
      alt: '',
      exif: {
        camera: 'Leica M11-P',
        lens: 'Summilux-M 35mm f/1.4 ASPH',
        shutter: '1/250s',
        aperture: 'f/2.0',
        iso: 200,
        focalLength: '35mm'
      }
    });
    setIsEditingPhoto(false);
    setEditingPhotoId(null);
  };

  const handleDeletePhoto = (id: string) => {
    if (confirm('Are you absolutely sure you want to remove this photograph from the exhibition?')) {
      const updated = photosList.filter(p => p.id !== id);
      setPhotosList(updated);
      localStorage.setItem('lumox_photographs', JSON.stringify(updated));
      window.dispatchEvent(new Event('storage'));
      triggerSaveNotification('Photograph removed.');

      if (isSupabaseConfigured) {
        deletePhotoFromSupabase(id)
          .then(() => {
            triggerSaveNotification('Photograph removed from Supabase exhibition.');
          })
          .catch(err => {
            console.error('Failed to delete photo from Supabase:', err);
            triggerSaveNotification('Removed locally. Supabase deletion failed.');
          });
      }
    }
  };

  // Pre-fill form for editing
  const startEditPhoto = (photo: Photograph) => {
    setPhotoForm(photo);
    setIsEditingPhoto(true);
    setEditingPhotoId(photo.id);
    setActiveTab('portfolio'); // Focus portfolio panel
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'builder', label: 'Website Builder', icon: Layers },
    { id: 'hero', label: 'Hero Cover', icon: ImageIcon },
    { id: 'portfolio', label: 'Portfolio', icon: Sliders },
    { id: 'categories', label: 'Categories', icon: FolderHeart },
    { id: 'story-projects', label: 'Story Projects', icon: BookOpen },
    { id: 'about', label: 'About', icon: UserIcon },
    { id: 'services', label: 'Services', icon: Briefcase },
    { id: 'awards', label: 'Awards', icon: Award },
    { id: 'clients', label: 'Clients', icon: Users },
    { id: 'testimonials', label: 'Testimonials', icon: MessageSquareCode },
    { id: 'contact', label: 'Contact', icon: Mail },
    { id: 'social-links', label: 'Social Links', icon: Share2 },
    { id: 'seo', label: 'SEO Config', icon: Globe },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'backup', label: 'Backup & Restore', icon: Database },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  ];

  return (
    <div className="relative min-h-screen bg-neutral-950 text-neutral-100 flex overflow-hidden selection:bg-amber-500 selection:text-neutral-950 font-sans">
      
      {/* Toast Notification */}
      <AnimatePresence>
        {saveStatus && (
          <motion.div 
            initial={{ opacity: 0, y: -20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -20, x: '-50%' }}
            className="fixed top-6 left-1/2 z-50 flex items-center gap-2 px-6 py-3.5 rounded-xl bg-neutral-900 border border-amber-500/30 shadow-2xl text-xs font-mono uppercase tracking-widest text-amber-500"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{saveStatus}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. LEFT SIDEBAR */}
      <aside className={`w-64 bg-neutral-900/45 border-r border-neutral-900/90 backdrop-blur-md flex flex-col justify-between shrink-0 transition-all duration-300 z-30 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-64 absolute md:relative'}`}>
        <div>
          {/* Brand header */}
          <div className="p-6 border-b border-neutral-900 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-sans tracking-[0.25em] font-medium text-white uppercase">LUMOXARYAN</h2>
              <span className="text-[9px] font-mono tracking-widest text-amber-500 uppercase">ADMIN PANEL</span>
            </div>
            <Sparkles className="w-4 h-4 text-amber-500/80" />
          </div>

          {/* User profile capsule */}
          <div className="p-4 mx-4 my-4 rounded-xl bg-neutral-950 border border-neutral-900/60 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 font-serif font-bold text-sm">
              A
            </div>
            <div className="overflow-hidden">
              <span className="text-[10px] font-mono text-neutral-500 uppercase block">Active Operator</span>
              <span className="text-xs text-neutral-200 block truncate font-mono">{user?.email || 'aryan@lumoxaryan.com'}</span>
            </div>
          </div>

          {/* Nav list */}
          <nav className="px-3 space-y-1 max-h-[50vh] overflow-y-auto custom-scrollbar">
            {menuItems.map((item) => {
              const IconComp = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as SidebarTab)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-xs font-mono uppercase tracking-wider transition-all ${activeTab === item.id ? 'bg-amber-500/10 border border-amber-500/20 text-amber-500 font-semibold' : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900/50'}`}
                >
                  <IconComp className={`w-4 h-4 ${activeTab === item.id ? 'text-amber-500' : 'text-neutral-500'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Logout section */}
        <div className="p-4 border-t border-neutral-900">
          <button
            onClick={() => logout()}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-neutral-950 border border-neutral-900 hover:border-red-500/20 hover:text-red-400 font-mono text-xs uppercase tracking-widest transition-all text-neutral-400 group"
          >
            <LogOut className="w-4 h-4 text-neutral-500 group-hover:text-red-400 transition-colors" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* 2. MAIN PANELS */}
      <main className="flex-1 min-w-0 flex flex-col bg-neutral-950">
        
        {/* Top Navbar */}
        <header className="h-16 border-b border-neutral-900 flex items-center justify-between px-6 sm:px-8 shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-1.5 rounded-lg border border-neutral-900 text-neutral-400 hover:text-white hover:bg-neutral-900 md:hidden"
            >
              <Sliders className="w-4 h-4" />
            </button>
            <h1 className="text-sm font-mono uppercase tracking-widest text-neutral-300">
              Console / <span className="text-white">{menuItems.find(m => m.id === activeTab)?.label}</span>
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <a 
              href="/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-neutral-900 bg-neutral-900/30 text-[10px] font-mono text-neutral-400 hover:text-amber-500 transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Live Site</span>
            </a>
            <span className="text-[10px] font-mono text-neutral-600 uppercase tracking-widest">
              ● Secure SSL Layer
            </span>
          </div>
        </header>

        {/* Scrollable Work Area */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-8 custom-scrollbar">

          {/* SECTION A: DASHBOARD STATUS */}
          {activeTab === 'dashboard' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
              
              {/* Stat Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Exhibited Photos', value: photosList.length, desc: 'Active in client gallery', icon: ImageIcon },
                  { label: 'Platform Status', value: 'ONLINE', desc: 'Running on Cloud Run', icon: Sparkles, color: 'text-amber-500' },
                  { label: 'Current Ingress', value: '4.2k', desc: 'Unique monthly visitors', icon: BarChart3 },
                  { label: 'Pending Bookings', value: '0', desc: 'No unread commissions', icon: Mail },
                ].map((stat, i) => {
                  const Icon = stat.icon;
                  return (
                    <div key={i} className="p-6 bg-neutral-900/30 border border-neutral-900 rounded-2xl flex items-center justify-between">
                      <div className="space-y-1">
                        <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-wider block">{stat.label}</span>
                        <p className={`text-2xl font-serif tracking-tight font-medium ${stat.color || 'text-white'}`}>{stat.value}</p>
                        <span className="text-[10px] font-mono text-neutral-400 block">{stat.desc}</span>
                      </div>
                      <div className="w-10 h-10 rounded-full bg-neutral-950 border border-neutral-900 flex items-center justify-center text-neutral-500">
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Quick Actions and Setup Guides */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Upload quick widget */}
                <div className="lg:col-span-2 p-6 bg-neutral-900/30 border border-neutral-900 rounded-2xl space-y-4">
                  <h3 className="text-sm font-mono text-amber-500 uppercase tracking-widest flex items-center gap-2">
                    <Sliders className="w-4 h-4" /> Photographic Exhibition Status
                  </h3>
                  <p className="text-xs text-neutral-400 leading-relaxed max-w-xl">
                    LUMOXARYAN portfolio currently features raw, curated photography spanning Varanasi, Ladakh, Punjab, and Bihar. You can update details, lens models, exposure coefficients (EXIF data), or reorder the frames instantly.
                  </p>
                  
                  <div className="flex gap-4 pt-2">
                    <button 
                      onClick={() => setActiveTab('portfolio')} 
                      className="px-4 py-2.5 rounded-lg bg-amber-500 text-neutral-950 font-mono text-[10px] uppercase tracking-widest font-bold hover:bg-amber-400 transition-colors flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5 stroke-[2]" />
                      <span>Exhibit Photo</span>
                    </button>
                    <button 
                      onClick={() => setActiveTab('backup')} 
                      className="px-4 py-2.5 rounded-lg border border-neutral-800 bg-neutral-900/20 text-neutral-300 font-mono text-[10px] uppercase tracking-widest font-bold hover:border-neutral-700 transition-colors flex items-center gap-1.5"
                    >
                      <Database className="w-3.5 h-3.5" />
                      <span>Export JSON</span>
                    </button>
                  </div>
                </div>

                {/* System notification info box */}
                <div className="p-6 bg-neutral-900/10 border border-dashed border-neutral-800 rounded-2xl flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs font-mono text-amber-500/80">
                      <AlertTriangle className="w-4 h-4 stroke-[1.5]" />
                      <span>ADMIN SECURITY NOTE</span>
                    </div>
                    <p className="text-neutral-500 text-[11px] leading-relaxed">
                      Changes are locally isolated in the current sandbox. Perform a Backup export to save your changes to file before migrating the instance.
                    </p>
                  </div>
                  <div className="pt-4 border-t border-neutral-900/60 flex items-center justify-between text-[10px] font-mono text-neutral-500 uppercase">
                    <span>Local Session</span>
                    <span>100% SECURE</span>
                  </div>
                </div>

              </div>

            </motion.div>
          )}

          {/* SECTION AB: WEBSITE BUILDER */}
          {activeTab === 'builder' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <WebsiteBuilder />
            </motion.div>
          )}

          {/* SECTION B: HERO COVER */}
          {activeTab === 'hero' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-6 bg-neutral-900/30 border border-neutral-900 rounded-2xl space-y-6">
              <div className="space-y-1 border-b border-neutral-900 pb-4">
                <h3 className="text-sm font-mono text-amber-500 uppercase tracking-widest">Hero Cover Layout</h3>
                <p className="text-xs text-neutral-500">Configure global titles, cinematic taglines, and backgrounds.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left Column: Text Fields Form */}
                <form 
                  onSubmit={(e) => { 
                    e.preventDefault(); 
                    handleSaveAll('lumox_hero_settings', heroSettings); 
                  }} 
                  className="space-y-5"
                >
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-neutral-400 uppercase block">Main Title</label>
                    <input 
                      type="text" 
                      value={heroSettings.title} 
                      onChange={e => setHeroSettings({...heroSettings, title: e.target.value})} 
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3 text-xs focus:border-amber-500 focus:outline-none text-neutral-200"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-neutral-400 uppercase block">Subtitle</label>
                    <input 
                      type="text" 
                      value={heroSettings.subtitle} 
                      onChange={e => setHeroSettings({...heroSettings, subtitle: e.target.value})} 
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3 text-xs focus:border-amber-500 focus:outline-none text-neutral-200"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-neutral-400 uppercase block">Cinematic Tagline</label>
                    <textarea 
                      rows={3}
                      value={heroSettings.tagline} 
                      onChange={e => setHeroSettings({...heroSettings, tagline: e.target.value})} 
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3 text-xs focus:border-amber-500 focus:outline-none text-neutral-200"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-neutral-400 uppercase block">Primary Location Tag</label>
                    <input 
                      type="text" 
                      value={heroSettings.locationText || ''} 
                      onChange={e => setHeroSettings({...heroSettings, locationText: e.target.value})} 
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3 text-xs focus:border-amber-500 focus:outline-none text-neutral-200"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-neutral-900/60">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-neutral-400 uppercase block">Primary CTA Text</label>
                      <input 
                        type="text" 
                        value={heroSettings.button1Text || 'View Work'} 
                        onChange={e => setHeroSettings({...heroSettings, button1Text: e.target.value})} 
                        className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-2.5 text-xs focus:border-amber-500 focus:outline-none text-neutral-200"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-neutral-400 uppercase block">Secondary CTA Text</label>
                      <input 
                        type="text" 
                        value={heroSettings.button2Text || 'Hire Me'} 
                        onChange={e => setHeroSettings({...heroSettings, button2Text: e.target.value})} 
                        className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-2.5 text-xs focus:border-amber-500 focus:outline-none text-neutral-200"
                      />
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    disabled={coverUploadStatus === 'uploading'}
                    className={`flex items-center gap-2 px-5 py-3 rounded-xl font-mono text-xs uppercase tracking-widest font-bold transition-all ${
                      coverUploadStatus === 'uploading'
                        ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed opacity-60'
                        : 'bg-amber-500 text-neutral-950 hover:bg-amber-400'
                    }`}
                  >
                    {coverUploadStatus === 'uploading' ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-neutral-500" />
                        <span>Processing...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        <span>Save Changes</span>
                      </>
                    )}
                  </button>
                </form>

                {/* Right Column: Hero Cover Media Uploader */}
                <div className="space-y-6">
                  <div>
                    <label className="text-[10px] font-mono text-neutral-400 uppercase block mb-2">Cinematic Cover Image</label>
                    
                    {/* Large Preview Card */}
                    <div className="relative aspect-video rounded-xl overflow-hidden bg-neutral-950 border border-neutral-800 flex flex-col justify-end p-4 group">
                      {heroSettings.coverUrl ? (
                        <>
                          <img 
                            src={heroSettings.coverUrl || undefined} 
                            alt="Hero Cover" 
                            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/40 to-transparent" />
                          
                          {/* Live Badge */}
                          <div className="absolute top-3 left-3 bg-neutral-950/80 border border-neutral-800 px-2 py-1 rounded text-[9px] font-mono text-amber-500 tracking-wider uppercase flex items-center gap-1.5 backdrop-blur-sm z-10">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                            <span>CURRENT COVER</span>
                          </div>

                          {/* Processing Loader */}
                          {coverUploadStatus === 'uploading' && (
                            <div className="absolute top-3 right-3 bg-neutral-950/80 border border-neutral-800 px-2.5 py-1 rounded text-[9px] font-mono text-amber-500 tracking-wider uppercase flex items-center gap-1.5 backdrop-blur-sm z-10 shadow-lg">
                              <Loader2 className="w-3.5 h-3.5 text-amber-500 animate-spin" />
                              <span>PROCESSING...</span>
                            </div>
                          )}

                          {/* Image metadata overlay */}
                          <div className="relative space-y-1 z-10">
                            <h4 className="text-xs font-mono text-neutral-100 uppercase tracking-wider truncate">
                              {heroSettings.coverMetadata?.name || 'cover-image.jpg'}
                            </h4>
                            <div className="flex gap-4 text-[10px] font-mono text-neutral-400">
                              <span>RES: <span className="text-amber-500/90">{heroSettings.coverMetadata?.resolution || '3840×2160'}</span></span>
                              <span>SIZE: <span className="text-amber-500/90">{heroSettings.coverMetadata?.sizeStr || '342 KB'}</span></span>
                              <span>STATUS: <span className="text-amber-500/90 uppercase">{heroSettings.coverMetadata?.status || 'ready'}</span></span>
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 bg-neutral-950">
                          <AlertTriangle className="w-8 h-8 text-neutral-600 mb-2" />
                          <p className="text-xs font-mono text-neutral-500 uppercase tracking-widest">No Cover Image Loaded</p>
                          <p className="text-[10px] text-neutral-600 mt-1 max-w-[240px]">Upload an image to establish a cinematic background.</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Drag & Drop Upload Zone */}
                  <div
                    onDragEnter={handleCoverDrag}
                    onDragOver={handleCoverDrag}
                    onDragLeave={handleCoverDrag}
                    onDrop={handleCoverDrop}
                    onClick={() => coverUploadStatus !== 'uploading' && coverFileInputRef.current?.click()}
                    className={`relative border border-dashed rounded-xl p-6 flex flex-col items-center justify-center text-center transition-all duration-300 ${
                      coverUploadStatus === 'uploading'
                        ? 'border-neutral-800 bg-neutral-950/20 cursor-not-allowed'
                        : coverDragActive 
                          ? 'border-amber-500 bg-amber-500/5 cursor-pointer' 
                          : 'border-neutral-800 hover:border-amber-500/50 hover:bg-neutral-900/10 cursor-pointer'
                    }`}
                  >
                    <input
                      ref={coverFileInputRef}
                      type="file"
                      disabled={coverUploadStatus === 'uploading'}
                      accept="image/jpeg, image/png, image/webp"
                      onChange={handleCoverFileChange}
                      className="hidden"
                    />

                    <div className="w-10 h-10 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-400 mb-3">
                      {coverUploadStatus === 'uploading' ? (
                        <Loader2 className="w-4 h-4 text-amber-500 animate-spin" />
                      ) : (
                        <Upload className="w-4 h-4 text-amber-500/80 hover:text-amber-500 transition-colors" />
                      )}
                    </div>

                    <h3 className="text-[11px] font-sans tracking-widest font-semibold uppercase text-white mb-1">
                      {coverUploadStatus === 'uploading' ? 'Processing Image...' : 'Drag & Drop Hero Cover'}
                    </h3>
                    <p className="text-[10px] text-neutral-500 max-w-sm mb-3 leading-relaxed font-sans">
                      Supports JPEG, PNG, or WebP. Optimal size is under <span className="text-amber-500/85">5 MB</span>. Recommended cinematic resolution: <span className="text-amber-500/85 font-mono">3840×2160</span>.
                    </p>

                    <button
                      type="button"
                      disabled={coverUploadStatus === 'uploading'}
                      onClick={(e) => { 
                        e.stopPropagation(); 
                        coverFileInputRef.current?.click(); 
                      }}
                      className={`px-3 py-1.5 rounded text-[9px] font-mono uppercase tracking-widest transition-all border ${
                        coverUploadStatus === 'uploading'
                          ? 'bg-neutral-950 border-neutral-900 text-neutral-600 cursor-not-allowed'
                          : 'bg-neutral-900 border-neutral-800 hover:border-amber-500/40 text-amber-500 hover:text-amber-400'
                      }`}
                    >
                      Browse Device
                    </button>
                  </div>

                  {/* Upload Notification / Validation Messages */}
                  {coverUploadError && (
                    <div className={`p-3 rounded-lg border text-xs flex gap-2.5 items-start ${
                      coverUploadError.startsWith('Error') 
                        ? 'bg-red-950/20 border-red-900/50 text-red-400' 
                        : 'bg-amber-950/20 border-amber-900/40 text-amber-300'
                    }`}>
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span className="font-sans leading-relaxed">{coverUploadError}</span>
                    </div>
                  )}

                  {/* Action Buttons for Uploader */}
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      disabled={coverUploadStatus === 'uploading'}
                      onClick={() => coverFileInputRef.current?.click()}
                      className={`flex items-center gap-1.5 px-4 py-2 border border-neutral-800 text-[10px] font-mono rounded-lg transition-colors bg-neutral-900/50 ${
                        coverUploadStatus === 'uploading'
                          ? 'opacity-50 cursor-not-allowed text-neutral-500'
                          : 'hover:border-amber-500/40 text-neutral-300 hover:text-amber-400'
                      }`}
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Replace Image</span>
                    </button>

                    {heroSettings.coverUrl && (
                      <button
                        type="button"
                        disabled={coverUploadStatus === 'uploading'}
                        onClick={() => {
                          const updatedSettings = {
                            ...heroSettings,
                            coverUrl: '',
                            coverMetadata: {
                              name: 'Empty Canvas',
                              sizeStr: '0 KB',
                              resolution: 'None',
                              status: 'idle' as const
                            }
                          };
                          setHeroSettings(updatedSettings);
                          localStorage.setItem('lumox_hero_settings', JSON.stringify(updatedSettings));
                          window.dispatchEvent(new Event('storage'));
                          setCoverUploadError(null);
                        }}
                        className={`flex items-center gap-1.5 px-4 py-2 border border-neutral-800 text-[10px] font-mono rounded-lg transition-colors bg-neutral-900/50 ${
                          coverUploadStatus === 'uploading'
                            ? 'opacity-50 cursor-not-allowed text-neutral-500'
                            : 'hover:border-red-500/40 text-neutral-300 hover:text-red-400'
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove Image</span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={coverUploadStatus === 'uploading'}
                      onClick={() => {
                        const defaultCover = resolveAsset('/src/assets/images/Hero-cover.jpg');
                        const updatedSettings = {
                          ...heroSettings,
                          coverUrl: defaultCover,
                          coverMetadata: {
                            name: 'Hero-cover.jpg',
                            sizeStr: '342 KB',
                            resolution: '3840×2160',
                            status: 'ready' as const
                          }
                        };
                        setHeroSettings(updatedSettings);
                        localStorage.setItem('lumox_hero_settings', JSON.stringify(updatedSettings));
                        window.dispatchEvent(new Event('storage'));
                        setCoverUploadError(null);
                        setCoverUploadStatus('idle');
                      }}
                      className={`flex items-center gap-1.5 px-4 py-2 border border-neutral-800 text-[10px] font-mono rounded-lg transition-colors bg-neutral-900/50 ml-auto ${
                        coverUploadStatus === 'uploading'
                          ? 'opacity-50 cursor-not-allowed text-neutral-500'
                          : 'hover:border-amber-500/40 text-neutral-400 hover:text-amber-500'
                      }`}
                    >
                      Restore Default Cover
                    </button>
                  </div>

                  {/* Cinematic Filters Slider Panel */}
                  <div className="bg-neutral-950 p-5 rounded-2xl border border-neutral-900 space-y-4">
                    <span className="text-[10px] font-mono text-amber-500 uppercase tracking-widest block font-bold flex items-center gap-2">
                      <Sliders className="w-3.5 h-3.5" />
                      <span>Cinematic Filters (Real-Time Live Preview)</span>
                    </span>

                    <div className="space-y-4">
                      {/* Background Opacity */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-center text-[10px] font-mono">
                          <span className="text-neutral-400">Cover Image Opacity</span>
                          <span className="text-amber-500 font-semibold">{heroSettings.opacity !== undefined ? heroSettings.opacity : 60}%</span>
                        </div>
                        <input 
                          type="range" 
                          min="10" 
                          max="100" 
                          value={heroSettings.opacity !== undefined ? heroSettings.opacity : 60} 
                          onChange={e => {
                            const updated = { ...heroSettings, opacity: Number(e.target.value) };
                            setHeroSettings(updated);
                            localStorage.setItem('lumox_hero_settings', JSON.stringify(updated));
                            window.dispatchEvent(new Event('storage'));
                          }}
                          className="w-full accent-amber-500 bg-neutral-900 rounded-lg appearance-none h-1 cursor-pointer"
                        />
                      </div>

                      {/* Brightness Filter */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-center text-[10px] font-mono">
                          <span className="text-neutral-400">Image Brightness</span>
                          <span className="text-amber-500 font-semibold">{heroSettings.brightness !== undefined ? heroSettings.brightness : 70}%</span>
                        </div>
                        <input 
                          type="range" 
                          min="20" 
                          max="150" 
                          value={heroSettings.brightness !== undefined ? heroSettings.brightness : 70} 
                          onChange={e => {
                            const updated = { ...heroSettings, brightness: Number(e.target.value) };
                            setHeroSettings(updated);
                            localStorage.setItem('lumox_hero_settings', JSON.stringify(updated));
                            window.dispatchEvent(new Event('storage'));
                          }}
                          className="w-full accent-amber-500 bg-neutral-900 rounded-lg appearance-none h-1 cursor-pointer"
                        />
                      </div>

                      {/* Contrast Filter */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-center text-[10px] font-mono">
                          <span className="text-neutral-400">Image Contrast</span>
                          <span className="text-amber-500 font-semibold">{heroSettings.contrast !== undefined ? heroSettings.contrast : 105}%</span>
                        </div>
                        <input 
                          type="range" 
                          min="50" 
                          max="180" 
                          value={heroSettings.contrast !== undefined ? heroSettings.contrast : 105} 
                          onChange={e => {
                            const updated = { ...heroSettings, contrast: Number(e.target.value) };
                            setHeroSettings(updated);
                            localStorage.setItem('lumox_hero_settings', JSON.stringify(updated));
                            window.dispatchEvent(new Event('storage'));
                          }}
                          className="w-full accent-amber-500 bg-neutral-900 rounded-lg appearance-none h-1 cursor-pointer"
                        />
                      </div>
                    </div>

                    <div className="pt-2 border-t border-neutral-900 text-[9px] font-mono text-neutral-500 leading-relaxed uppercase">
                      Changes update your portfolio immediately. Tap Save in the left pane to store them permanently in the database.
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* SECTION C: PORTFOLIO EXHIBITIONS */}
          {activeTab === 'portfolio' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
              <MediaLibrary />
            </motion.div>
          )}

          {/* OTHER SIMULATED PANELS IN EXISTING PORTFOLIO THEME */}
          {activeTab === 'categories' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-6 bg-neutral-900/30 border border-neutral-900 rounded-2xl space-y-6">
              <div className="space-y-1 border-b border-neutral-900 pb-4">
                <h3 className="text-sm font-mono text-amber-500 uppercase tracking-widest">Category Structures</h3>
                <p className="text-xs text-neutral-500">Configure core genres representing the structural portfolio divisions.</p>
              </div>
              <div className="space-y-4 max-w-lg">
                {['Documentary', 'Street', 'Portrait', 'Landscape'].map((cat, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 bg-neutral-950 border border-neutral-900 rounded-xl">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono text-neutral-600">0{idx + 1}</span>
                      <span className="text-xs font-mono uppercase tracking-wider text-neutral-200">{cat}</span>
                    </div>
                    <span className="text-[10px] font-mono text-amber-500 uppercase">SYSTEM ACTIVE</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'story-projects' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-6 bg-neutral-900/30 border border-neutral-900 rounded-2xl space-y-6">
              <div className="space-y-1 border-b border-neutral-900 pb-4">
                <h3 className="text-sm font-mono text-amber-500 uppercase tracking-widest">Story Projects</h3>
                <p className="text-xs text-neutral-500">Long-form narrative projects, journals, and photographic essays.</p>
              </div>
              <div className="p-8 text-center rounded-xl bg-neutral-950 border border-neutral-900/60 max-w-lg space-y-3">
                <BookOpen className="w-8 h-8 text-neutral-600 mx-auto" />
                <p className="text-xs text-neutral-400">Long-form photographic essays are compiled automatically from featured categories.</p>
                <p className="text-[10px] font-mono text-neutral-500">READY FOR CUSTOM INGESTION</p>
              </div>
            </motion.div>
          )}

          {activeTab === 'about' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-6 bg-neutral-900/30 border border-neutral-900 rounded-2xl space-y-6">
              <div className="space-y-1 border-b border-neutral-900 pb-4">
                <h3 className="text-sm font-mono text-amber-500 uppercase tracking-widest">About Me & Philosophy</h3>
                <p className="text-xs text-neutral-500">Configure professional bio, philosopher quotes, and values.</p>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Column Left: Text form */}
                <div className="lg:col-span-7">
                  <form onSubmit={(e) => { e.preventDefault(); handleSaveAll('lumox_about_settings', aboutMeSettings); }} className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-neutral-400 uppercase block">Inspirational Quote</label>
                      <input 
                        type="text" 
                        value={aboutMeSettings.quote || ''} 
                        onChange={e => setAboutMeSettings({...aboutMeSettings, quote: e.target.value})} 
                        className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3 text-xs focus:border-amber-500 focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-neutral-400 uppercase block">Bio Paragraph 1</label>
                      <textarea 
                        rows={2}
                        value={aboutMeSettings.biography_p1 || ''} 
                        onChange={e => setAboutMeSettings({...aboutMeSettings, biography_p1: e.target.value})} 
                        className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3 text-xs focus:border-amber-500 focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-neutral-400 uppercase block">Bio Paragraph 2</label>
                      <textarea 
                        rows={3}
                        value={aboutMeSettings.biography_p2 || ''} 
                        onChange={e => setAboutMeSettings({...aboutMeSettings, biography_p2: e.target.value})} 
                        className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3 text-xs focus:border-amber-500 focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-neutral-400 uppercase block">Bio Paragraph 3</label>
                      <textarea 
                        rows={3}
                        value={aboutMeSettings.biography_p3 || ''} 
                        onChange={e => setAboutMeSettings({...aboutMeSettings, biography_p3: e.target.value})} 
                        className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3 text-xs focus:border-amber-500 focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-neutral-900">
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-neutral-400 uppercase block">Value 1 Title</label>
                        <input 
                          type="text" 
                          value={aboutMeSettings.philosophy1_title || ''} 
                          onChange={e => setAboutMeSettings({...aboutMeSettings, philosophy1_title: e.target.value})} 
                          className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-2.5 text-xs focus:border-amber-500 focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-neutral-400 uppercase block">Value 1 Description</label>
                        <textarea 
                          rows={2}
                          value={aboutMeSettings.philosophy1_desc || ''} 
                          onChange={e => setAboutMeSettings({...aboutMeSettings, philosophy1_desc: e.target.value})} 
                          className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-2.5 text-xs focus:border-amber-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    <button type="submit" className="flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 text-neutral-950 font-mono text-xs uppercase tracking-widest font-bold hover:bg-amber-400 transition-colors">
                      <Save className="w-4 h-4" />
                      <span>Update Biography</span>
                    </button>
                  </form>
                </div>

                {/* Column Right: Portrait CMS Manager */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="bg-neutral-950 p-5 rounded-2xl border border-neutral-900 space-y-4">
                    <span className="text-[10px] font-mono text-amber-500 uppercase tracking-widest block font-bold">About Portrait CMS</span>
                    
                    {/* Live Preview / Upload zone */}
                    <div className="relative aspect-[4/5] rounded-xl overflow-hidden bg-neutral-900/40 border border-neutral-800 flex flex-col items-center justify-center p-4 text-center group">
                      {aboutMeSettings.portraitUrl ? (
                        <>
                          <img 
                            src={aboutMeSettings.portraitUrl} 
                            alt="Portrait Preview" 
                            style={{ objectPosition: aboutMeSettings.portraitFocusPoint || 'center' }}
                            className="absolute inset-0 w-full h-full object-cover transition-all duration-300"
                          />
                          {/* Live Overlay Badge */}
                          <div className="absolute top-3 left-3 bg-neutral-950/80 backdrop-blur-xs text-[9px] font-mono text-emerald-400 border border-emerald-500/20 py-0.5 px-2 rounded-full uppercase tracking-wider z-10">
                            Live Portrait Active
                          </div>
                          
                          {/* Hover Actions */}
                          <div className="absolute inset-0 bg-neutral-950/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 z-10">
                            <label className="cursor-pointer px-3 py-2 rounded-lg bg-white text-neutral-950 font-mono text-[10px] uppercase font-bold tracking-wider hover:bg-neutral-200 transition-colors">
                              Replace
                              <input 
                                type="file" 
                                accept="image/*" 
                                className="hidden" 
                                onChange={handlePortraitUpload} 
                              />
                            </label>
                            <button 
                              type="button" 
                              onClick={handlePortraitRemove}
                              className="px-3 py-2 rounded-lg bg-red-600/90 text-white font-mono text-[10px] uppercase font-bold tracking-wider hover:bg-red-500 transition-colors"
                            >
                              Remove
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="space-y-3">
                          <div className="w-12 h-12 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-500 flex items-center justify-center mx-auto shadow-inner">
                            <Camera className="w-5 h-5 stroke-[1.5]" />
                          </div>
                          <div>
                            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-400 block">No Portrait Uploaded</span>
                            <span className="text-[9px] text-neutral-500 block mt-1">Accepts JPG, WebP, PNG (Max 10MB)</span>
                          </div>
                          <label className="inline-block cursor-pointer px-4 py-2 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 hover:text-white rounded-lg text-[10px] font-mono uppercase tracking-wider transition-colors">
                            Upload Portrait
                            <input 
                              type="file" 
                              accept="image/*" 
                              className="hidden" 
                              onChange={handlePortraitUpload} 
                            />
                          </label>
                        </div>
                      )}

                      {/* Progress bar */}
                      {portraitUploading && (
                        <div className="absolute inset-0 bg-neutral-950/90 flex flex-col items-center justify-center p-6 space-y-4 z-20">
                          <div className="relative w-12 h-12 flex items-center justify-center">
                            <div className="absolute inset-0 border-2 border-amber-500/10 rounded-full" />
                            <div className="absolute inset-0 border-2 border-transparent border-t-amber-500 rounded-full animate-spin" />
                            <span className="text-[9px] font-mono text-amber-500 font-bold">{portraitProgress}%</span>
                          </div>
                          <span className="text-[9px] font-mono text-neutral-400 uppercase tracking-widest animate-pulse">Uploading Portrait...</span>
                        </div>
                      )}
                    </div>

                    {/* Responsive crop / focus point */}
                    {aboutMeSettings.portraitUrl && (
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider block font-semibold">Portrait Crop Anchor</span>
                          <span className="text-[9px] font-mono text-amber-500 font-semibold uppercase">{aboutMeSettings.portraitFocusPoint || 'center'}</span>
                        </div>
                        <div className="flex bg-neutral-950 p-1 rounded-lg border border-neutral-900 gap-1 w-full justify-between">
                          {(['top', 'center', 'bottom', 'left', 'right'] as const).map((fp) => (
                            <button
                              type="button"
                              key={fp}
                              onClick={() => {
                                const updated = { ...aboutMeSettings, portraitFocusPoint: fp };
                                setAboutMeSettings(updated);
                                handleSaveAll('lumox_about_settings', updated);
                              }}
                              className={`px-3 py-1.5 rounded-md text-[9px] font-mono uppercase tracking-wider transition-all font-semibold flex-1 text-center ${aboutMeSettings.portraitFocusPoint === fp ? 'bg-amber-500 text-neutral-950' : 'text-neutral-500 hover:text-white'}`}
                            >
                              {fp}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Cloud storage details */}
                    <div className="p-3.5 bg-neutral-950 rounded-xl border border-neutral-900 text-[10px] font-mono text-neutral-500 uppercase tracking-widest flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500/80 animate-pulse" />
                      <span>Supabase-connected Storage Pipeline</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'services' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-6 bg-neutral-900/30 border border-neutral-900 rounded-2xl space-y-6">
              <div className="space-y-1 border-b border-neutral-900 pb-4">
                <h3 className="text-sm font-mono text-amber-500 uppercase tracking-widest">Booking Packages</h3>
                <p className="text-xs text-neutral-500">Edit starting prices and assignment criteria.</p>
              </div>
              <div className="space-y-4 max-w-lg">
                {[
                  'Documentary Photography', 'Editorial Assignments', 'Portrait Sessions', 'Tourism Campaigns', 'NGO Storytelling Projects'
                ].map((serv, index) => (
                  <div key={index} className="p-4 bg-neutral-950 border border-neutral-900 rounded-xl flex justify-between items-center">
                    <span className="text-xs text-neutral-200">{serv}</span>
                    <span className="text-xs font-mono text-amber-500">COMMISSION STANDARD</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'awards' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-6 bg-neutral-900/30 border border-neutral-900 rounded-2xl space-y-6">
              <div className="space-y-1 border-b border-neutral-900 pb-4">
                <h3 className="text-sm font-mono text-amber-500 uppercase tracking-widest">Awards & Exhibitions</h3>
                <p className="text-xs text-neutral-500">Manage professional recognitions and global gallery listings.</p>
              </div>
              <div className="space-y-3 max-w-lg">
                {[
                  { title: 'National Documentary Honor', year: '2025' },
                  { title: 'Varanasi Alleys Exhibition', year: '2026' }
                ].map((award, i) => (
                  <div key={i} className="flex justify-between items-center p-4 bg-neutral-950 border border-neutral-900 rounded-xl">
                    <span className="text-xs text-neutral-200">{award.title}</span>
                    <span className="text-xs font-mono text-amber-500">{award.year}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'clients' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-6 bg-neutral-900/30 border border-neutral-900 rounded-2xl space-y-6">
              <div className="space-y-1 border-b border-neutral-900 pb-4">
                <h3 className="text-sm font-mono text-amber-500 uppercase tracking-widest">Publications & Clients</h3>
                <p className="text-xs text-neutral-500">Expose editorial partners and commercial platforms.</p>
              </div>
              <div className="grid grid-cols-2 gap-3 max-w-md">
                {['The Hindu', 'Outlook India', 'National Editorial', 'UNESCO Culture Portal'].map((client, i) => (
                  <div key={i} className="p-3.5 bg-neutral-950 border border-neutral-900 rounded-xl text-center text-xs text-neutral-300 font-mono">
                    {client}
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'testimonials' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-6 bg-neutral-900/30 border border-neutral-900 rounded-2xl space-y-6">
              <div className="space-y-1 border-b border-neutral-900 pb-4">
                <h3 className="text-sm font-mono text-amber-500 uppercase tracking-widest">Client Testimonials</h3>
                <p className="text-xs text-neutral-500">Configure quotes validating your assignments.</p>
              </div>
              <div className="p-6 bg-neutral-950 border border-dashed border-neutral-800 rounded-xl text-center max-w-md space-y-2">
                <MessageSquareCode className="w-8 h-8 text-neutral-600 mx-auto" />
                <p className="text-xs text-neutral-400 italic">"Aryan\'s focus on the cultural heart of the subjects is breathtaking."</p>
                <span className="text-[10px] font-mono text-neutral-500 uppercase">— EDITORIAL PARTNER</span>
              </div>
            </motion.div>
          )}

          {activeTab === 'contact' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-6 bg-neutral-900/30 border border-neutral-900 rounded-2xl space-y-6">
              <div className="space-y-1 border-b border-neutral-900 pb-4">
                <h3 className="text-sm font-mono text-amber-500 uppercase tracking-widest">Coordinates & Mailbox</h3>
                <p className="text-xs text-neutral-500">Configure direct links, availability messages, and coordinates.</p>
              </div>

              <form onSubmit={(e) => { e.preventDefault(); handleSaveAll('lumox_contact_settings', contactSettings); }} className="space-y-4 max-w-xl">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-neutral-400 uppercase block">Public Email</label>
                    <input 
                      type="email" 
                      value={contactSettings.email} 
                      onChange={e => setContactSettings({...contactSettings, email: e.target.value})} 
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3 text-xs focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-neutral-400 uppercase block">WhatsApp Link / Number</label>
                    <input 
                      type="text" 
                      value={contactSettings.whatsapp} 
                      onChange={e => setContactSettings({...contactSettings, whatsapp: e.target.value})} 
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3 text-xs focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-neutral-400 uppercase block">Operational Base</label>
                  <input 
                    type="text" 
                    value={contactSettings.location} 
                    onChange={e => setContactSettings({...contactSettings, location: e.target.value})} 
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3 text-xs focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-neutral-400 uppercase block">Availability Banner</label>
                  <input 
                    type="text" 
                    value={contactSettings.availability} 
                    onChange={e => setContactSettings({...contactSettings, availability: e.target.value})} 
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3 text-xs focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <button type="submit" className="flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 text-neutral-950 font-mono text-xs uppercase tracking-widest font-bold hover:bg-amber-400 transition-colors">
                  <Save className="w-4 h-4" />
                  <span>Update Contact Data</span>
                </button>
              </form>
            </motion.div>
          )}

          {activeTab === 'social-links' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-6 bg-neutral-900/30 border border-neutral-900 rounded-2xl space-y-6">
              <div className="space-y-1 border-b border-neutral-900 pb-4">
                <h3 className="text-sm font-mono text-amber-500 uppercase tracking-widest">Social Channels</h3>
                <p className="text-xs text-neutral-500">Configure global social handles.</p>
              </div>

              <form onSubmit={(e) => { e.preventDefault(); handleSaveAll('lumox_social_settings', socialLinks); }} className="space-y-4 max-w-xl">
                {Object.keys(socialLinks).map((linkKey) => (
                  <div key={linkKey} className="space-y-1">
                    <label className="text-[10px] font-mono text-neutral-400 uppercase block">{linkKey}</label>
                    <input 
                      type="text" 
                      value={socialLinks[linkKey as keyof typeof socialLinks]} 
                      onChange={e => setSocialLinks({...socialLinks, [linkKey]: e.target.value})} 
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3 text-xs focus:border-amber-500 focus:outline-none text-neutral-300 font-mono"
                    />
                  </div>
                ))}
                <button type="submit" className="flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 text-neutral-950 font-mono text-xs uppercase tracking-widest font-bold hover:bg-amber-400 transition-colors pt-2">
                  <Save className="w-4 h-4" />
                  <span>Save Social Handles</span>
                </button>
              </form>
            </motion.div>
          )}

          {activeTab === 'seo' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-6 bg-neutral-900/30 border border-neutral-900 rounded-2xl space-y-6">
              <div className="space-y-1 border-b border-neutral-900 pb-4">
                <h3 className="text-sm font-mono text-amber-500 uppercase tracking-widest">Global SEO Search Config</h3>
                <p className="text-xs text-neutral-500">Configure search engines and crawler indices.</p>
              </div>

              <form onSubmit={(e) => { e.preventDefault(); handleSaveAll('lumox_seo_settings', seoSettings); }} className="space-y-4 max-w-xl">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-neutral-400 uppercase block">Meta Title Title Tag</label>
                  <input 
                    type="text" 
                    value={seoSettings.metaTitle} 
                    onChange={e => setSeoSettings({...seoSettings, metaTitle: e.target.value})} 
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3 text-xs focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-neutral-400 uppercase block">Meta Description</label>
                  <textarea 
                    rows={3}
                    value={seoSettings.metaDescription} 
                    onChange={e => setSeoSettings({...seoSettings, metaDescription: e.target.value})} 
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3 text-xs focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-neutral-400 uppercase block">Keywords Tags</label>
                  <input 
                    type="text" 
                    value={seoSettings.keywords} 
                    onChange={e => setSeoSettings({...seoSettings, keywords: e.target.value})} 
                    placeholder="Separate with commas"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3 text-xs focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <button type="submit" className="flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 text-neutral-950 font-mono text-xs uppercase tracking-widest font-bold hover:bg-amber-400 transition-colors">
                  <Save className="w-4 h-4" />
                  <span>Update Search Metadata</span>
                </button>
              </form>
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-6 bg-neutral-900/30 border border-neutral-900 rounded-2xl space-y-6">
              <div className="space-y-1 border-b border-neutral-900 pb-4">
                <h3 className="text-sm font-mono text-amber-500 uppercase tracking-widest">Global Engine Settings</h3>
                <p className="text-xs text-neutral-500">Configure core rendering pipelines and watermarking.</p>
              </div>

              <form onSubmit={(e) => { e.preventDefault(); handleSaveAll('lumox_system_settings', systemSettings); }} className="space-y-6 max-w-xl">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-neutral-400 uppercase block">Global Watermark Overlay Text</label>
                  <input 
                    type="text" 
                    value={systemSettings.watermark} 
                    onChange={e => setSystemSettings({...systemSettings, watermark: e.target.value})} 
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3 text-xs focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-4 pt-4 border-t border-neutral-900">
                  {[
                    { label: 'Dynamic Cursor Ambient Glow', key: 'cursorGlow', desc: 'Enable fluid glowing tracking under the mouse.' },
                    { label: 'Progressive Image Lazy-Loading', key: 'lazyLoading', desc: 'Pre-blur high-resolution photography before loading.' },
                    { label: 'Ultra-Res Content Local Caching', key: 'highResCaching', desc: 'Leverage memory cache for rapid portfolio swiping.' }
                  ].map((setting) => (
                    <div key={setting.key} className="flex items-start justify-between gap-4 p-3 rounded-xl bg-neutral-950/40 border border-neutral-900">
                      <div className="space-y-1">
                        <span className="text-xs text-neutral-200 font-medium block">{setting.label}</span>
                        <p className="text-[10px] font-mono text-neutral-500">{setting.desc}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSystemSettings({...systemSettings, [setting.key]: !systemSettings[setting.key as keyof typeof systemSettings]})}
                        className={`w-10 h-6 rounded-full transition-colors relative flex items-center p-1 shrink-0 ${systemSettings[setting.key as keyof typeof systemSettings] ? 'bg-amber-500' : 'bg-neutral-800'}`}
                      >
                        <span className={`w-4 h-4 rounded-full bg-neutral-950 transition-transform ${systemSettings[setting.key as keyof typeof systemSettings] ? 'translate-x-4' : 'translate-x-0'}`} />
                      </button>
                    </div>
                  ))}
                </div>

                <button type="submit" className="flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 text-neutral-950 font-mono text-xs uppercase tracking-widest font-bold hover:bg-amber-400 transition-colors">
                  <Save className="w-4 h-4" />
                  <span>Commit System Changes</span>
                </button>
              </form>
            </motion.div>
          )}

          {activeTab === 'backup' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-6 bg-neutral-900/30 border border-neutral-900 rounded-2xl space-y-6">
              <div className="space-y-1 border-b border-neutral-900 pb-4">
                <h3 className="text-sm font-mono text-amber-500 uppercase tracking-widest">Database Backup Engine</h3>
                <p className="text-xs text-neutral-500">Export and import the entire portfolio catalog structure in universal JSON.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl">
                
                {/* Export box */}
                <div className="p-5 rounded-xl bg-neutral-950 border border-neutral-900 space-y-4">
                  <div className="space-y-1">
                    <span className="text-xs text-white font-medium block">Export Database Schema</span>
                    <p className="text-[10px] text-neutral-500 font-mono">Downloads current portfolio state, layout configs, and EXIF parameters.</p>
                  </div>
                  <button 
                    onClick={() => {
                      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
                        photographs: photosList,
                        hero: heroSettings,
                        about: aboutMeSettings,
                        contact: contactSettings,
                        socials: socialLinks,
                        seo: seoSettings,
                        system: systemSettings
                      }, null, 2));
                      const dlAnchorElem = document.createElement('a');
                      dlAnchorElem.setAttribute("href", dataStr);
                      dlAnchorElem.setAttribute("download", `lumoxaryan_backup_${Date.now()}.json`);
                      dlAnchorElem.click();
                      triggerSaveNotification('JSON export generated!');
                    }}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-neutral-900 border border-neutral-800 hover:border-amber-500/20 text-xs font-mono uppercase tracking-wider text-neutral-300 hover:text-amber-500 transition-all"
                  >
                    <Database className="w-4 h-4" />
                    <span>Download JSON Backup</span>
                  </button>
                </div>

                {/* Reset box */}
                <div className="p-5 rounded-xl bg-neutral-950 border border-neutral-900 space-y-4">
                  <div className="space-y-1">
                    <span className="text-xs text-red-400 font-medium block">Restore Factory Defaults</span>
                    <p className="text-[10px] text-neutral-500 font-mono flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                      <span>Permanently clears local state and restores hardcoded lists.</span>
                    </p>
                  </div>
                  <button 
                    onClick={() => {
                      if (confirm('Are you absolutely sure? This will wipe your customized settings and return to pre-uploaded assets.')) {
                        localStorage.clear();
                        window.location.reload();
                      }
                    }}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-xs font-mono uppercase tracking-wider text-red-400 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Restore Originals</span>
                  </button>
                </div>

              </div>
            </motion.div>
          )}

          {activeTab === 'analytics' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-6 bg-neutral-900/30 border border-neutral-900 rounded-2xl space-y-6">
              <div className="space-y-1 border-b border-neutral-900 pb-4">
                <h3 className="text-sm font-mono text-amber-500 uppercase tracking-widest">Platform Analytics</h3>
                <p className="text-xs text-neutral-500">Detailed metric indicators reflecting engagement metrics.</p>
              </div>

              {/* Graphic metrics */}
              <div className="space-y-6 max-w-2xl">
                
                {/* Visual Chart - Clean, elegant SVG and pure CSS */}
                <div className="p-6 bg-neutral-950 border border-neutral-900 rounded-xl space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">Weekly Exhibition Visitors</span>
                    <span className="text-[10px] font-mono text-amber-500 uppercase">Average 142/day</span>
                  </div>
                  
                  {/* SVG Chart */}
                  <div className="relative h-48 w-full flex items-end gap-1.5 border-b border-neutral-900/80 pb-2">
                    {[34, 45, 68, 41, 85, 92, 110, 89, 120, 142, 115, 134].map((v, idx) => (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                        <motion.div 
                          initial={{ height: 0 }}
                          animate={{ height: `${v}%` }}
                          transition={{ duration: 1, delay: idx * 0.05 }}
                          className="w-full rounded-t bg-gradient-to-t from-amber-500/10 to-amber-500/80 border-t border-amber-500/40 hover:brightness-110 transition-all relative group"
                        >
                          <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-neutral-900 border border-neutral-800 text-[9px] font-mono text-amber-400 py-0.5 px-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                            {v * 3} visits
                          </div>
                        </motion.div>
                        <span className="text-[8px] font-mono text-neutral-600 uppercase tracking-widest">{idx + 1}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between items-center text-[9px] font-mono text-neutral-600 uppercase">
                    <span>JAN 2026</span>
                    <span>ACTIVE QUARTER</span>
                    <span>JUN 2026</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-5 bg-neutral-950 border border-neutral-900 rounded-xl space-y-2">
                    <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-wider">Device Segmentation</span>
                    <div className="space-y-2 pt-2 text-xs">
                      {[
                        { label: 'Desktop Clients', val: '72%' },
                        { label: 'Mobile Viewports', val: '24%' },
                        { label: 'Printers / Tablets', val: '4%' }
                      ].map((item, i) => (
                        <div key={i} className="flex justify-between items-center text-[11px] font-mono text-neutral-400">
                          <span>{item.label}</span>
                          <span className="text-white font-semibold">{item.val}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-5 bg-neutral-950 border border-neutral-900 rounded-xl space-y-2">
                    <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-wider">Geographic Audiences</span>
                    <div className="space-y-2 pt-2 text-xs">
                      {[
                        { label: 'India', val: '58%' },
                        { label: 'United States', val: '18%' },
                        { label: 'Germany / Europe', val: '15%' },
                        { label: 'Others', val: '9%' }
                      ].map((item, i) => (
                        <div key={i} className="flex justify-between items-center text-[11px] font-mono text-neutral-400">
                          <span>{item.label}</span>
                          <span className="text-white font-semibold">{item.val}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

              </div>
            </motion.div>
          )}

        </div>
      </main>

    </div>
  );
}
