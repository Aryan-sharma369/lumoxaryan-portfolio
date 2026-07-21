import { createClient } from '@supabase/supabase-js';
import { Photograph } from '../types';

// Read credentials from Vite environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// A simple utility to check if Supabase is fully configured
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

// Initialize Supabase client
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Table & Storage Bucket Names
export const PHOTOS_TABLE = 'photos';
export const SETTINGS_TABLE = 'settings';
export const STORAGE_BUCKET = 'photos';

/**
 * Format a photo object from database row to Photograph interface
 */
export function formatPhotoFromDb(row: any): Photograph {
  if (!row) {
    return {
      id: '',
      src: '',
      alt: '',
      category: 'street',
      title: 'Untitled',
      description: '',
      location: '',
      date: new Date().toISOString().split('T')[0],
      exif: {
        camera: 'Unknown',
        lens: 'Unknown',
        shutter: '1/125s',
        aperture: 'f/2.8',
        iso: 100,
        focalLength: '50mm',
      },
      featured: false,
      imageSize: '2.4 MB',
      uploadDate: new Date().toISOString().split('T')[0],
      tags: [],
      collections: [],
      status: 'published',
      copyright: 'Aryan Sharma Photography © 2026',
      watermarkEnabled: false,
      views: 0,
      subtitle: '',
      country: '',
      city: '',
      rating: 3,
      favorite: false,
      lastEdited: new Date().toISOString().split('T')[0],
      filename: 'DSC_0000.JPG'
    };
  }

  let exif = {
    camera: row.camera || 'Unknown',
    lens: row.lens || 'Unknown',
    shutter: row.shutter || '1/125s',
    aperture: row.aperture || 'f/2.8',
    iso: row.iso || 100,
    focalLength: row.focal_length || '50mm',
  };

  // Handle nested or serialized EXIF
  if (row.exif) {
    try {
      exif = typeof row.exif === 'string' ? JSON.parse(row.exif) : row.exif;
    } catch (e) {
      console.warn('Failed to parse EXIF JSON from DB row', e);
    }
  }

  let tags = [];
  if (row.tags) {
    try {
      tags = typeof row.tags === 'string' ? JSON.parse(row.tags) : row.tags;
      if (!Array.isArray(tags)) tags = String(row.tags).split(',').map(t => t.trim());
    } catch {
      if (Array.isArray(row.tags)) tags = row.tags;
    }
  }

  let collections = [];
  if (row.collections) {
    try {
      collections = typeof row.collections === 'string' ? JSON.parse(row.collections) : row.collections;
      if (!Array.isArray(collections)) collections = String(row.collections).split(',').map(c => c.trim());
    } catch {
      if (Array.isArray(row.collections)) collections = row.collections;
    }
  }

  return {
    id: String(row.id),
    src: row.image_url || row.src || '',
    alt: row.alt_text || row.alt || '',
    category: row.category || 'street',
    title: row.title || 'Untitled',
    description: row.description || '',
    location: row.location || '',
    date: row.date || new Date().toISOString().split('T')[0],
    exif,
    featured: Boolean(row.featured),
    imageSize: row.image_size || '2.4 MB',
    uploadDate: row.upload_date || row.created_at?.split('T')[0] || new Date().toISOString().split('T')[0],
    tags,
    collections,
    status: row.status || 'published',
    copyright: row.copyright || 'Aryan Sharma Photography © 2026',
    watermarkEnabled: Boolean(row.watermark_enabled),
    views: Number(row.views || 0),
    subtitle: row.subtitle || '',
    country: row.country || '',
    city: row.city || '',
    rating: Number(row.rating || 3),
    favorite: Boolean(row.favorite),
    lastEdited: row.last_edited || new Date().toISOString().split('T')[0],
    filename: row.filename || 'DSC_0000.JPG',
    focusPoint: row.focus_point || 'center',
    cropX: row.crop_x !== undefined && row.crop_x !== null ? Number(row.crop_x) : undefined,
    cropY: row.crop_y !== undefined && row.crop_y !== null ? Number(row.crop_y) : undefined,
    cropScale: row.crop_scale !== undefined && row.crop_scale !== null ? Number(row.crop_scale) : undefined,
    brightness: row.brightness !== undefined && row.brightness !== null ? Number(row.brightness) : undefined,
    contrast: row.contrast !== undefined && row.contrast !== null ? Number(row.contrast) : undefined,
    overlayOpacity: row.overlay_opacity !== undefined && row.overlay_opacity !== null ? Number(row.overlay_opacity) : undefined,
    displayOrder: row.display_order !== undefined && row.display_order !== null ? Number(row.display_order) : undefined,
  };
}

