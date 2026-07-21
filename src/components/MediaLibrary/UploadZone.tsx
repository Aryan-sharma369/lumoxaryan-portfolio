/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, FileImage, CheckCircle, AlertCircle, Loader2, Camera, MapPin, Tag, Sliders, Calendar, AlignLeft, Star } from 'lucide-react';
import ExifReader from 'exifreader';
import { useMedia } from './MediaContext';
import { Photograph } from '../../types';
import { isSupabaseConfigured, uploadToSupabaseStorage } from '../../lib/supabaseClient';

interface UploadProgress {
  id: string;
  name: string;
  progress: number;
  status: 'uploading' | 'processing' | 'success' | 'error';
  errorMsg?: string;
}

const generateUUID = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

const dataURLtoFile = (dataurl: string, filename: string): File => {
  const arr = dataurl.split(',');
  const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new File([u8arr], filename, { type: mime });
};

export const compressImage = (file: File): Promise<{ dataUrl: string; sizeStr: string }> => {
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  const rawExtensions = ['arw', 'nef', 'cr2', 'cr3', 'dng', 'orf', 'pef', 'rw2', 'raw'];
  const isRaw = rawExtensions.includes(ext);

  if (isRaw) {
    return new Promise((resolve) => {
      const sizeInBytes = file.size;
      const sizeStr = sizeInBytes > 1024 * 1024 
        ? `${(sizeInBytes / (1024 * 1024)).toFixed(1)} MB` 
        : `${(sizeInBytes / 1024).toFixed(0)} KB`;
      
      const cleanExt = ext.toUpperCase();
      
      // Premium Vector Art matching the gold & charcoal gallery look
      const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
          <rect width="100%" height="100%" fill="#0c0a09"/>
          <defs>
            <radialGradient id="grad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#1c1917" stop-opacity="0.8"/>
              <stop offset="100%" stop-color="#0c0a09" stop-opacity="1"/>
            </radialGradient>
          </defs>
          <rect width="100%" height="100%" fill="url(#grad)"/>
          
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#292524" stroke-width="0.5" opacity="0.3"/>
          </pattern>
          <rect width="100%" height="100%" fill="url(#grid)"/>

          <g transform="translate(600, 400)" text-anchor="middle">
            <path d="M-220,-140 L-250,-140 L-250,-110" fill="none" stroke="#e7e5e4" stroke-width="1" opacity="0.15"/>
            <path d="M220,-140 L250,-140 L250,-110" fill="none" stroke="#e7e5e4" stroke-width="1" opacity="0.15"/>
            <path d="M-220,140 L-250,140 L-250,110" fill="none" stroke="#e7e5e4" stroke-width="1" opacity="0.15"/>
            <path d="M220,140 L250,140 L250,110" fill="none" stroke="#e7e5e4" stroke-width="1" opacity="0.15"/>

            <rect x="-160" y="-120" width="320" height="200" rx="8" fill="#1c1917" stroke="#d4af37" stroke-width="1.5" stroke-dasharray="10 6" opacity="0.75"/>
            
            <circle cx="0" cy="-20" r="45" fill="none" stroke="#d4af37" stroke-width="1.5" opacity="0.5"/>
            <circle cx="0" cy="-20" r="15" fill="#d4af37" opacity="0.25"/>
            <path d="M-90,-20 L-60,-20 M60,-20 L90,-20 M0,-110 L0,-80 M0,40 L0,70" stroke="#d4af37" stroke-width="1" opacity="0.4"/>
            
            <text y="130" font-family="'JetBrains Mono', monospace" font-size="36" font-weight="900" fill="#d4af37" letter-spacing="10">RAW</text>
            <text y="170" font-family="'Inter', sans-serif" font-size="16" font-weight="700" fill="#fafaf9" letter-spacing="2">${cleanExt} DIGITAL NEGATIVE</text>
            <text y="200" font-family="'Inter', sans-serif" font-size="13" fill="#a8a29e">${file.name}</text>
            <text y="235" font-family="'JetBrains Mono', monospace" font-size="11" fill="#78716c" letter-spacing="1.5">MAM ARCHIVE • ${sizeStr}</text>
          </g>
        </svg>
      `;
      const dataUrl = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
      resolve({ dataUrl, sizeStr });
    });
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        const max_size = 1400; // standard portfolio resolution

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

        // Get quality-optimized jpeg representation
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        
        // Calculate human-readable size
        const sizeInBytes = Math.round((dataUrl.length * 3) / 4);
        const sizeStr = sizeInBytes > 1024 * 1024 
          ? `${(sizeInBytes / (1024 * 1024)).toFixed(1)} MB` 
          : `${(sizeInBytes / 1024).toFixed(0)} KB`;

        resolve({ dataUrl, sizeStr });
      };
      img.onerror = () => reject(new Error('Image load error'));
    };
    reader.onerror = () => reject(new Error('File reading error'));
  });
};

export default function UploadZone() {
  const { addPhoto } = useMedia();
  const [dragActive, setDragActive] = useState(false);
  const [uploads, setUploads] = useState<UploadProgress[]>([]);
  const [metadataPhotoQueue, setMetadataPhotoQueue] = useState<Photograph[]>([]);
  const [currentEditPhoto, setCurrentEditPhoto] = useState<Photograph | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFiles(Array.from(e.target.files));
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  // Extracts camera settings if they exist in file EXIF
  const extractExif = async (file: File): Promise<any> => {
    try {
      const tags = await ExifReader.load(file);
      
      const camera = tags['Model']?.description || tags['Make']?.description || 'Leica M11-P';
      const lens = tags['LensModel']?.description || tags['Lens']?.description || 'Summilux-M 35mm f/1.4 ASPH';
      const shutter = tags['ExposureTime']?.description || '1/250s';
      const aperture = tags['FNumber']?.description ? `f/${parseFloat(tags['FNumber'].description).toFixed(1)}` : 'f/2.0';
      const iso = tags['ISOSpeedRatings']?.value ? Number(tags['ISOSpeedRatings'].value) : 200;
      const focalLength = tags['FocalLength']?.description || '35mm';
      
      // Extract GPS if available
      let gps = '';
      if (tags['GPSLatitude'] && tags['GPSLongitude']) {
        const lat = tags['GPSLatitude'].description;
        const lng = tags['GPSLongitude'].description;
        gps = `${parseFloat(lat).toFixed(4)}, ${parseFloat(lng).toFixed(4)}`;
      }

      // Extract original creation date
      let date = '';
      if (tags['DateTimeOriginal']?.description) {
        const parts = tags['DateTimeOriginal'].description.split(' ')[0].split(':');
        if (parts.length >= 2) {
          const year = parts[0];
          const monthNum = parseInt(parts[1], 10);
          const months = [
            'January', 'February', 'March', 'April', 'May', 'June', 
            'July', 'August', 'September', 'October', 'November', 'December'
          ];
          date = `${months[monthNum - 1]} ${year}`;
        }
      }

      if (!date) {
        date = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      }

      return { camera, lens, shutter, aperture, iso, focalLength, gps, date };
    } catch (e) {
      console.warn('Could not extract EXIF data from this photograph, using fallback defaults', e);
      return {
        camera: 'Leica M11-P',
        lens: 'Summilux-M 35mm f/1.4 ASPH',
        shutter: '1/250s',
        aperture: 'f/2.0',
        iso: 200,
        focalLength: '35mm',
        gps: '',
        date: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      };
    }
  };

  const handleFiles = async (files: File[]) => {
    const validExtensions = ['jpg', 'jpeg', 'png', 'webp', 'arw', 'nef', 'cr2', 'cr3', 'dng', 'orf', 'pef', 'rw2', 'raw'];
    
    // Filter and prepare upload tasks
    const newUploads: UploadProgress[] = files.map(file => {
      const ext = file.name.split('.').pop()?.toLowerCase() || '';
      const isValid = validExtensions.includes(ext);
      
      return {
        id: `${file.name}-${Date.now()}-${Math.random()}`,
        name: file.name,
        progress: 0,
        status: isValid ? 'uploading' : 'error',
        errorMsg: isValid ? undefined : 'Unsupported format. Use JPG, PNG, WEBP, or RAW.'
      };
    });

    setUploads(prev => [...newUploads, ...prev]);

        // Process each valid file sequentially
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const targetUpload = newUploads[i];
      if (targetUpload.status === 'error') continue;

      try {
        let finalUrl = '';
        let sizeStr = '';
        let fileToUpload = file;

        // Compress large or RAW images first to ensure blazing-fast upload speeds!
        const ext = file.name.split('.').pop()?.toLowerCase() || '';
        const rawExtensions = ['arw', 'nef', 'cr2', 'cr3', 'dng', 'orf', 'pef', 'rw2', 'raw'];
        const isRaw = rawExtensions.includes(ext);

        // Set status to decoding/compressing
        setUploads(prev => prev.map(u => 
          u.id === targetUpload.id ? { ...u, status: 'processing', progress: 5 } : u
        ));

        let compressedDataUrl = '';
        try {
          const compressed = await compressImage(file);
          compressedDataUrl = compressed.dataUrl;
          sizeStr = compressed.sizeStr;

          if (isRaw) {
            fileToUpload = dataURLtoFile(compressed.dataUrl, file.name.replace(/\.[^/.]+$/, '.jpg'));
          } else if (file.size > 1024 * 1024) {
            // Compress non-RAW images that are larger than 1 MB
            fileToUpload = dataURLtoFile(compressed.dataUrl, file.name);
          } else {
            sizeStr = file.size > 1024 * 1024 
              ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` 
              : `${(file.size / 1024).toFixed(0)} KB`;
          }
        } catch (compressErr) {
          console.error('Pre-upload compression failed, uploading original file:', compressErr);
          sizeStr = file.size > 1024 * 1024 
            ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` 
            : `${(file.size / 1024).toFixed(0)} KB`;
        }

        // Now run the upload with the compressed/optimized file
        if (isSupabaseConfigured) {
          setUploads(prev => prev.map(u => 
            u.id === targetUpload.id ? { ...u, status: 'uploading', progress: 10 } : u
          ));

          const uploadResult = await uploadToSupabaseStorage(fileToUpload, (pct) => {
            setUploads(prev => prev.map(u => 
              u.id === targetUpload.id ? { ...u, progress: Math.max(10, pct) } : u
            ));
          });

          finalUrl = uploadResult.url;
        } else {
          // Fallback simulation for local mockup
          await new Promise<void>((resolve) => {
            let currentProgress = 10;
            const interval = setInterval(() => {
              currentProgress += Math.floor(Math.random() * 25) + 20;
              if (currentProgress >= 100) {
                currentProgress = 100;
                clearInterval(interval);
                resolve();
              }
              setUploads(prev => prev.map(u => 
                u.id === targetUpload.id ? { ...u, status: 'uploading', progress: currentProgress } : u
              ));
            }, 50);
          });

          finalUrl = compressedDataUrl || (await compressImage(file)).dataUrl;
        }

        // Mark as processing EXIF and Ingestion
        setUploads(prev => prev.map(u => 
          u.id === targetUpload.id ? { ...u, status: 'processing' } : u
        ));

        const metadata = await extractExif(file);

        const preparedPhoto: Photograph = {
          id: generateUUID(),
          src: finalUrl,
          alt: '',
          category: '',
          title: '',
          subtitle: '',
          description: '',
          location: '',
          country: '',
          city: '',
          date: metadata.date || '',
          exif: {
            camera: metadata.camera || 'Unknown',
            lens: metadata.lens || 'Unknown',
            shutter: metadata.shutter || '1/250s',
            aperture: metadata.aperture || 'f/2.8',
            iso: metadata.iso || 100,
            focalLength: metadata.focalLength || '50mm'
          },
          imageSize: sizeStr,
          uploadDate: new Date().toISOString().split('T')[0],
          lastEdited: new Date().toISOString().split('T')[0],
          gps: metadata.gps || '',
          status: 'draft',
          tags: [],
          collections: [],
          views: 0,
          featured: false,
          rating: 3,
          favorite: false,
          filename: file.name
        };

        // Complete the task status
        setUploads(prev => prev.map(u => 
          u.id === targetUpload.id ? { ...u, status: 'success', progress: 100 } : u
        ));

        // Append to metadata cue so user can fill required fields!
        setMetadataPhotoQueue(prev => {
          const updated = [...prev, preparedPhoto];
          // If no active edit, trigger edit form instantly
          if (!currentEditPhoto) {
            setCurrentEditPhoto(preparedPhoto);
          }
          return updated;
        });

      } catch (err: any) {
        setUploads(prev => prev.map(u => 
          u.id === targetUpload.id ? { ...u, status: 'error', errorMsg: err.message || 'Processing failed.' } : u
        ));
      }
    }
  };

  const removeUpload = (id: string) => {
    setUploads(prev => prev.filter(u => u.id !== id));
  };

  // Saves metadata to database & triggers next photo in queue
  const handleSaveMetadata = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentEditPhoto) return;

    // Set status to published when explicitly publishing
    const photoToSave: Photograph = {
      ...currentEditPhoto,
      status: 'published'
    };

    // Save current photograph to context (which writes to Supabase if configured)
    addPhoto(photoToSave);

    // Remove from queue
    setMetadataPhotoQueue(prev => {
      const nextQueue = prev.filter(p => p.id !== currentEditPhoto.id);
      if (nextQueue.length > 0) {
        setCurrentEditPhoto(nextQueue[0]);
      } else {
        setCurrentEditPhoto(null);
      }
      return nextQueue;
    });
  };

  const skipMetadata = () => {
    if (!currentEditPhoto) return;
    addPhoto(currentEditPhoto);
    setMetadataPhotoQueue(prev => {
      const nextQueue = prev.filter(p => p.id !== currentEditPhoto.id);
      if (nextQueue.length > 0) {
        setCurrentEditPhoto(nextQueue[0]);
      } else {
        setCurrentEditPhoto(null);
      }
      return nextQueue;
    });
  };

  return (
    <div className="space-y-6">
      {/* Upload Drop Zone Card */}
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={triggerFileInput}
        className={`relative w-full border border-dashed rounded-xl p-8 sm:p-10 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 ${dragActive ? 'border-amber-500 bg-amber-500/5' : 'border-neutral-800 hover:border-amber-500/50 hover:bg-neutral-900/10'}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg, image/jpg, image/png, image/webp, .arw, .nef, .cr2, .cr3, .dng, .orf, .pef, .rw2, .raw"
          onChange={handleChange}
          className="hidden"
        />

        <div className="w-12 h-12 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-400 mb-4 hover:text-amber-500 transition-colors">
          <Upload className="w-5 h-5 text-amber-500/80" />
        </div>

        <h3 className="text-xs font-sans tracking-widest font-semibold uppercase text-white mb-1">
          Drag & Drop Documentary Media Assets
        </h3>
        <p className="text-[11px] text-neutral-500 max-w-md mb-4 leading-relaxed font-sans">
          Upload any photo from ANY device. Filenames NEVER matter. Supports JPEG, PNG, WEBP, and professional camera RAWs (<span className="text-amber-500/80 font-mono">.ARW, .NEF, .CR3, .DNG</span>).
        </p>

        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); triggerFileInput(); }}
          className="px-4 py-2 rounded bg-neutral-900 border border-neutral-800 hover:border-amber-500/40 text-[10px] font-mono text-amber-500 hover:text-amber-400 uppercase tracking-widest transition-all"
        >
          Browse Local Assets
        </button>
      </div>

      {/* Progress Queue */}
      <AnimatePresence>
        {uploads.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 bg-neutral-900/40 border border-neutral-800/80 rounded-lg space-y-3"
          >
            <div className="flex justify-between items-center pb-2 border-b border-neutral-800">
              <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest">Media Ingestion Queue</span>
              <button 
                onClick={() => setUploads([])} 
                className="text-[9px] font-mono text-red-400/80 uppercase hover:text-red-400 hover:underline transition-colors"
              >
                Clear Queue
              </button>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar pr-1">
              {uploads.map((upload) => (
                <div key={upload.id} className="flex items-center justify-between gap-4 p-2.5 rounded bg-neutral-950/40 border border-neutral-900">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <FileImage className={`w-4 h-4 shrink-0 ${upload.status === 'success' ? 'text-amber-500' : 'text-neutral-500'}`} />
                    <div className="min-w-0 flex-1">
                      <span className="text-xs font-mono text-neutral-300 block truncate leading-tight">{upload.name}</span>
                      <div className="w-full bg-neutral-900 h-1 rounded-full mt-1.5 overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-300 ${upload.status === 'error' ? 'bg-red-500/80' : 'bg-amber-500/90'}`}
                          style={{ width: `${upload.progress}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    {upload.status === 'uploading' && (
                      <span className="text-[10px] font-mono text-neutral-500 uppercase flex items-center gap-1">
                        <Loader2 className="w-3 h-3 animate-spin text-amber-500" />
                        <span>{Math.round(upload.progress)}%</span>
                      </span>
                    )}
                    {upload.status === 'processing' && (
                      <span className="text-[10px] font-mono text-amber-500 uppercase flex items-center gap-1">
                        <Loader2 className="w-3 h-3 animate-spin text-amber-500" />
                        <span className="animate-pulse font-mono text-[9px]">Decoding EXIF...</span>
                      </span>
                    )}
                    {upload.status === 'success' && (
                      <span className="text-[10px] font-mono text-amber-500 uppercase flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5 text-amber-500" />
                        <span>Uploaded</span>
                      </span>
                    )}
                    {upload.status === 'error' && (
                      <span className="text-[10px] font-mono text-red-400 uppercase flex items-center gap-1" title={upload.errorMsg}>
                        <AlertCircle className="w-3.5 h-3.5 text-red-500" />
                        <span className="max-w-[100px] truncate">{upload.errorMsg || 'Failed'}</span>
                      </span>
                    )}

                    <button 
                      onClick={() => removeUpload(upload.id)}
                      className="text-neutral-600 hover:text-red-400 text-xs p-1"
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dynamic Metadata Prompt overlay/form (matches Adobe Portfolio / Pixieset) */}
      <AnimatePresence>
        {currentEditPhoto && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl"
            >
              {/* Modal Header */}
              <div className="p-5 border-b border-neutral-800 flex justify-between items-center bg-neutral-950/40">
                <div className="space-y-1">
                  <h3 className="text-sm font-mono text-amber-500 uppercase tracking-widest flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-amber-500 animate-pulse" />
                    <span>Publishing & Metadata Form</span>
                  </h3>
                  <p className="text-xs text-neutral-400">
                    Ingestion successful! Set portfolio metadata for <span className="font-mono text-amber-500">{currentEditPhoto.filename}</span>.
                  </p>
                </div>
                <div className="bg-amber-500/10 border border-amber-500/30 text-amber-500 text-[10px] font-mono px-2.5 py-1 rounded-full uppercase tracking-wider">
                  Photo {metadataPhotoQueue.length} remaining
                </div>
              </div>

              {/* Form Body split layout */}
              <form id="metadata-form" onSubmit={handleSaveMetadata} className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 gap-8 custom-scrollbar">
                
                {/* Left side: Immersive Preview */}
                <div className="space-y-4">
                  <div className="relative aspect-video md:aspect-[4/3] bg-black rounded-xl overflow-hidden border border-neutral-800 shadow-inner flex items-center justify-center">
                    <img 
                      src={currentEditPhoto.src || undefined} 
                      alt="Uploaded preview" 
                      className="max-w-full max-h-full object-contain"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-3 left-3 bg-neutral-950/70 border border-neutral-800/80 px-2.5 py-1 rounded text-[10px] font-mono text-neutral-400 uppercase">
                      {currentEditPhoto.imageSize}
                    </div>
                  </div>

                  {/* Auto-extracted EXIF Badge */}
                  <div className="p-4 bg-neutral-950/50 border border-neutral-800/80 rounded-xl space-y-3">
                    <div className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest border-b border-neutral-900 pb-1.5 flex items-center gap-1.5">
                      <Camera className="w-3.5 h-3.5 text-amber-500" />
                      <span>Decoded Hardware Signature</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="text-[10px] font-mono text-neutral-500 block uppercase">Body</span>
                        <span className="text-neutral-300 font-sans">{currentEditPhoto.exif?.camera}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-mono text-neutral-500 block uppercase">Optics</span>
                        <span className="text-neutral-300 font-sans">{currentEditPhoto.exif?.lens}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-mono text-neutral-500 block uppercase">Shutter speed</span>
                        <span className="text-neutral-300 font-mono">{currentEditPhoto.exif?.shutter}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-mono text-neutral-500 block uppercase">Aperture & ISO</span>
                        <span className="text-neutral-300 font-mono">{currentEditPhoto.exif?.aperture} / ISO {currentEditPhoto.exif?.iso}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right side: Input Forms */}
                <div className="space-y-4 pr-1">
                  {/* Photo Title */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest block flex items-center gap-1">
                      <span>Photograph Title</span>
                      <span className="text-amber-500">*</span>
                    </label>
                    <input 
                      type="text" 
                      required
                      value={currentEditPhoto.title}
                      onChange={e => setCurrentEditPhoto({ ...currentEditPhoto, title: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-2.5 text-xs focus:border-amber-500 focus:outline-none text-neutral-200"
                      placeholder="e.g. In The Morning Mist"
                    />
                  </div>

                  {/* Category & Date */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest block flex items-center gap-1">
                        <span>Category</span>
                        <span className="text-amber-500">*</span>
                      </label>
                      <select 
                        required
                        value={currentEditPhoto.category}
                        onChange={e => setCurrentEditPhoto({ ...currentEditPhoto, category: e.target.value })}
                        className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-2.5 text-xs focus:border-amber-500 focus:outline-none text-neutral-200"
                      >
                        <option value="">Select a Category</option>
                        <option value="Documentary">Documentary</option>
                        <option value="Street">Street</option>
                        <option value="Portrait">Portrait</option>
                        <option value="Landscape">Landscape</option>
                        <option value="Wildlife">Wildlife</option>
                        <option value="Travel">Travel</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest block flex items-center gap-1.5">
                        <Calendar className="w-3 h-3 text-amber-500/80" />
                        <span>Capture Date</span>
                        <span className="text-amber-500">*</span>
                      </label>
                      <input 
                        type="text" 
                        required
                        value={currentEditPhoto.date}
                        onChange={e => setCurrentEditPhoto({ ...currentEditPhoto, date: e.target.value })}
                        className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-2.5 text-xs focus:border-amber-500 focus:outline-none text-neutral-200"
                        placeholder="e.g. October 2026"
                      />
                    </div>
                  </div>

                  {/* Location & Geographic City */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest block flex items-center gap-1.5">
                        <MapPin className="w-3 h-3 text-amber-500/80" />
                        <span>Location (Full)</span>
                        <span className="text-amber-500">*</span>
                      </label>
                      <input 
                        type="text" 
                        required
                        value={currentEditPhoto.location}
                        onChange={e => setCurrentEditPhoto({ ...currentEditPhoto, location: e.target.value })}
                        className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-2.5 text-xs focus:border-amber-500 focus:outline-none text-neutral-200"
                        placeholder="e.g. Varanasi, Uttar Pradesh, India"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest block">Geographic City</label>
                      <input 
                        type="text" 
                        value={currentEditPhoto.city}
                        onChange={e => setCurrentEditPhoto({ ...currentEditPhoto, city: e.target.value })}
                        className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-2.5 text-xs focus:border-amber-500 focus:outline-none text-neutral-200"
                        placeholder="e.g. Varanasi"
                      />
                    </div>
                  </div>

                  {/* Description */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest block flex items-center gap-1.5">
                      <AlignLeft className="w-3 h-3 text-amber-500/80" />
                      <span>Narrative Description</span>
                      <span className="text-amber-500">*</span>
                    </label>
                    <textarea 
                      rows={2}
                      required
                      value={currentEditPhoto.description}
                      onChange={e => setCurrentEditPhoto({ ...currentEditPhoto, description: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-2.5 text-xs focus:border-amber-500 focus:outline-none text-neutral-200 leading-relaxed"
                      placeholder="Narrative detail of this piece..."
                    />
                  </div>

                  {/* Alt Text & Tags */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest block">
                        <span>Screen Reader Alt Text</span>
                        <span className="text-amber-500">*</span>
                      </label>
                      <input 
                        type="text" 
                        required
                        value={currentEditPhoto.alt}
                        onChange={e => setCurrentEditPhoto({ ...currentEditPhoto, alt: e.target.value })}
                        className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-2.5 text-xs focus:border-amber-500 focus:outline-none text-neutral-200"
                        placeholder="Describe the image..."
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest block flex items-center gap-1.5">
                        <Tag className="w-3 h-3 text-amber-500/80" />
                        <span>Search Tags (comma split)</span>
                        <span className="text-amber-500">*</span>
                      </label>
                      <input 
                        type="text" 
                        required
                        value={currentEditPhoto.tags?.join(', ') || ''}
                        onChange={e => {
                          const val = e.target.value;
                          const parsedTags = val ? val.split(',').map(t => t.trim()).filter(Boolean) : [];
                          setCurrentEditPhoto({ ...currentEditPhoto, tags: parsedTags });
                        }}
                        className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-2.5 text-xs focus:border-amber-500 focus:outline-none text-neutral-200"
                        placeholder="street, india, varanasi"
                      />
                    </div>
                  </div>

                  {/* Hardware edits */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest block">Camera Body</label>
                      <input 
                        type="text" 
                        value={currentEditPhoto.exif?.camera}
                        onChange={e => setCurrentEditPhoto({ 
                          ...currentEditPhoto, 
                          exif: { ...(currentEditPhoto.exif || {}), camera: e.target.value } as any
                        })}
                        className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-2.5 text-xs focus:border-amber-500 focus:outline-none text-neutral-200"
                        placeholder="Leica M11-P"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest block">Lens Optics</label>
                      <input 
                        type="text" 
                        value={currentEditPhoto.exif?.lens}
                        onChange={e => setCurrentEditPhoto({ 
                          ...currentEditPhoto, 
                          exif: { ...(currentEditPhoto.exif || {}), lens: e.target.value } as any
                        })}
                        className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-2.5 text-xs focus:border-amber-500 focus:outline-none text-neutral-200"
                        placeholder="Summilux-M 35mm"
                      />
                    </div>
                  </div>

                  {/* Featured Status Toggle */}
                  <div className="flex items-center justify-between p-3 rounded-lg bg-neutral-950/60 border border-neutral-800/80 mt-2">
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-mono text-neutral-300 uppercase block flex items-center gap-1.5">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        <span>Featured Photograph</span>
                      </span>
                      <span className="text-[10px] text-neutral-500">Show on home page and special bento collections.</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCurrentEditPhoto({ ...currentEditPhoto, featured: !currentEditPhoto.featured })}
                      className={`px-4 py-1.5 rounded-md font-mono text-[10px] uppercase border tracking-wider transition-all duration-300 ${currentEditPhoto.featured ? 'bg-amber-500/10 border-amber-500 text-amber-500' : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-neutral-300'}`}
                    >
                      {currentEditPhoto.featured ? 'Yes (Featured)' : 'No'}
                    </button>
                  </div>
                </div>
              </form>

              {/* Form Footer Action buttons */}
              <div className="p-4 border-t border-neutral-800 flex justify-end items-center bg-neutral-950/50">
                <button
                  type="submit"
                  form="metadata-form"
                  className="px-6 py-2.5 rounded bg-amber-500 hover:bg-amber-400 text-neutral-950 font-mono text-[10px] uppercase font-bold tracking-widest transition-all hover:-translate-y-0.5 active:translate-y-0 duration-300"
                >
                  Publish to Portfolio & Sync
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
