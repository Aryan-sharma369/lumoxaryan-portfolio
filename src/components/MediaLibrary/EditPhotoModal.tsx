/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  X, Camera, FileText, Sliders, MapPin, Tag, 
  FolderHeart, Star, Save, Heart, Shield, Award
} from 'lucide-react';
import { Photograph } from '../../types';
import { useMedia } from './MediaContext';

interface EditPhotoModalProps {
  photoId: string;
  onClose: () => void;
}

export default function EditPhotoModal({ photoId, onClose }: EditPhotoModalProps) {
  const { photos, updatePhoto, allCollections } = useMedia();
  const photo = photos.find(p => p.id === photoId);

  // Form states initialized with photo data
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState<Photograph['category']>('street');
  const [description, setDescription] = useState('');
  const [alt, setAlt] = useState('');
  const [location, setLocation] = useState('');
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [date, setDate] = useState('');
  const [status, setStatus] = useState<Photograph['status']>('draft');
  const [featured, setFeatured] = useState(false);
  const [favorite, setFavorite] = useState(false);
  const [rating, setRating] = useState(3);
  const [copyright, setCopyright] = useState('');
  const [watermarkEnabled, setWatermarkEnabled] = useState(false);
  const [gps, setGps] = useState('');
  const [focusPoint, setFocusPoint] = useState<Photograph['focusPoint']>('center');

  // EXIF states
  const [camera, setCamera] = useState('');
  const [lens, setLens] = useState('');
  const [shutter, setShutter] = useState('');
  const [aperture, setAperture] = useState('');
  const [iso, setIso] = useState(200);
  const [focalLength, setFocalLength] = useState('');

  // Collections and Tags states
  const [tagsInput, setTagsInput] = useState('');
  const [selectedCollections, setSelectedCollections] = useState<string[]>([]);
  const [newCollectionInput, setNewCollectionInput] = useState('');

  // Hydrate form on photo load
  useEffect(() => {
    if (photo) {
      setTitle(photo.title || '');
      setSubtitle(photo.subtitle || '');
      setCategory(photo.category || 'street');
      setDescription(photo.description || '');
      setAlt(photo.alt || '');
      setLocation(photo.location || '');
      setCountry(photo.country || '');
      setCity(photo.city || '');
      setDate(photo.date || '');
      setStatus(photo.status || 'draft');
      setFeatured(!!photo.featured);
      setFavorite(!!photo.favorite);
      setRating(photo.rating || 3);
      setCopyright(photo.copyright || 'Aryan Sharma Photography © 2026');
      setWatermarkEnabled(!!photo.watermarkEnabled);
      setGps(photo.gps || '');
      setFocusPoint(photo.focusPoint || 'center');
      
      // EXIF
      setCamera(photo.exif?.camera || 'Leica M11-P');
      setLens(photo.exif?.lens || 'Summilux-M 35mm f/1.4 ASPH');
      setShutter(photo.exif?.shutter || '1/250s');
      setAperture(photo.exif?.aperture || 'f/2.0');
      setIso(photo.exif?.iso || 200);
      setFocalLength(photo.exif?.focalLength || '35mm');

      // Tags & Collections
      setTagsInput(photo.tags ? photo.tags.join(', ') : '');
      setSelectedCollections(photo.collections || []);
    }
  }, [photo, photoId]);

  if (!photo) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    // Parse tags input
    const cleanTags = tagsInput
      .split(',')
      .map(t => t.trim().toLowerCase())
      .filter(t => t.length > 0);

    const updatedData: Partial<Photograph> = {
      title,
      subtitle,
      category,
      description,
      alt,
      location,
      country,
      city,
      date,
      status,
      featured,
      favorite,
      rating,
      copyright,
      watermarkEnabled,
      gps,
      focusPoint,
      tags: cleanTags,
      collections: selectedCollections,
      exif: {
        camera,
        lens,
        shutter,
        aperture,
        iso,
        focalLength
      }
    };

    updatePhoto(photoId, updatedData);
    onClose();
  };

  const handleToggleCollection = (collectionName: string) => {
    setSelectedCollections(prev => 
      prev.includes(collectionName)
        ? prev.filter(c => c !== collectionName)
        : [...prev, collectionName]
    );
  };

  const handleAddCollection = () => {
    const cleanCollection = newCollectionInput.trim();
    if (cleanCollection && !selectedCollections.includes(cleanCollection)) {
      setSelectedCollections(prev => [...prev, cleanCollection]);
      setNewCollectionInput('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end overflow-hidden">
      {/* BACKDROP */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-black/70 backdrop-blur-xs transition-opacity duration-300" 
      />

      {/* DRAWER PANEL */}
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 240 }}
        className="relative w-full max-w-2xl bg-[#0a0a0a] border-l border-neutral-900 h-full flex flex-col justify-between shadow-2xl z-10"
      >
        {/* HEADER */}
        <div className="p-5 sm:p-6 border-b border-neutral-900 flex items-center justify-between">
          <div>
            <span className="text-[9px] font-mono tracking-widest text-amber-500 uppercase block mb-1 font-semibold">Media Asset Management</span>
            <h2 className="text-sm font-sans tracking-wider font-semibold uppercase text-stone-100 truncate max-w-md">
              Edit Metadata Sheet
            </h2>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* SCROLLABLE FORM AREA */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-7 custom-scrollbar">
          
          {/* SECTION 1: CREATIVE DETAILS */}
          <div className="space-y-4">
            <h3 className="text-[11px] font-mono text-amber-500 uppercase tracking-widest flex items-center gap-1.5 pb-2 border-b border-neutral-900">
              <FileText className="w-4 h-4 text-amber-500/80" /> Creative Context
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-neutral-400 uppercase block">Title *</label>
                <input 
                  required
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full bg-neutral-900/60 border border-neutral-800/80 rounded p-2 text-xs text-white focus:border-amber-500 focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-neutral-400 uppercase block">Subtitle Division</label>
                <input 
                  type="text"
                  value={subtitle}
                  onChange={e => setSubtitle(e.target.value)}
                  placeholder="e.g. Portrait series of street vendors"
                  className="w-full bg-neutral-900/60 border border-neutral-800/80 rounded p-2 text-xs text-white focus:border-amber-500 focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-neutral-400 uppercase block">Category Division</label>
                <select 
                  value={category}
                  onChange={e => setCategory(e.target.value as Photograph['category'])}
                  className="w-full bg-neutral-900/60 border border-neutral-800/80 rounded p-2 text-xs text-neutral-300 focus:border-amber-500 focus:outline-none transition-colors font-sans"
                >
                  <option value="documentary">Documentary</option>
                  <option value="street">Street</option>
                  <option value="portrait">Portrait</option>
                  <option value="landscape">Landscape</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-neutral-400 uppercase block">Display Location Tag</label>
                <input 
                  type="text"
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  placeholder="e.g. Varanasi, Uttar Pradesh, India"
                  className="w-full bg-neutral-900/60 border border-neutral-800/80 rounded p-2 text-xs text-white focus:border-amber-500 focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-neutral-400 uppercase block">Geographic City</label>
                <input 
                  type="text"
                  value={city}
                  onChange={e => setCity(e.target.value)}
                  placeholder="e.g. Varanasi"
                  className="w-full bg-neutral-900/60 border border-neutral-800/80 rounded p-2 text-xs text-white focus:border-amber-500 focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-neutral-400 uppercase block">Geographic Country</label>
                <input 
                  type="text"
                  value={country}
                  onChange={e => setCountry(e.target.value)}
                  placeholder="e.g. India"
                  className="w-full bg-neutral-900/60 border border-neutral-800/80 rounded p-2 text-xs text-white focus:border-amber-500 focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-neutral-400 uppercase block">Capture Date (Display)</label>
                <input 
                  type="text"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  placeholder="e.g. March 2026"
                  className="w-full bg-neutral-900/60 border border-neutral-800/80 rounded p-2 text-xs text-white focus:border-amber-500 focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-neutral-400 uppercase block flex items-center gap-1.5">
                  <Star className="w-3 h-3 text-amber-500" /> Star Rating (1-5)
                </label>
                <div className="flex gap-1 bg-neutral-900 border border-neutral-800/80 rounded p-1.5 justify-around">
                  {[1, 2, 3, 4, 5].map((starVal) => (
                    <button
                      type="button"
                      key={starVal}
                      onClick={() => setRating(starVal)}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <Star className={`w-4 h-4 ${starVal <= rating ? 'text-amber-500 fill-current' : 'text-neutral-600'}`} />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-neutral-400 uppercase block">Artistic Backstory / Description Narrative</label>
              <textarea 
                rows={3}
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Write an expressive narrative..."
                className="w-full bg-neutral-900/60 border border-neutral-800/80 rounded p-2 text-xs text-white focus:border-amber-500 focus:outline-none transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-neutral-400 uppercase block">Alt Accessibility Text</label>
              <input 
                type="text"
                value={alt}
                onChange={e => setAlt(e.target.value)}
                placeholder="Describe what is visually in the frame for screen readers..."
                className="w-full bg-neutral-900/60 border border-neutral-800/80 rounded p-2 text-xs text-white focus:border-amber-500 focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* SECTION 2: COLLECTIONS & TAGS */}
          <div className="space-y-4">
            <h3 className="text-[11px] font-mono text-amber-500 uppercase tracking-widest flex items-center gap-1.5 pb-2 border-b border-neutral-900">
              <FolderHeart className="w-4 h-4 text-amber-500/80" /> Taxonomy & Collections
            </h3>

            <div className="space-y-2.5">
              <label className="text-[10px] font-mono text-neutral-400 uppercase block">Belongs to Collections (Multi-Select)</label>
              <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-1 bg-neutral-950/40 border border-neutral-900 rounded">
                {allCollections.map(c => {
                  const active = selectedCollections.includes(c);
                  return (
                    <button
                      type="button"
                      key={c}
                      onClick={() => handleToggleCollection(c)}
                      className={`px-2.5 py-1 rounded text-[9px] font-mono uppercase tracking-wider border transition-all ${active ? 'bg-amber-500/10 border-amber-500 text-amber-500' : 'bg-neutral-900 border-neutral-800/80 text-neutral-400 hover:border-neutral-700'}`}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2 max-w-sm pt-1">
                <input 
                  type="text"
                  placeholder="Create custom collection..."
                  value={newCollectionInput}
                  onChange={e => setNewCollectionInput(e.target.value)}
                  className="bg-neutral-900/60 border border-neutral-800/80 rounded p-1.5 text-xs text-white focus:outline-none focus:border-amber-500 flex-1"
                />
                <button
                  type="button"
                  onClick={handleAddCollection}
                  className="px-3 py-1.5 bg-neutral-900 border border-neutral-800 hover:border-amber-500 text-[10px] font-mono uppercase text-amber-500 rounded"
                >
                  Create
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-neutral-400 uppercase block flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-neutral-500" /> Search Tags (Comma separated)
              </label>
              <input 
                type="text"
                value={tagsInput}
                onChange={e => setTagsInput(e.target.value)}
                placeholder="faith, river, morning, elderly, portrait, leica"
                className="w-full bg-neutral-900/60 border border-neutral-800/80 rounded p-2 text-xs text-white focus:border-amber-500 focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* SECTION 3: TECHNICAL RAW EXIF METADATA */}
          <div className="space-y-4">
            <h3 className="text-[11px] font-mono text-amber-500 uppercase tracking-widest flex items-center gap-1.5 pb-2 border-b border-neutral-900">
              <Camera className="w-4 h-4 text-amber-500/80" /> Technical RAW EXIF Parameters
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[9px] font-mono text-neutral-500 uppercase block">Camera Body</label>
                <input 
                  type="text"
                  value={camera}
                  onChange={e => setCamera(e.target.value)}
                  className="w-full bg-neutral-900/60 border border-neutral-800/80 rounded p-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-mono text-neutral-500 uppercase block">Lens Model</label>
                <input 
                  type="text"
                  value={lens}
                  onChange={e => setLens(e.target.value)}
                  className="w-full bg-neutral-900/60 border border-neutral-800/80 rounded p-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-mono text-neutral-500 uppercase block">Shutter Speed</label>
                <input 
                  type="text"
                  value={shutter}
                  onChange={e => setShutter(e.target.value)}
                  className="w-full bg-neutral-900/60 border border-neutral-800/80 rounded p-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-mono text-neutral-500 uppercase block">Aperture</label>
                <input 
                  type="text"
                  value={aperture}
                  onChange={e => setAperture(e.target.value)}
                  className="w-full bg-neutral-900/60 border border-neutral-800/80 rounded p-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-mono text-neutral-500 uppercase block">ISO Speed</label>
                <input 
                  type="number"
                  value={iso}
                  onChange={e => setIso(Number(e.target.value))}
                  className="w-full bg-neutral-900/60 border border-neutral-800/80 rounded p-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-mono text-neutral-500 uppercase block">Focal Length</label>
                <input 
                  type="text"
                  value={focalLength}
                  onChange={e => setFocalLength(e.target.value)}
                  className="w-full bg-neutral-900/60 border border-neutral-800/80 rounded p-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-neutral-400 uppercase block flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-neutral-500" /> GPS Geolocation Coordinates
              </label>
              <input 
                type="text"
                value={gps}
                onChange={e => setGps(e.target.value)}
                placeholder="e.g. 25.2677, 82.9913"
                className="w-full bg-neutral-900/60 border border-neutral-800/80 rounded p-2 text-xs text-white focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {/* SECTION 4: SYSTEM CONTROLS & COMPLIANCE */}
          <div className="space-y-4">
            <h3 className="text-[11px] font-mono text-amber-500 uppercase tracking-widest flex items-center gap-1.5 pb-2 border-b border-neutral-900">
              <Sliders className="w-4 h-4 text-amber-500/80" /> Curation & System Controls
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Featured slide toggle */}
              <div className="p-3 bg-neutral-900/40 border border-neutral-800 rounded-lg flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono text-neutral-300 uppercase tracking-wider block font-semibold">Featured Work</span>
                  <span className="text-[9px] font-sans text-neutral-500">Render in main homepage display slider</span>
                </div>
                <button
                  type="button"
                  onClick={() => setFeatured(!featured)}
                  className={`w-9 h-5 rounded-full transition-colors flex items-center p-0.5 ${featured ? 'bg-amber-500 justify-end' : 'bg-neutral-800 justify-start'}`}
                >
                  <span className="w-4 h-4 rounded-full bg-neutral-950 shadow" />
                </button>
              </div>

              {/* Favorite slide toggle */}
              <div className="p-3 bg-neutral-900/40 border border-neutral-800 rounded-lg flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono text-neutral-300 uppercase tracking-wider block font-semibold flex items-center gap-1">
                    <Heart className="w-3 h-3 text-red-500 fill-current" /> Favorite Status
                  </span>
                  <span className="text-[9px] font-sans text-neutral-500">Mark as primary curatorial select</span>
                </div>
                <button
                  type="button"
                  onClick={() => setFavorite(!favorite)}
                  className={`w-9 h-5 rounded-full transition-colors flex items-center p-0.5 ${favorite ? 'bg-red-500/80 justify-end' : 'bg-neutral-800 justify-start'}`}
                >
                  <span className="w-4 h-4 rounded-full bg-neutral-950 shadow" />
                </button>
              </div>

              {/* Status workflow selector */}
              <div className="p-3 bg-neutral-900/40 border border-neutral-800 rounded-lg flex items-center justify-between col-span-1 sm:col-span-2">
                <div>
                  <span className="text-[10px] font-mono text-neutral-300 uppercase tracking-wider block font-semibold">Publication Workflow Status</span>
                  <span className="text-[9px] font-sans text-neutral-500">Only published photographs are displayed on the public live gallery.</span>
                </div>
                <div className="flex bg-neutral-950 p-1 rounded border border-neutral-800">
                  <button
                    type="button"
                    onClick={() => setStatus('draft')}
                    className={`px-3 py-1 rounded text-[8px] font-mono uppercase tracking-wider transition-all font-semibold ${status === 'draft' ? 'bg-amber-500 text-neutral-950' : 'text-neutral-500 hover:text-white'}`}
                  >
                    Draft
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus('published')}
                    className={`px-3 py-1 rounded text-[8px] font-mono uppercase tracking-wider transition-all font-semibold ${status === 'published' ? 'bg-emerald-500 text-neutral-950' : 'text-neutral-500 hover:text-white'}`}
                  >
                    Publish
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus('archived')}
                    className={`px-3 py-1 rounded text-[8px] font-mono uppercase tracking-wider transition-all font-semibold ${status === 'archived' ? 'bg-neutral-800 text-red-400 border border-red-500/20' : 'text-neutral-500 hover:text-white'}`}
                  >
                    Archive
                  </button>
                </div>
              </div>

              {/* Image Focus Point */}
              <div className="p-3 bg-neutral-900/40 border border-neutral-800 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between col-span-1 sm:col-span-2 gap-3">
                <div>
                  <span className="text-[10px] font-mono text-neutral-300 uppercase tracking-wider block font-semibold">Image Focus Point</span>
                  <span className="text-[9px] font-sans text-neutral-500">Defines the visual anchor during responsive crops to protect faces or subjects.</span>
                </div>
                <div className="flex bg-neutral-950 p-1 rounded border border-neutral-800 gap-1">
                  {(['top', 'center', 'bottom', 'left', 'right'] as const).map((fp) => (
                    <button
                      type="button"
                      key={fp}
                      onClick={() => setFocusPoint(fp)}
                      className={`px-2.5 py-1 rounded text-[8px] font-mono uppercase tracking-wider transition-all font-semibold ${focusPoint === fp ? 'bg-amber-500 text-neutral-950' : 'text-neutral-500 hover:text-white'}`}
                    >
                      {fp}
                    </button>
                  ))}
                </div>
              </div>

              {/* Watermark embeds */}
              <div className="p-3 bg-neutral-900/40 border border-neutral-800 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between col-span-1 sm:col-span-2 gap-3">
                <div className="max-w-md">
                  <span className="text-[10px] font-mono text-neutral-300 uppercase tracking-wider block font-semibold flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5 text-amber-500/80" /> Watermark & Copyright Embed
                  </span>
                  <span className="text-[9px] font-sans text-neutral-500">Toggling draws an elegant, non-intrusive copyright text on active previews</span>
                </div>
                <div className="flex items-center gap-3 justify-end shrink-0">
                  <input 
                    type="text"
                    value={copyright}
                    onChange={e => setCopyright(e.target.value)}
                    className="bg-neutral-950 border border-neutral-800 rounded p-1.5 text-[10px] font-mono text-stone-300 max-w-[180px] focus:outline-none focus:border-amber-500/40"
                  />
                  <button
                    type="button"
                    onClick={() => setWatermarkEnabled(!watermarkEnabled)}
                    className={`w-9 h-5 rounded-full transition-colors flex items-center p-0.5 shrink-0 ${watermarkEnabled ? 'bg-amber-500 justify-end' : 'bg-neutral-800 justify-start'}`}
                  >
                    <span className="w-4 h-4 rounded-full bg-neutral-950 shadow" />
                  </button>
                </div>
              </div>

            </div>
          </div>

        </form>

        {/* BOTTOM ACTION CTA */}
        <div className="p-5 sm:p-6 border-t border-neutral-900 bg-neutral-950 flex justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded border border-neutral-800 hover:border-neutral-700 bg-neutral-900/20 text-neutral-400 hover:text-white font-mono text-[10px] uppercase tracking-widest transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2.5 rounded bg-amber-500 hover:bg-amber-400 text-neutral-950 font-mono text-[10px] uppercase tracking-widest font-bold transition-all flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5 stroke-[2.2]" />
            <span>Apply Changes</span>
          </button>
        </div>

      </motion.div>
    </div>
  );
}