/**
 * Format a Photograph object into a database row
 */
export function formatPhotoForDb(photo: Photograph) {
  return {
    id: photo.id,
    title: photo.title,
    category: photo.category,
    location: photo.location,
    description: photo.description,
    date: photo.date,
    featured: photo.featured || false,
    alt_text: photo.alt || '',
    camera: photo.exif?.camera || 'Unknown',
    lens: photo.exif?.lens || 'Unknown',
    shutter: photo.exif?.shutter || '1/125s',
    aperture: photo.exif?.aperture || 'f/2.8',
    iso: photo.exif?.iso || 100,
    focal_length: photo.exif?.focalLength || '50mm',
    tags: JSON.stringify(photo.tags || []),
    collections: JSON.stringify(photo.collections || []),
    image_url: photo.src,
    image_size: photo.imageSize || '2.4 MB',
    upload_date: photo.uploadDate || new Date().toISOString().split('T')[0],
    status: photo.status || 'published',
    copyright: photo.copyright || 'Aryan Sharma Photography © 2026',
    watermark_enabled: photo.watermarkEnabled || false,
    views: photo.views || 0,
    subtitle: photo.subtitle || '',
    country: photo.country || '',
    city: photo.city || '',
    rating: photo.rating || 3,
    favorite: photo.favorite || false,
    last_edited: photo.lastEdited || new Date().toISOString().split('T')[0],
    filename: photo.filename || 'DSC_0000.JPG',
    focus_point: photo.focusPoint || 'center',
    exif: JSON.stringify(photo.exif), // Serialized EXIF for simple fallbacks
    crop_x: photo.cropX !== undefined ? photo.cropX : null,
    crop_y: photo.cropY !== undefined ? photo.cropY : null,
    crop_scale: photo.cropScale !== undefined ? photo.cropScale : null,
    brightness: photo.brightness !== undefined ? photo.brightness : null,
    contrast: photo.contrast !== undefined ? photo.contrast : null,
    overlay_opacity: photo.overlayOpacity !== undefined ? photo.overlayOpacity : null,
    display_order: photo.displayOrder !== undefined ? photo.displayOrder : null,
  };
}

/**
 * Fetch all photographs from Supabase database
 */
export async function fetchPhotosFromSupabase(): Promise<Photograph[]> {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase
    .from(PHOTOS_TABLE)
    .select('*')
    .order('upload_date', { ascending: false });

  if (error) {
    console.error('Error fetching photos from Supabase:', error);
    throw error;
  }

  return (data || []).map(formatPhotoFromDb);
}

/**
 * Upload an image file directly to Supabase Storage and return its public URL
 */
