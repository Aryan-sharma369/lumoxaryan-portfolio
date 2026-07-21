/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Camera, MapPin, Calendar, Star, FileText, Trash2, 
  Copy, Edit3, Eye, RefreshCw, CheckSquare, Square, 
  GripVertical, Heart, Download, Archive, Folder
} from 'lucide-react';
import { Photograph } from '../../types';
import { useMedia } from './MediaContext';

interface PhotoCardProps {
  key?: string | number;
  photo: Photograph;
  index: number;
  isSelected: boolean;
  onToggleSelect: () => void;
  onEdit: () => void;
  onReplaceClick: () => void;
  onDeleteClick: () => void;
  onPreviewClick: () => void;
  onDragStart: (e: React.DragEvent, index: number) => void;
  onDragOver: (e: React.DragEvent, index: number) => void;
  onDragEnd: () => void;
  isDraggingOver: boolean;
}

export default function PhotoCard({
  photo,
  index,
  isSelected,
  onToggleSelect,
  onEdit,
  onReplaceClick,
  onDeleteClick,
  onPreviewClick,
  onDragStart,
  onDragOver,
  onDragEnd,
  isDraggingOver
}: PhotoCardProps) {
  const { updatePhoto, duplicatePhoto } = useMedia();
  const [isHovered, setIsHovered] = useState(false);

  const handleToggleFeatured = (e: React.MouseEvent) => {
    e.stopPropagation();
    updatePhoto(photo.id, { featured: !photo.featured });
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    updatePhoto(photo.id, { favorite: !photo.favorite });
  };

  const handleToggleArchive = (e: React.MouseEvent) => {
    e.stopPropagation();
    const targetStatus = photo.status === 'archived' ? 'draft' : 'archived';
    updatePhoto(photo.id, { status: targetStatus });
  };

  const handleDuplicate = (e: React.MouseEvent) => {
    e.stopPropagation();
    duplicatePhoto(photo.id);
  };

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', photo.src);
    downloadAnchor.setAttribute('download', photo.filename || `${photo.title.replace(/\s+/g, '_')}.jpg`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, index)}
      onDragOver={(e) => onDragOver(e, index)}
      onDragEnd={onDragEnd}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`group relative bg-neutral-900/30 border rounded-xl p-3 flex flex-col justify-between gap-3.5 transition-all duration-300 ${
        isSelected 
          ? 'border-amber-500 bg-amber-500/5 shadow-[0_0_15px_rgba(245,158,11,0.06)]' 
          : isDraggingOver
            ? 'border-dashed border-amber-500 bg-neutral-900/80 scale-[0.98]'
            : 'border-neutral-900 hover:border-neutral-800 hover:bg-neutral-900/40'
      }`}
    >
      {/* 1. CARD TOP IMAGE CONTAINER */}
      <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-neutral-950 border border-neutral-900">
        <img 
          src={photo.src || undefined} 
          alt={photo.alt || photo.title} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-102"
          loading="lazy"
        />

        {/* OVERLAY SENSORS - TOP BAR */}
        <div className="absolute top-2 left-2 right-2 flex items-center justify-between z-10">
          <div className="flex items-center gap-1.5">
            {/* DRAG HANDLE */}
            <div 
              className="p-1 rounded bg-neutral-950/80 border border-neutral-800/80 text-neutral-400 cursor-grab active:cursor-grabbing hover:text-amber-500 transition-colors"
              title="Drag to manual order"
            >
              <GripVertical className="w-3 h-3" />
            </div>

            {/* BULK SELECTION CHECKBOX */}
            <button 
              type="button"
              onClick={(e) => { e.stopPropagation(); onToggleSelect(); }}
              className={`p-1 rounded border transition-colors ${
                isSelected 
                  ? 'bg-amber-500 border-amber-500 text-neutral-950' 
                  : 'bg-neutral-950/80 border-neutral-800 text-neutral-500 hover:text-stone-100'
              }`}
            >
              {isSelected ? <CheckSquare className="w-3 h-3" /> : <Square className="w-3 h-3" />}
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {/* QUICK FAVORITE TOGGLE */}
            <button
              onClick={handleToggleFavorite}
              className={`p-1 rounded border transition-colors ${
                photo.favorite
                  ? 'bg-red-500/20 border-red-500/30 text-red-400'
                  : 'bg-neutral-950/80 border-neutral-800 text-neutral-400 hover:text-red-400'
              }`}
              title={photo.favorite ? "Remove Favorite" : "Mark as Favorite"}
            >
              <Heart className={`w-3 h-3 ${photo.favorite ? 'fill-current' : ''}`} />
            </button>

            {/* WORKFLOW STATUS BADGE */}
            {photo.status === 'draft' && (
              <span className="px-1.5 py-0.5 rounded text-[8px] font-mono uppercase bg-neutral-950 border border-amber-500/30 text-amber-500 font-semibold tracking-wider">
                Draft
              </span>
            )}
            {photo.status === 'archived' && (
              <span className="px-1.5 py-0.5 rounded text-[8px] font-mono uppercase bg-red-950/80 border border-red-500/20 text-red-400 font-semibold tracking-wider">
                Archived
              </span>
            )}
            {photo.status === 'published' && (
              <span className="px-1.5 py-0.5 rounded text-[8px] font-mono uppercase bg-neutral-950 border border-emerald-500/30 text-emerald-400 font-semibold tracking-wider">
                Published
              </span>
            )}
          </div>
        </div>

        {/* FEATURED / STAR & RATING BOTTOM INDICATORS */}
        <div className="absolute bottom-2 left-2 right-2 flex justify-between items-center z-10">
          <div className="flex gap-0.5 bg-neutral-950/70 border border-neutral-900/60 rounded px-1.5 py-0.5 backdrop-blur-sm">
            {[1, 2, 3, 4, 5].map((starValue) => (
              <span key={starValue}>
                <Star 
                  className={`w-2.5 h-2.5 ${
                    starValue <= (photo.rating || 0) 
                      ? 'text-amber-500 fill-current' 
                      : 'text-neutral-600'
                  }`} 
                />
              </span>
            ))}
          </div>

          {photo.featured && (
            <span className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[8px] font-mono font-bold uppercase bg-amber-500 text-neutral-950 border border-amber-400/20 shadow-sm">
              <Star className="w-2 h-2 fill-current" />
              <span>Featured</span>
            </span>
          )}
        </div>

        {/* LUXURY INTERACTIVE HOVER ACTIONS GRID */}
        <div className={`absolute inset-0 bg-neutral-950/90 backdrop-blur-[2px] flex flex-col items-center justify-center gap-3 transition-opacity duration-300 p-4 ${isHovered ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
          <div className="flex items-center gap-2">
            <button
              onClick={onPreviewClick}
              className="p-1.5 rounded bg-neutral-900 border border-neutral-800 hover:border-amber-500 text-stone-200 hover:text-amber-500 transition-all flex items-center gap-1.5 text-[9px] font-mono uppercase tracking-wider"
              title="Fullscreen Lightbox & EXIF"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview</span>
            </button>
            <button
              onClick={onEdit}
              className="p-1.5 rounded bg-neutral-900 border border-neutral-800 hover:border-amber-500 text-stone-200 hover:text-amber-500 transition-all flex items-center gap-1.5 text-[9px] font-mono uppercase tracking-wider"
              title="Edit Metadata Sheet"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
          </div>

          {/* SECOND ROW: DETAILED OPERATIONS MENU */}
          <div className="flex items-center justify-center gap-1.5 border-t border-neutral-900 pt-2.5 w-full max-w-[200px]">
            {/* Toggle Featured */}
            <button
              onClick={handleToggleFeatured}
              className={`p-1.5 rounded bg-neutral-950 border transition-colors ${
                photo.featured 
                  ? 'border-amber-500 text-amber-500' 
                  : 'border-neutral-900 text-neutral-500 hover:text-stone-200 hover:border-neutral-800'
              }`}
              title={photo.featured ? "Unfeature Photograph" : "Mark as Featured Portfolio Asset"}
            >
              <Star className="w-3 h-3" />
            </button>

            {/* Toggle Archive */}
            <button
              onClick={handleToggleArchive}
              className={`p-1.5 rounded bg-neutral-950 border transition-colors ${
                photo.status === 'archived'
                  ? 'border-red-500/50 text-red-400 bg-red-950/20'
                  : 'border-neutral-900 text-neutral-500 hover:text-stone-200 hover:border-neutral-800'
              }`}
              title={photo.status === 'archived' ? "Restore from Archive" : "Archive Asset"}
            >
              <Archive className="w-3 h-3" />
            </button>

            {/* Replace Image */}
            <button
              onClick={onReplaceClick}
              className="p-1.5 rounded bg-neutral-950 border border-neutral-900 hover:border-amber-500/50 text-neutral-500 hover:text-stone-200 transition-colors"
              title="Replace Photographic File"
            >
              <RefreshCw className="w-3 h-3" />
            </button>

            {/* Duplicate */}
            <button
              onClick={handleDuplicate}
              className="p-1.5 rounded bg-neutral-950 border border-neutral-900 hover:border-amber-500/50 text-neutral-500 hover:text-stone-200 transition-colors"
              title="Duplicate Photograph Asset"
            >
              <Copy className="w-3 h-3" />
            </button>

            {/* Download */}
            <button
              onClick={handleDownload}
              className="p-1.5 rounded bg-neutral-950 border border-neutral-900 hover:border-amber-500/50 text-neutral-500 hover:text-stone-200 transition-colors"
              title="Download File to Device"
            >
              <Download className="w-3 h-3" />
            </button>

            {/* Permanent Delete */}
            <button
              onClick={onDeleteClick}
              className="p-1.5 rounded bg-neutral-950 border border-neutral-900 hover:border-red-500 hover:text-red-400 text-neutral-500 transition-colors"
              title="Delete File Permanently"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. CARD METADATA BLOCK */}
      <div className="space-y-2.5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start gap-2.5">
            <h4 className="font-serif text-neutral-200 text-[13px] font-medium tracking-wide truncate group-hover:text-amber-500 transition-colors">
              {photo.title}
            </h4>
            <span className="text-[8px] font-mono uppercase text-amber-500/80 border border-amber-500/20 bg-amber-500/5 px-1.5 py-0.5 rounded shrink-0">
              {photo.category}
            </span>
          </div>

          <div className="flex flex-col gap-1.5 mt-2">
            {/* Location */}
            <p className="text-[10px] font-mono text-neutral-400 flex items-center gap-1.5">
              <MapPin className="w-3 h-3 text-amber-500/70" />
              <span className="truncate">{photo.location || `${photo.city}, ${photo.country}`}</span>
            </p>

            {/* Collections Row */}
            {photo.collections && photo.collections.length > 0 && (
              <div className="flex items-center gap-1.5 text-[9px] font-mono text-neutral-400 truncate">
                <Folder className="w-3 h-3 text-neutral-600 shrink-0" />
                <span className="truncate text-neutral-400">
                  {photo.collections.join(', ')}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* TECHNICAL EXIF SPEC PILLS */}
        <div className="pt-2.5 border-t border-neutral-900/60 flex flex-col gap-1">
          {/* Top Row: Camera Lens specifications */}
          <div className="flex items-center justify-between text-[9px] font-mono text-neutral-500">
            <span className="flex items-center gap-1 truncate max-w-[130px]" title={photo.exif.camera}>
              <Camera className="w-2.5 h-2.5 text-neutral-600" />
              <span className="truncate">{photo.exif.camera.replace('Corporation', '').replace('Camera', '').trim()}</span>
            </span>
            <span className="flex items-center gap-1" title={photo.exif.lens}>
              <span className="text-neutral-600">L:</span>
              <span className="truncate max-w-[100px]">{photo.exif.lens.split('f/')[0].trim() || 'Prime'}</span>
            </span>
          </div>

          {/* Bottom Row: Exposure Details + File size */}
          <div className="flex items-center justify-between text-[8px] font-mono text-neutral-600 pt-0.5">
            <span className="flex items-center gap-1">
              <Calendar className="w-2.5 h-2.5 text-neutral-700" />
              <span>{photo.date || 'April 2026'}</span>
            </span>
            <span>
              {photo.exif.iso ? `ISO ${photo.exif.iso}` : ''} • {photo.exif.focalLength} • {photo.exif.aperture} • {photo.exif.shutter}
            </span>
            <span className="flex items-center gap-1 text-neutral-500 bg-neutral-900/30 px-1.5 py-0.5 rounded">
              <FileText className="w-2 h-2" />
              <span>{photo.imageSize || '1.8 MB'}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
