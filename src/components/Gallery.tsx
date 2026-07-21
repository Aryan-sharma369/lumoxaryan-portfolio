/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Maximize2, X, ChevronLeft, ChevronRight, Info, Eye } from 'lucide-react';
import { PHOTOGRAPHS, resolveAsset } from '../data';
import { Photograph } from '../types';
import ProgressiveImage from './ProgressiveImage';
import { isSupabaseConfigured, fetchPhotosFromSupabase } from '../lib/supabaseClient';

export default function Gallery() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);
  const [showExif, setShowExif] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);

  // Dynamic photos list that supports user modification via the admin console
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

  // Fetch directly from Supabase database on mount for maximum robustness
  useEffect(() => {
    if (isSupabaseConfigured) {
      fetchPhotosFromSupabase()
        .then(data => {
          if (data && data.length > 0) {
            setPhotosList(data);
            localStorage.setItem('lumox_photographs', JSON.stringify(data));
          }
        })
        .catch(err => {
          console.error('Gallery failed to fetch from Supabase:', err);
        });
    }
  }, []);

  // Listen to storage changes for seamless real-time site updates
  useEffect(() => {
    const handleStorageChange = () => {
      const local = localStorage.getItem('lumox_photographs');
      if (local) {
        try {
          const parsed = JSON.parse(local) as Photograph[];
          setPhotosList(parsed.map(photo => ({
            ...photo,
            src: resolveAsset(photo.src)
          })));
        } catch (e) {
          // fallback
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Filtered photos - only show published photos on public facing gallery
  const filteredPhotos = photosList.filter((photo) => {
    // Treat as published if no status is specified
    const isPublished = !photo.status || photo.status === 'published';
    if (!isPublished) return false;

    if (selectedCategory === 'all') return true;
    return photo.category?.toLowerCase() === selectedCategory.toLowerCase();
  });

  const [visibleCount, setVisibleCount] = useState(6);

  // Reset visible count when category changes to optimize initial load
  useEffect(() => {
    setVisibleCount(6);
  }, [selectedCategory]);

  // Use an IntersectionObserver to automatically load more images when scroll sentinel enters viewport
  useEffect(() => {
    const sentinel = document.getElementById('gallery-sentinel');
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (first.isIntersecting) {
          setVisibleCount((prev) => prev + 6);
        }
      },
      { rootMargin: '150px' }
    );

    observer.observe(sentinel);
    return () => {
      observer.disconnect();
    };
  }, [filteredPhotos.length, visibleCount]);

  const displayedPhotos = filteredPhotos.slice(0, visibleCount);

  // Lightbox handlers
  const handleOpenLightbox = (photoId: string) => {
    const idx = photosList.findIndex((p) => p.id === photoId);
    if (idx !== -1) {
      setActivePhotoIndex(idx);
      setIsZoomed(false);
    }
  };

  const handleCloseLightbox = useCallback(() => {
    setActivePhotoIndex(null);
    setIsZoomed(false);
  }, []);

  const handlePrev = useCallback(() => {
    if (activePhotoIndex === null) return;
    setIsZoomed(false);
    setActivePhotoIndex((prev) => {
      if (prev === null) return null;
      let targetIdx = prev - 1;
      while (targetIdx >= 0) {
        const photo = photosList[targetIdx];
        const isMatch = selectedCategory === 'all' || photo.category === selectedCategory;
        if (isMatch) return targetIdx;
        targetIdx--;
      }
      return prev;
    });
  }, [activePhotoIndex, selectedCategory, photosList]);

  const handleNext = useCallback(() => {
    if (activePhotoIndex === null) return;
    setIsZoomed(false);
    setActivePhotoIndex((prev) => {
      if (prev === null) return null;
      let targetIdx = prev + 1;
      while (targetIdx < photosList.length) {
        const photo = photosList[targetIdx];
        const isMatch = selectedCategory === 'all' || photo.category === selectedCategory;
        if (isMatch) return targetIdx;
        targetIdx++;
      }
      return prev;
    });
  }, [activePhotoIndex, selectedCategory, photosList]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activePhotoIndex === null) return;
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'Escape') handleCloseLightbox();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activePhotoIndex, handleNext, handlePrev, handleCloseLightbox]);

  const currentPhoto = activePhotoIndex !== null ? photosList[activePhotoIndex] : null;

  return (
    <section id="portfolio" className="relative py-24 bg-neutral-950 px-6 sm:px-12 border-t border-neutral-900">
      <div className="max-w-7xl mx-auto">
        
        {/* Category Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
          <div className="space-y-4">
            <span className="text-xs font-mono uppercase tracking-[0.3em] text-amber-500">
              Curated Portfolio
            </span>
            <h2
              id="gallery-section-title"
              className="text-3xl sm:text-5xl font-serif text-white tracking-tight"
            >
              Selected Work
            </h2>
          </div>

          {/* Categories Filter Selector */}
          <div className="flex flex-wrap gap-2 sm:gap-3 border-b border-neutral-900 pb-4 md:pb-0 md:border-0 overflow-x-auto scrollbar-none">
            {[
              { id: 'all', label: 'All' },
              { id: 'documentary', label: 'Documentary' },
              { id: 'street', label: 'Street' },
              { id: 'portrait', label: 'Portrait' },
              { id: 'landscape', label: 'Landscape' },
              { id: 'wildlife', label: 'Wildlife' },
              { id: 'travel', label: 'Travel' },
              { id: 'other', label: 'Other' },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 text-xs font-mono uppercase tracking-widest rounded-full border transition-all duration-300 ${
                  selectedCategory === cat.id
                    ? 'bg-amber-500 border-amber-500 text-neutral-950 font-semibold'
                    : 'border-neutral-800 text-neutral-400 hover:border-neutral-700 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Masonry Layout Container */}
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 [column-fill:_balance] w-full">
          <AnimatePresence mode="popLayout">
            {displayedPhotos.map((photo, index) => (
              <motion.div
                key={photo.id}
                className="break-inside-avoid mb-6 relative group overflow-hidden bg-neutral-900 rounded-xl border border-neutral-900/40 cursor-pointer shadow-lg"
                onClick={() => handleOpenLightbox(photo.id)}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                exit={{ opacity: 0, scale: 0.95 }}
                whileHover={{ y: -6 }}
                transition={{ 
                  duration: 0.7, 
                  ease: [0.16, 1, 0.3, 1],
                  delay: (index % 3) * 0.08
                }}
              >
                {/* Photo Image with Lazy Loading */}
                <ProgressiveImage
                  src={photo.src}
                  alt={photo.alt}
                  aspectRatio={photo.category?.toLowerCase() === 'portrait' ? 'aspect-[3/4]' : 'aspect-[3/2]'}
                  focusPoint={photo.focusPoint || 'center'}
                  className="transition-transform duration-700 ease-out group-hover:scale-105"
                />

                {/* Delicate Watermark Overlay */}
                <div className="absolute top-3 right-3 bg-neutral-950/80 backdrop-blur-sm border border-white/5 py-1 px-2.5 rounded text-[9px] font-mono text-neutral-400 uppercase tracking-widest opacity-80 group-hover:opacity-100 transition-opacity">
                  {photo.watermarkText || 'LUMOXARYAN'}
                </div>

                {/* Bottom Title Scrim Reveal - Persistent on mobile/tablet, elegant hover scrim on large screens */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-neutral-950 via-neutral-950/90 to-transparent p-6 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-all duration-300 flex flex-col justify-end min-h-[40%]">
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-amber-500">
                      {photo.category} • {photo.location}
                    </span>
                    <h3 className="text-white font-serif text-lg leading-tight flex items-center justify-between">
                      <span>{photo.title}</span>
                      <Maximize2 className="w-4 h-4 text-neutral-400 stroke-[1.5]" />
                    </h3>
                    <p className="text-neutral-400 text-xs line-clamp-2 leading-relaxed">
                      {photo.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Intersection Sentinel for batch lazy loading */}
        {visibleCount < filteredPhotos.length && (
          <div 
            id="gallery-sentinel" 
            className="w-full pt-16 pb-8 flex flex-col items-center justify-center gap-3"
          >
            <div className="relative w-8 h-8 flex items-center justify-center">
              <div className="absolute inset-0 border-2 border-amber-500/10 rounded-full" />
              <div className="absolute inset-0 border-2 border-transparent border-t-amber-500 rounded-full animate-spin" />
            </div>
            <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-[0.2em] animate-pulse">
              Loading Masterpieces...
            </span>
          </div>
        )}

      </div>

      {/* LUXURY LIGHTBOX DIALOG */}
      <AnimatePresence>
        {currentPhoto && (
          <motion.div
            id="lightbox-backdrop"
            className="fixed inset-0 bg-neutral-950 z-50 flex flex-col justify-between"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* TOP BAR Controls */}
            <div className="p-6 border-b border-white/5 flex justify-between items-center z-10 bg-neutral-950/80 backdrop-blur-md">
              <div className="flex flex-col">
                <span className="text-xs font-mono uppercase tracking-widest text-amber-500">
                  {currentPhoto.category} Series
                </span>
                <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest">
                  {currentPhoto.location} • {currentPhoto.date}
                </span>
              </div>

              {/* Toolbar */}
              <div className="flex items-center gap-3">
                {/* Technical EXIF toggler */}
                <button
                  onClick={() => setShowExif(!showExif)}
                  className={`p-2.5 rounded-full border transition-all flex items-center gap-2 text-xs font-mono ${
                    showExif
                      ? 'border-amber-500/55 bg-amber-500/10 text-amber-500'
                      : 'border-white/5 bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white'
                  }`}
                  title="Toggle Camera EXIF Settings"
                >
                  <Info className="w-4.5 h-4.5" />
                  <span className="hidden sm:inline">EXIF Info</span>
                </button>

                {/* Zoom Toggler */}
                <button
                  onClick={() => setIsZoomed(!isZoomed)}
                  className={`p-2.5 rounded-full border border-white/5 bg-white/5 hover:bg-white/10 text-xs font-mono hidden sm:flex items-center gap-2 ${
                    isZoomed ? 'text-amber-500 border-amber-500/30' : 'text-neutral-400'
                  }`}
                >
                  <Maximize2 className="w-4.5 h-4.5" />
                  <span>{isZoomed ? 'Actual Size' : 'Fit Canvas'}</span>
                </button>

                {/* Close Button */}
                <button
                  onClick={handleCloseLightbox}
                  className="p-2.5 rounded-full border border-white/10 bg-white/5 hover:bg-white/15 text-white transition-all ml-2"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* LIGHTBOX STAGE WITH PREV / NEXT NAV */}
            <div className="relative flex-1 flex items-center justify-center overflow-hidden p-4 sm:p-8">
              
              {/* Left Navigation control */}
              <button
                onClick={handlePrev}
                className="absolute left-4 sm:left-8 w-12 h-12 rounded-full border border-white/5 bg-neutral-950/60 backdrop-blur-sm flex items-center justify-center text-neutral-400 hover:text-white hover:border-white/20 transition-all z-20"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              {/* Main Image Stage */}
              <div
                className={`relative max-w-full max-h-full flex items-center justify-center transition-all duration-300 ${
                  isZoomed ? 'scale-125 overflow-auto cursor-zoom-out' : 'cursor-zoom-in'
                }`}
                onClick={() => setIsZoomed(!isZoomed)}
              >
                <motion.img
                  key={currentPhoto.id}
                  src={currentPhoto.src}
                  alt={currentPhoto.alt}
                  className="max-w-[85vw] max-h-[70vh] sm:max-h-[75vh] object-contain rounded border border-white/5 shadow-2xl"
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.3 }}
                  referrerPolicy="no-referrer"
                />

                {/* Permanent Lightbox watermark overlays for protection */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-black/60 rounded text-[9px] sm:text-xs font-serif italic tracking-widest text-neutral-500 border border-white/5 select-none pointer-events-none">
                  LUMOXARYAN Photography © Protected Work
                </div>
              </div>

              {/* Right Navigation control */}
              <button
                onClick={handleNext}
                className="absolute right-4 sm:right-8 w-12 h-12 rounded-full border border-white/5 bg-neutral-950/60 backdrop-blur-sm flex items-center justify-center text-neutral-400 hover:text-white hover:border-white/20 transition-all z-20"
              >
                <ChevronRight className="w-6 h-6" />
              </button>

              {/* SLIDE OUT EXIF SIDEBAR PANEL */}
              <AnimatePresence>
                {showExif && (
                  <motion.div
                    id="exif-sidebar"
                    className="absolute right-0 top-0 bottom-0 w-80 bg-neutral-950/95 backdrop-blur-md border-l border-white/5 p-8 flex flex-col justify-between z-30"
                    initial={{ x: 320 }}
                    animate={{ x: 0 }}
                    exit={{ x: 320 }}
                    transition={{ type: 'tween', duration: 0.3 }}
                  >
                    <div className="space-y-8">
                      <div className="flex justify-between items-center border-b border-white/5 pb-4">
                        <h4 className="font-serif text-lg text-white">Metadata Reader</h4>
                        <button
                          onClick={() => setShowExif(false)}
                          className="text-neutral-500 hover:text-white"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Technical Specs */}
                      <div className="space-y-6">
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">Camera Body</span>
                          <p className="text-sm font-mono text-neutral-200">{currentPhoto.exif.camera}</p>
                        </div>
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">Optics / Lens</span>
                          <p className="text-sm font-mono text-neutral-200">{currentPhoto.exif.lens}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                             <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">Aperture</span>
                             <p className="text-sm font-mono text-neutral-200">{currentPhoto.exif.aperture}</p>
                          </div>
                          <div className="space-y-1.5">
                             <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">Shutter Speed</span>
                             <p className="text-sm font-mono text-neutral-200">{currentPhoto.exif.shutter}</p>
                          </div>
                          <div className="space-y-1.5">
                             <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">ISO</span>
                             <p className="text-sm font-mono text-neutral-200">{currentPhoto.exif.iso}</p>
                          </div>
                          <div className="space-y-1.5">
                             <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">Focal Length</span>
                             <p className="text-sm font-mono text-neutral-200">{currentPhoto.exif.focalLength}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Protection and Licensing Note */}
                    <div className="p-4 bg-neutral-900 border border-neutral-800 rounded text-[10px] text-neutral-400 space-y-2">
                      <p className="font-semibold text-white uppercase tracking-wider flex items-center gap-1.5">
                        <Eye className="w-3.5 h-3.5 text-amber-500" /> Print & Licensing Rights
                      </p>
                      <p className="leading-relaxed">
                        This work is available for limited-edition museum prints and commercial editorial licensing. Contact directly for catalog numbers.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* LIGHTBOX LOWER SCROLL DESCRIPTION */}
            <div className="p-6 border-t border-white/5 bg-neutral-950/80 backdrop-blur-md z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="max-w-3xl space-y-1">
                <h3 className="text-white font-serif text-xl">{currentPhoto.title}</h3>
                <p className="text-neutral-400 text-sm font-light leading-relaxed">
                  {currentPhoto.description}
                </p>
              </div>

              {/* Status Indicator */}
              <div className="text-neutral-500 font-mono text-xs uppercase tracking-widest flex items-center gap-2 self-start md:self-auto">
                <span>INDEX</span>
                <span className="text-white font-semibold">
                  {String(activePhotoIndex + 1).padStart(2, '0')}
                </span>
                <span>/</span>
                <span>{String(PHOTOGRAPHS.length).padStart(2, '0')}</span>
              </div>
            </div>

          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
