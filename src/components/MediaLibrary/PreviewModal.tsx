/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Camera, Compass, Calendar, Info, 
  ChevronLeft, ChevronRight, MapPin, Shield, FileText
} from 'lucide-react';
import { Photograph } from '../../types';

interface PreviewModalProps {
  photos: Photograph[];
  currentIndex: number;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

export default function PreviewModal({ photos, currentIndex, onClose, onNavigate }: PreviewModalProps) {
  const [showMetadata, setShowMetadata] = useState(true);
  const currentPhoto = photos[currentIndex];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, photos]);

  if (!currentPhoto) return null;

  const handleNext = () => {
    const nextIdx = (currentIndex + 1) % photos.length;
    onNavigate(nextIdx);
  };

  const handlePrev = () => {
    const prevIdx = (currentIndex - 1 + photos.length) % photos.length;
    onNavigate(prevIdx);
  };

  // Derive simulated high-end camera megapixels based on sensor types
  const getMegapixels = () => {
    const cameraName = currentPhoto.exif?.camera?.toLowerCase() || '';
    if (cameraName.includes('m11') || cameraName.includes('q3')) return '60.3 MP';
    if (cameraName.includes('m10-r') || cameraName.includes('sl2')) return '47.3 MP';
    if (cameraName.includes('sony alpha 7r') || cameraName.includes('a7r')) return '61.0 MP';
    if (cameraName.includes('fujifilm gfx') || cameraName.includes('gfx')) return '102.0 MP';
    return '45.4 MP'; // Standard default resolution
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col justify-between overflow-hidden select-none">
      
      {/* 1. CINEMATIC TOP NAVBAR */}
      <header className="absolute top-0 inset-x-0 h-16 bg-gradient-to-b from-black/90 to-transparent flex items-center justify-between px-6 z-10">
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-mono uppercase text-amber-500 tracking-[0.2em] border border-amber-500/30 px-2.5 py-1 rounded bg-amber-500/5 font-semibold">
            Cinema Lightbox
          </span>
          <span className="text-xs font-mono text-neutral-400">
            {currentIndex + 1} of {photos.length}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowMetadata(!showMetadata)}
            className={`p-2 rounded border text-xs font-mono uppercase tracking-wider flex items-center gap-1.5 transition-colors ${
              showMetadata 
                ? 'border-amber-500 text-amber-500 bg-amber-500/5 font-bold' 
                : 'border-neutral-800 text-neutral-400 hover:text-white'
            }`}
          >
            <Info className="w-4 h-4" />
            <span className="hidden sm:inline">{showMetadata ? 'Hide Specs' : 'Inspect Specs'}</span>
          </button>

          <button
            onClick={onClose}
            className="p-2 rounded border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* 2. MAIN VIEWER SECTION WITH PERSISTENT NAVIGATION */}
      <div className="relative flex-1 flex items-center justify-center p-4 bg-[#050505]">
        
        {/* PREV BUTTON */}
        <button
          onClick={handlePrev}
          className="absolute left-6 p-3 rounded-full bg-neutral-900/60 border border-neutral-800 text-neutral-400 hover:text-amber-500 hover:border-amber-500 transition-all z-10"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* HIGH-RES CINEMATIC CANVAS */}
        <div className="relative max-w-[85%] max-h-[75vh] flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPhoto.id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="relative max-w-full max-h-[75vh] rounded overflow-hidden shadow-2xl border border-neutral-900"
            >
              <img
                src={currentPhoto.src || undefined}
                alt={currentPhoto.alt || currentPhoto.title}
                className="max-w-full max-h-[75vh] object-contain pointer-events-none"
              />

              {/* OPTIONAL WATERMARK EMBED */}
              {currentPhoto.watermarkEnabled && (
                <div className="absolute bottom-6 right-6 px-4 py-2 bg-black/60 backdrop-blur-md rounded border border-white/5 text-[9px] font-mono tracking-widest text-neutral-400 pointer-events-none uppercase">
                  {currentPhoto.copyright || 'Aryan Sharma Photography © 2026'}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* NEXT BUTTON */}
        <button
          onClick={handleNext}
          className="absolute right-6 p-3 rounded-full bg-neutral-900/60 border border-neutral-800 text-neutral-400 hover:text-amber-500 hover:border-amber-500 transition-all z-10"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

      </div>

      {/* 3. COLLAPSIBLE BOTTOM SPEC BAR */}
      <AnimatePresence>
        {showMetadata && (
          <motion.div
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 240 }}
            className="w-full bg-[#0a0a0a]/95 border-t border-neutral-900/90 backdrop-blur-md p-5 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-6 z-10"
          >
            {/* COLUMN 1: ARTISTIC SYNOPSIS & SUBTITLE */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-serif text-white text-base font-semibold leading-tight">{currentPhoto.title}</h3>
                <span className="px-2 py-0.5 rounded text-[8px] font-mono uppercase bg-amber-500 text-neutral-950 font-bold">
                  {currentPhoto.category}
                </span>
              </div>
              {currentPhoto.subtitle && (
                <p className="text-[11px] font-mono text-amber-500/80 tracking-wide">
                  {currentPhoto.subtitle}
                </p>
              )}
              <p className="text-xs text-neutral-400 leading-relaxed max-w-md pt-1 font-sans">
                {currentPhoto.description || 'No artistic backstory narrative recorded for this shoot.'}
              </p>
            </div>

            {/* COLUMN 2: TECHNICAL RAW EXIF DETAILS */}
            <div className="border-t md:border-t-0 md:border-x border-neutral-900 md:px-6 flex flex-col justify-center space-y-2.5">
              <span className="text-[10px] font-mono text-amber-500 uppercase tracking-widest flex items-center gap-1.5 font-bold">
                <Camera className="w-4 h-4 stroke-[1.5]" /> RAW EXIF CAPTURE DATA
              </span>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs font-mono text-neutral-300">
                <div className="flex justify-between border-b border-neutral-900/60 py-1">
                  <span className="text-neutral-500 text-[10px] uppercase">Camera</span>
                  <span className="truncate max-w-[120px]" title={currentPhoto.exif?.camera}>{currentPhoto.exif?.camera?.replace('Corporation', '').replace('Camera', '').trim() || 'Leica M11'}</span>
                </div>
                <div className="flex justify-between border-b border-neutral-900/60 py-1">
                  <span className="text-neutral-500 text-[10px] uppercase">Lens</span>
                  <span className="truncate max-w-[120px]" title={currentPhoto.exif?.lens}>{currentPhoto.exif?.lens?.split('f/')[0].trim() || '35mm Summilux'}</span>
                </div>
                <div className="flex justify-between border-b border-neutral-900/60 py-1">
                  <span className="text-neutral-500 text-[10px] uppercase">Exposure</span>
                  <span>{currentPhoto.exif?.shutter || '1/250s'} at {currentPhoto.exif?.aperture || 'f/2.0'}</span>
                </div>
                <div className="flex justify-between border-b border-neutral-900/60 py-1">
                  <span className="text-neutral-500 text-[10px] uppercase">ISO & Focal</span>
                  <span>{currentPhoto.exif?.iso ? `ISO ${currentPhoto.exif.iso}` : 'ISO 200'} • {currentPhoto.exif?.focalLength || '35mm'}</span>
                </div>
                <div className="flex justify-between border-b border-neutral-900/60 py-1 col-span-2">
                  <span className="text-neutral-500 text-[10px] uppercase">Filename</span>
                  <span className="truncate max-w-[200px] text-neutral-400">{currentPhoto.filename || 'DSC_0000.NEF'}</span>
                </div>
              </div>
            </div>

            {/* COLUMN 3: TAXONOMY, GEOTAGS & FILE SPECS */}
            <div className="flex flex-col justify-between space-y-3">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono text-neutral-300">
                  <MapPin className="w-3.5 h-3.5 text-amber-500/70" />
                  <span>{currentPhoto.location || `${currentPhoto.city || 'Varanasi'}, ${currentPhoto.country || 'India'}`}</span>
                </div>
                {currentPhoto.gps && (
                  <div className="text-[10px] font-mono text-neutral-500 flex items-center gap-1.5 pl-5">
                    <Compass className="w-3 h-3 animate-spin text-amber-500/30" />
                    <span>GPS Coordinates: {currentPhoto.gps}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-xs font-mono text-neutral-300">
                  <Calendar className="w-3.5 h-3.5 text-neutral-500" />
                  <span>{currentPhoto.date || 'April 2026'}</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-mono text-neutral-300">
                  <FileText className="w-3.5 h-3.5 text-neutral-500" />
                  <span>File Specs: {getMegapixels()} ({currentPhoto.imageSize || '1.8 MB'})</span>
                </div>
              </div>

              {/* COPYRIGHT SHIELD INFO */}
              <div className="pt-2 border-t border-neutral-900/80 flex flex-col gap-1.5">
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-neutral-400">
                  <Shield className="w-3 h-3 text-neutral-500" />
                  <span className="truncate" title={currentPhoto.copyright}>{currentPhoto.copyright || 'Aryan Sharma Photography © 2026'}</span>
                </div>

                {/* TAGS & COLLECTIONS BADGES */}
                <div className="flex flex-wrap gap-1">
                  {currentPhoto.collections && currentPhoto.collections.map(c => (
                    <span key={c} className="text-[8px] font-mono uppercase bg-neutral-900 px-1.5 py-0.5 rounded text-neutral-400 border border-neutral-800">
                      📁 {c}
                    </span>
                  ))}
                  {currentPhoto.tags && currentPhoto.tags.map(t => (
                    <span key={t} className="text-[8px] font-mono bg-neutral-900/50 px-1.5 py-0.5 rounded text-amber-500/70">
                      #{t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
