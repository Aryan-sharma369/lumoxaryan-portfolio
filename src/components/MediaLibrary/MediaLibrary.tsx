/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Image, ArrowUpDown, CheckCircle2, Database, AlertTriangle, Copy, Check, ChevronDown, ChevronUp 
} from 'lucide-react';
import { useMedia, MediaProvider } from './MediaContext';
import StatsBar from './StatsBar';
import UploadZone from './UploadZone';
import PhotoFilters from './PhotoFilters';
import PhotoCard from './PhotoCard';
import EditPhotoModal from './EditPhotoModal';
import PreviewModal from './PreviewModal';
import DeleteModal from './DeleteModal';
import BulkToolbar from './BulkToolbar';
import { Photograph } from '../../types';

export default function MediaLibrary() {
  return (
    <MediaProvider>
      <MediaLibraryContent />
    </MediaProvider>
  );
}

function MediaLibraryContent() {
  const { 
    filteredPhotos,
    photos, 
    selectedIds, 
    setSelectedIds,
    sortBy, 
    setSortBy,
    deletePhoto,
    bulkDelete,
    replaceImage,
    reorderPhotos,
    isSupabaseConnected,
    supabaseError
  } = useMedia();

  // Dialog and panel states
  const [editingPhotoId, setEditingPhotoId] = useState<string | null>(null);
  const [previewPhotoIndex, setPreviewPhotoIndex] = useState<number | null>(null);
  const [deletingPhoto, setDeletingPhoto] = useState<Photograph | null>(null);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);

  // Drag and drop states
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  // Hidden file input for single image replacement
  const replaceInputRef = useRef<HTMLInputElement>(null);
  const [replacingPhotoId, setReplacingPhotoId] = useState<string | null>(null);
  const [replacementToast, setReplacementToast] = useState(false);

  const sortOptions = [
    { label: 'Newest Uploads', value: 'newest' },
    { label: 'Oldest Uploads', value: 'oldest' },
    { label: 'Recently Edited', value: 'recently_edited' },
    { label: 'Alphabetical A-Z', value: 'alpha' },
    { label: 'Featured First', value: 'featured' },
    { label: 'Most Viewed', value: 'views' },
    { label: 'Manual Sequence order', value: 'manual' },
  ];

  // Handle drag reordering
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    setDragOverIndex(index);
  };

  const handleDragEnd = () => {
    if (draggedIndex !== null && dragOverIndex !== null && draggedIndex !== dragOverIndex) {
      reorderPhotos(draggedIndex, dragOverIndex);
    }
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  // Replace Workflow Handlers
  const handleOpenReplace = (photoId: string) => {
    setReplacingPhotoId(photoId);
    replaceInputRef.current?.click();
  };

  const handleReplaceFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && replacingPhotoId) {
      try {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
          const img = window.Image ? new window.Image() : document.createElement('img');
          img.src = event.target?.result as string;
          img.onload = () => {
            const canvas = document.createElement('canvas');
            let width = img.width;
            let height = img.height;
            const max_size = 1400;

            if (width > height) {
              if (width > max_size) {
                height *= max_size / width;
                width = max_size;
              }
            } else {
              if (height > max_size) {
                width *= max_size / height;
                height = max_size;
              }
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx?.drawImage(img, 0, 0, width, height);

            const compressedBase64 = canvas.toDataURL('image/jpeg', 0.82);
            const sizeInBytes = Math.round((compressedBase64.length * 3) / 4);
            const sizeStr = sizeInBytes > 1024 * 1024 
              ? `${(sizeInBytes / (1024 * 1024)).toFixed(1)} MB` 
              : `${(sizeInBytes / 1024).toFixed(0)} KB`;

            replaceImage(replacingPhotoId, compressedBase64, sizeStr);
            setReplacingPhotoId(null);
            
            // Show dynamic success toast
            setReplacementToast(true);
            setTimeout(() => setReplacementToast(false), 3000);
          };
        };
      } catch (err) {
        console.error('Failed replacing image file', err);
      }
    }
  };

  // Bulk selection toggles
  const handleSelectAll = () => {
    if (selectedIds.length === filteredPhotos.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredPhotos.map(p => p.id));
    }
  };

  const handleToggleSelectPhoto = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-6 sm:space-y-8 relative">

      {/* REPLACEMENT SUCCESS TOAST */}
      <AnimatePresence>
        {replacementToast && (
          <motion.div 
            initial={{ opacity: 0, y: -20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -20, x: '-50%' }}
            className="fixed top-6 left-1/2 z-50 flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#0d0d0d] border border-amber-500 shadow-2xl text-xs font-mono uppercase tracking-widest text-amber-500"
          >
            <CheckCircle2 className="w-4 h-4 text-amber-500" />
            <span>Image asset replaced instantly!</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HIDDEN INPUT FOR FILE REPLACEMENT */}
      <input 
        ref={replaceInputRef}
        type="file"
        accept="image/jpeg, image/jpg, image/png, image/webp"
        onChange={handleReplaceFileChange}
        className="hidden"
      />

      {/* 1. MEDIA LIBRARY STATISTICS OVERVIEW */}
      <StatsBar />

      {/* SUPABASE DIAGNOSTIC & RLS TROUBLESHOOTER */}
      <SupabaseTroubleshooter />

      {/* 2. DRAG & DROP MEDIA UPLOAD ZONE */}
      <UploadZone />

      {/* 3. SEARCH & ADVANCED FILTERS PANEL */}
      <PhotoFilters />

      {/* 4. PHOTO SORTING & SELECTION HEADER */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between border-b border-neutral-900 pb-3">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <h3 className="text-xs font-mono text-neutral-400 uppercase tracking-widest">
            Media Asset Grid ({filteredPhotos.length} displayed / {photos.length} total)
          </h3>
          {sortBy === 'manual' && (
            <span className="text-[9px] font-mono text-amber-500/80 px-2 py-0.5 rounded bg-amber-500/5 border border-amber-500/10">
              Drag-to-Order Active
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5 justify-end w-full sm:w-auto shrink-0">
          <div className="flex items-center gap-2 border border-neutral-900 bg-neutral-950/40 p-1.5 rounded-lg">
            <span className="text-[9px] font-mono text-neutral-500 uppercase tracking-wider flex items-center gap-1">
              <ArrowUpDown className="w-3 h-3 text-neutral-600" /> Sort
            </span>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className="bg-neutral-900 border border-neutral-800 rounded px-2.5 py-1 text-[11px] text-neutral-300 focus:border-amber-500 focus:outline-none transition-colors uppercase tracking-wider font-mono cursor-pointer"
            >
              {sortOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          {filteredPhotos.length > 0 && (
            <button
              onClick={handleSelectAll}
              className="px-3 py-2 rounded border border-neutral-800 bg-neutral-950/20 text-neutral-400 hover:text-white hover:border-neutral-700 text-[10px] font-mono uppercase tracking-wider transition-colors"
            >
              {selectedIds.length === filteredPhotos.length ? 'Clear Selection' : 'Select Displayed'}
            </button>
          )}
        </div>
      </div>

      {/* 5. PHOTO GALLERIES CONTAINER */}
      {filteredPhotos.length === 0 ? (
        <div className="py-20 text-center rounded-xl bg-neutral-900/10 border border-dashed border-neutral-900/60 space-y-4">
          <Image className="w-10 h-10 text-neutral-700 mx-auto stroke-[1.2]" />
          <div className="space-y-1">
            <p className="text-sm font-serif text-neutral-400">No Photographic Assets Found</p>
            <p className="text-xs text-neutral-600 max-w-md mx-auto leading-relaxed">
              No photographs matched your filter queries or search tags. Try clearing advanced filters or dragging new RAW/JPEG negatives onto the drop zone.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPhotos.map((photo, index) => (
            <PhotoCard
              key={photo.id}
              photo={photo}
              index={index}
              isSelected={selectedIds.includes(photo.id)}
              onToggleSelect={() => handleToggleSelectPhoto(photo.id)}
              onEdit={() => setEditingPhotoId(photo.id)}
              onReplaceClick={() => handleOpenReplace(photo.id)}
              onDeleteClick={() => setDeletingPhoto(photo)}
              onPreviewClick={() => setPreviewPhotoIndex(index)}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDragEnd={handleDragEnd}
              isDraggingOver={dragOverIndex === index}
            />
          ))}
        </div>
      )}

      {/* 6. SLIDING BULK ACTIONS DRAWER */}
      <BulkToolbar onBulkDeleteClick={() => setIsBulkDeleteOpen(true)} />

      {/* 7. DIALOG PORTALS */}
      <AnimatePresence>
        
        {/* A. EDIT METADATA SIDE DRAWER */}
        {editingPhotoId && (
          <EditPhotoModal 
            photoId={editingPhotoId} 
            onClose={() => setEditingPhotoId(null)} 
          />
        )}

        {/* B. FULLSCREEN PREVIEW VIEWER & LIGHTBOX */}
        {previewPhotoIndex !== null && (
          <PreviewModal 
            photos={filteredPhotos}
            currentIndex={previewPhotoIndex}
            onClose={() => setPreviewPhotoIndex(null)}
            onNavigate={(index) => setPreviewPhotoIndex(index)}
          />
        )}

        {/* C. SINGLE PHOTO PERMANENT DELETE CONCENT */}
        {deletingPhoto && (
          <DeleteModal
            isOpen={!!deletingPhoto}
            onClose={() => setDeletingPhoto(null)}
            onConfirm={() => deletePhoto(deletingPhoto.id)}
            photoTitle={deletingPhoto.title}
          />
        )}

        {/* D. BULK BATCH DELETE CONCENT */}
        {isBulkDeleteOpen && (
          <DeleteModal
            isOpen={isBulkDeleteOpen}
            onClose={() => setIsBulkDeleteOpen(false)}
            onConfirm={bulkDelete}
            isBulk
            count={selectedIds.length}
          />
        )}

      </AnimatePresence>

    </div>
  );
}

const SUPABASE_SETUP_SQL = `-- CRITICAL: If you are seeing "invalid input syntax for type uuid" or schema issues,
-- running this script will drop the old tables with the incorrect 'uuid' types 
-- and recreate them with the correct 'text' keys required by the app.
DROP TABLE IF EXISTS public.photos CASCADE;
DROP TABLE IF EXISTS public.settings CASCADE;

-- 1. Create the photos table
CREATE TABLE public.photos (
    id TEXT PRIMARY KEY,
    title TEXT,
    category TEXT,
    location TEXT,
    description TEXT,
    date TEXT,
    featured BOOLEAN DEFAULT false,
    alt_text TEXT,
    camera TEXT,
    lens TEXT,
    shutter TEXT,
    aperture TEXT,
    iso INTEGER,
    focal_length TEXT,
    tags TEXT,
    collections TEXT,
    image_url TEXT,
    image_size TEXT,
    upload_date TEXT,
    status TEXT,
    copyright TEXT,
    watermark_enabled BOOLEAN DEFAULT false,
    views INTEGER DEFAULT 0,
    subtitle TEXT,
    country TEXT,
    city TEXT,
    rating INTEGER DEFAULT 3,
    favorite BOOLEAN DEFAULT false,
    last_edited TEXT,
    filename TEXT,
    exif TEXT,
    focus_point TEXT DEFAULT 'center',
    crop_x NUMERIC DEFAULT 0.0,
    crop_y NUMERIC DEFAULT 0.0,
    crop_scale NUMERIC DEFAULT 1.0,
    brightness INTEGER DEFAULT 100,
    contrast INTEGER DEFAULT 100,
    overlay_opacity NUMERIC DEFAULT 0.0,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Create the settings table
CREATE TABLE public.settings (
    key TEXT PRIMARY KEY,
    value TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Enable row-level security (RLS) on tables
ALTER TABLE public.photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

-- 4. Create permissive policies so the portfolio remains fully editable
DROP POLICY IF EXISTS "Allow public read of photos" ON public.photos;
CREATE POLICY "Allow public read of photos" ON public.photos FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Allow public insert of photos" ON public.photos;
CREATE POLICY "Allow public insert of photos" ON public.photos FOR INSERT TO public WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update of photos" ON public.photos;
CREATE POLICY "Allow public update of photos" ON public.photos FOR UPDATE TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public delete of photos" ON public.photos;
CREATE POLICY "Allow public delete of photos" ON public.photos FOR DELETE TO public USING (true);

DROP POLICY IF EXISTS "Allow public read of settings" ON public.settings;
CREATE POLICY "Allow public read of settings" ON public.settings FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Allow public write of settings" ON public.settings;
CREATE POLICY "Allow public write of settings" ON public.settings FOR ALL TO public USING (true) WITH CHECK (true);

-- OPTIONAL BULLETPROOF FALLBACK: If policies are blocked, you can disable RLS completely:
-- ALTER TABLE public.photos DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.settings DISABLE ROW LEVEL SECURITY;

-- 5. Storage Bucket Setup: Create public 'photos' bucket if not exists
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('photos', 'photos', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/jpg'])
ON CONFLICT (id) DO UPDATE SET public = true;

-- 6. Setup storage object access policies
DROP POLICY IF EXISTS "Allow public select on photos bucket" ON storage.objects;
CREATE POLICY "Allow public select on photos bucket" ON storage.objects FOR SELECT TO public USING (bucket_id = 'photos');

DROP POLICY IF EXISTS "Allow public insert on photos bucket" ON storage.objects;
CREATE POLICY "Allow public insert on photos bucket" ON storage.objects FOR INSERT TO public WITH CHECK (bucket_id = 'photos');

DROP POLICY IF EXISTS "Allow public update on photos bucket" ON storage.objects;
CREATE POLICY "Allow public update on photos bucket" ON storage.objects FOR UPDATE TO public USING (bucket_id = 'photos') WITH CHECK (bucket_id = 'photos');

DROP POLICY IF EXISTS "Allow public delete on photos bucket" ON storage.objects;
CREATE POLICY "Allow public delete on photos bucket" ON storage.objects FOR DELETE TO public USING (bucket_id = 'photos');`;

const SUPABASE_UPGRADE_SQL = `-- SAFE UPGRADE MIGRATION (RECOMMENDED - PRESERVES EXISTING PHOTOS)
-- This script safely adds the new image editor adjustments, crop, and layout columns to your existing photos table
-- without dropping the table or losing any of your existing uploaded photos!

-- 1. Focus & Layout Columns safely added if not exists
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS focus_point TEXT DEFAULT 'center';
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS featured BOOLEAN DEFAULT false;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS hidden BOOLEAN DEFAULT false;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS archived BOOLEAN DEFAULT false;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS hero BOOLEAN DEFAULT false;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS brightness INTEGER DEFAULT 100;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS contrast INTEGER DEFAULT 100;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS overlay_opacity NUMERIC DEFAULT 0.0;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS crop_x NUMERIC DEFAULT 0.0;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS crop_y NUMERIC DEFAULT 0.0;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS crop_scale NUMERIC DEFAULT 1.0;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- 2. Ensure settings table exists safely
CREATE TABLE IF NOT EXISTS public.settings (
    key TEXT PRIMARY KEY,
    value TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Enable RLS safely
ALTER TABLE public.photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

-- 4. Recreate/ensure permissive policies so portfolio remains fully editable
DROP POLICY IF EXISTS "Allow public read of photos" ON public.photos;
CREATE POLICY "Allow public read of photos" ON public.photos FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Allow public insert of photos" ON public.photos;
CREATE POLICY "Allow public insert of photos" ON public.photos FOR INSERT TO public WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update of photos" ON public.photos;
CREATE POLICY "Allow public update of photos" ON public.photos FOR UPDATE TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public delete of photos" ON public.photos;
CREATE POLICY "Allow public delete of photos" ON public.photos FOR DELETE TO public USING (true);

DROP POLICY IF EXISTS "Allow public read of settings" ON public.settings;
CREATE POLICY "Allow public read of settings" ON public.settings FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Allow public write of settings" ON public.settings;
CREATE POLICY "Allow public write of settings" ON public.settings FOR ALL TO public USING (true) WITH CHECK (true);

-- 5. Storage Bucket Setup: Create public 'photos' bucket if not exists
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('photos', 'photos', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/jpg'])
ON CONFLICT (id) DO UPDATE SET public = true;

-- 6. Setup storage object access policies
DROP POLICY IF EXISTS "Allow public select on photos bucket" ON storage.objects;
CREATE POLICY "Allow public select on photos bucket" ON storage.objects FOR SELECT TO public USING (bucket_id = 'photos');

DROP POLICY IF EXISTS "Allow public insert on photos bucket" ON storage.objects;
CREATE POLICY "Allow public insert on photos bucket" ON storage.objects FOR INSERT TO public WITH CHECK (bucket_id = 'photos');

DROP POLICY IF EXISTS "Allow public update on photos bucket" ON storage.objects;
CREATE POLICY "Allow public update on photos bucket" ON storage.objects FOR UPDATE TO public USING (bucket_id = 'photos') WITH CHECK (bucket_id = 'photos');

DROP POLICY IF EXISTS "Allow public delete on photos bucket" ON storage.objects;
CREATE POLICY "Allow public delete on photos bucket" ON storage.objects FOR DELETE TO public USING (bucket_id = 'photos');`;

function SupabaseTroubleshooter() {
  const { isSupabaseConnected, supabaseError } = useMedia();
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'upgrade' | 'fresh'>('upgrade');

  if (!isSupabaseConnected) return null;

  const currentSql = activeTab === 'upgrade' ? SUPABASE_UPGRADE_SQL : SUPABASE_SETUP_SQL;

  const handleCopy = () => {
    navigator.clipboard.writeText(currentSql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-xl border border-neutral-900 bg-[#0a0a0a] overflow-hidden">
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-neutral-950/40 transition-colors select-none"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-amber-500/5 border border-amber-500/10 text-amber-500">
            <Database className="w-4 h-4" />
          </div>
          <div className="text-left">
            <h4 className="text-xs font-mono uppercase tracking-widest text-neutral-200 flex flex-wrap items-center gap-2">
              Supabase Integration Status
              {supabaseError ? (
                <span className="inline-flex items-center gap-1 text-[10px] lowercase px-2 py-0.5 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 font-sans tracking-normal font-normal">
                  <AlertTriangle className="w-3 h-3" /> action required (RLS policy issue)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[10px] lowercase px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-sans tracking-normal font-medium">
                  ● active & sync'd
                </span>
              )}
            </h4>
            <p className="text-[10px] text-neutral-500 mt-0.5">
              {supabaseError 
                ? "Database operations are blocked. Expand to view automated fix instructions."
                : "Real-time sync to public.photos and public.settings tables is online."}
            </p>
          </div>
        </div>
        <div className="text-neutral-500 hover:text-white transition-colors">
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-neutral-900 bg-neutral-950/20"
          >
            <div className="p-4 space-y-4">
              {supabaseError && (
                <div className="p-3.5 rounded-lg bg-red-950/10 border border-red-900/30 text-xs text-red-400 font-sans leading-relaxed text-left">
                  <strong className="font-mono text-[10px] uppercase text-red-500 tracking-wider block mb-1">Detected Error:</strong>
                  {supabaseError}
                </div>
              )}

              <div className="space-y-3 text-left">
                <p className="text-xs text-neutral-400 leading-relaxed">
                  To resolve schema blocks (such as missing columns like <code className="text-amber-500 font-mono">brightness</code>) or storage bucket access errors, please choose a migration method, copy the script below, and run it inside your **Supabase Project SQL Editor**:
                </p>

                {/* Tab Switches */}
                <div className="flex rounded-lg bg-neutral-900/60 p-1 border border-neutral-900">
                  <button
                    onClick={() => { setActiveTab('upgrade'); setCopied(false); }}
                    className={`flex-1 py-1.5 rounded-md text-[10px] font-mono uppercase tracking-wider transition-all duration-200 ${
                      activeTab === 'upgrade' 
                        ? 'bg-neutral-800 text-white shadow-sm border border-neutral-700/50' 
                        : 'text-neutral-500 hover:text-neutral-300'
                    }`}
                  >
                    1. Safe Schema Upgrade (Keep Data)
                  </button>
                  <button
                    onClick={() => { setActiveTab('fresh'); setCopied(false); }}
                    className={`flex-1 py-1.5 rounded-md text-[10px] font-mono uppercase tracking-wider transition-all duration-200 ${
                      activeTab === 'fresh' 
                        ? 'bg-neutral-800 text-white shadow-sm border border-neutral-700/50' 
                        : 'text-neutral-500 hover:text-neutral-300'
                    }`}
                  >
                    2. Fresh Re-install (Clears Tables)
                  </button>
                </div>
                
                <div className="relative rounded-lg border border-neutral-900 bg-[#0d0d0d] overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-2 border-b border-neutral-900 bg-black/40">
                    <span className="text-[9px] font-mono text-neutral-500 uppercase tracking-widest">
                      {activeTab === 'upgrade' ? 'safe_upgrade_schema.sql' : 'fresh_setup_schema_and_rls.sql'}
                    </span>
                    <button
                      onClick={handleCopy}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-[10px] font-mono text-neutral-400 hover:text-white transition-colors"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span className="text-emerald-400 font-sans">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy SQL</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="p-4 text-[10px] font-mono text-neutral-400 overflow-x-auto max-h-56 leading-relaxed select-all">
                    {currentSql}
                  </pre>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/10 text-[11px] text-neutral-400 leading-relaxed flex gap-3 text-left">
                <span className="text-amber-500 mt-0.5 shrink-0 font-sans">💡</span>
                <div>
                  <p className="font-serif text-neutral-300">Why are these schemas out of sync?</p>
                  <p className="mt-1">
                    When newly requested feature capabilities (like image brightness, contrast, crop positions, and display ordering) are added to the application, they require corresponding columns in your cloud database schema. Running the <strong className="text-neutral-200">Safe Schema Upgrade</strong> script above adds all newly requested database columns seamlessly while keeping your existing portfolio fully intact!
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