export async function uploadToSupabaseStorage(
  file: File,
  onProgress?: (percent: number) => void
): Promise<{ url: string; filename: string }> {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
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

  const fileExt = file.name.split('.').pop() || 'jpg';
  const uniqueName = `${generateUUID()}.${fileExt}`;

  // Direct upload with simple progress simulation if xhr upload is blocked or for smooth UI feedback
  // Note: supabase storage uses standard fetch under the hood, but we can track approximate progress
  let progressInterval: NodeJS.Timeout;
  if (onProgress) {
    let pct = 5;
    onProgress(pct);
    progressInterval = setInterval(() => {
      pct = Math.min(pct + Math.floor(Math.random() * 15) + 5, 95);
      onProgress(pct);
    }, 200);
  }

  const { data, error: initialError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(uniqueName, file, {
      cacheControl: '3600',
      upsert: false
    });

  let error = initialError;

  if (error) {
    const errMsg = error.message?.toLowerCase() || '';
    const isBucketError = errMsg.includes('bucket') || errMsg.includes('not found') || errMsg.includes('does not exist');

    if (isBucketError) {
      console.warn(`Bucket "${STORAGE_BUCKET}" not found. Attempting to auto-create...`);
      try {
        const { error: createError } = await supabase.storage.createBucket(STORAGE_BUCKET, {
          public: true,
          fileSizeLimit: 10485760, // 10MB limit
          allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/jpg']
        });

        if (!createError) {
          console.info(`Bucket "${STORAGE_BUCKET}" successfully created! Retrying upload...`);
          const { error: retryError } = await supabase.storage
            .from(STORAGE_BUCKET)
            .upload(uniqueName, file, {
              cacheControl: '3600',
              upsert: false
            });

          error = retryError;
        } else {
          console.error('Failed to auto-create bucket:', createError.message || createError);
          console.warn('To resolve this, please copy and run the SQL setup script from the "Supabase Integration Status" troubleshooter at the bottom of the Media Library.');
        }
      } catch (createEx: any) {
        console.error('Exception during bucket creation:', createEx.message || createEx);
      }
    }
  }

  if (progressInterval!) clearInterval(progressInterval);

  if (error) {
    console.error('Supabase Storage Upload Error:', error.message || error);
    console.warn('Falling back to direct Base64 Data URL database hosting so the portfolio remains fully functional!');

    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = err => reject(err);
      });

      if (onProgress) {
        onProgress(100);
      }

      return {
        url: dataUrl,
        filename: uniqueName
      };
    } catch (fallbackErr) {
      console.error('Base64 fallback failed:', fallbackErr);
      throw error;
    }
  }

  if (onProgress) {
    onProgress(100);
  }

  // Retrieve public URL
  const { data: { publicUrl } } = supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(uniqueName);

  return {
    url: publicUrl,
    filename: uniqueName
  };
}

/**
 * Save photograph metadata row to Supabase Database
 */
export async function savePhotoMetadataToSupabase(photo: Photograph): Promise<Photograph> {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const dbRow = formatPhotoForDb(photo);

  const { data, error } = await supabase
    .from(PHOTOS_TABLE)
    .upsert([dbRow], { onConflict: 'id' })
    .select();

  if (error) {
    console.error('Error saving photo metadata to Supabase:', error.message || error);
    console.warn('To resolve this, please copy and run the SQL setup script from the "Supabase Integration Status" troubleshooter at the bottom of the Media Library.');
    throw error;
  }

  if (!data || data.length === 0 || !data[0]) {
    console.warn('Upsert was successful, but the row could not be read back (e.g. Row Level Security limits select). Returning original photo details.');
    return photo;
  }

  return formatPhotoFromDb(data[0]);
}

/**
 * Delete a photo metadata row from Supabase Database
 */
export async function deletePhotoFromSupabase(id: string): Promise<void> {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { error } = await supabase
    .from(PHOTOS_TABLE)
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting photo from Supabase:', error);
    throw error;
  }
}

/**
 * Update system settings (like Hero cover image URL)
 */
export async function saveSettingToSupabase(key: string, value: any): Promise<void> {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { error } = await supabase
    .from(SETTINGS_TABLE)
    .upsert([{ key, value: JSON.stringify(value), updated_at: new Date().toISOString() }], { onConflict: 'key' });

  if (error) {
    console.error('Error saving setting to Supabase:', error);
    throw error;
  }
}

/**
 * Fetch a setting by its key
 */
export async function fetchSettingFromSupabase(key: string): Promise<any | null> {
  if (!supabase) {
    return null;
  }

  const { data, error } = await supabase
    .from(SETTINGS_TABLE)
    .select('value')
    .eq('key', key)
    .single();

  if (error) {
    // If table doesn't exist or setting not found, return null
    return null;
  }

  try {
    return data?.value ? JSON.parse(data.value) : null;
  } catch {
    return data?.value || null;
  }
}
