/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { Photograph } from '../../types';
import { PHOTOGRAPHS, resolveAsset } from '../../data';
import { 
  isSupabaseConfigured, 
  fetchPhotosFromSupabase, 
  savePhotoMetadataToSupabase, 
  deletePhotoFromSupabase 
} from '../../lib/supabaseClient';

export interface FilterState {
  category: string;
  collection: string;
  camera: string;
  lens: string;
  country: string;
  city: string;
  year: string;
  month: string;
  status: string; // 'all', 'draft', 'published', 'archived'
  featured: string; // 'all', 'featured', 'standard'
  favorite: string; // 'all', 'favorite', 'standard'
  rating: string; // 'all', '1', '2', '3', '4', '5'
}

export interface StorageStats {
  totalPhotos: number;
  featuredPhotos: number;
  draftPhotos: number;
  publishedPhotos: number;
  archivedPhotos: number;
  collectionsCount: number;
  storageUsed: string;
  lastUpload: string;
}

interface MediaContextType {
  photos: Photograph[];
  filteredPhotos: Photograph[];
  selectedIds: string[];
  searchQuery: string;
  filters: FilterState;
  sortBy: string; // 'newest', 'oldest', 'alpha', 'recently_edited', 'featured', 'views', 'manual'
  
  setPhotos: React.Dispatch<React.SetStateAction<Photograph[]>>;
  setSelectedIds: React.Dispatch<React.SetStateAction<string[]>>;
  setSearchQuery: (query: string) => void;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  resetFilters: () => void;
  setSortBy: (sort: string) => void;
  
  // Basic operations
  addPhoto: (photo: Photograph) => void;
  updatePhoto: (id: string, updated: Partial<Photograph>) => void;
  deletePhoto: (id: string) => void;
  duplicatePhoto: (id: string) => void;
  replaceImage: (id: string, newSrc: string, newSize: string) => void;
  reorderPhotos: (startIndex: number, endIndex: number) => void;
  
  // Bulk operations
  bulkDelete: () => void;
  bulkMoveCategory: (category: Photograph['category']) => void;
  bulkAddCollection: (collection: string) => void;
  bulkRemoveCollection: (collection: string) => void;
  bulkToggleFeature: (featured: boolean) => void;
  bulkToggleStatus: (status: 'draft' | 'published' | 'archived') => void;
  bulkToggleFavorite: (favorite: boolean) => void;
  bulkSetRating: (rating: number) => void;
  bulkExportMetadata: () => void;
  
  // Dynamic lookup helper lists
  allCollections: string[];
  allCameras: string[];
  allLenses: string[];
  allCountries: string[];
  allCities: string[];
  allYears: string[];
  allMonths: string[];
  
  // Live statistics
  stats: StorageStats;
  isSupabaseConnected: boolean;
  supabaseLoading: boolean;
  supabaseError: string | null;
}

const MediaContext = createContext<MediaContextType | undefined>(undefined);

export function useMedia() {
  const context = useContext(MediaContext);
  if (!context) {
    throw new Error('useMedia must be used within a MediaProvider');
  }
  return context;
}

const DEFAULT_FILTERS: FilterState = {
  category: 'all',
  collection: 'all',
  camera: 'all',
  lens: 'all',
  country: 'all',
  city: 'all',
  year: 'all',
  month: 'all',
  status: 'all',
  featured: 'all',
  favorite: 'all',
  rating: 'all'
};

export const MediaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [photos, setPhotos] = useState<Photograph[]>(() => {
    const local = localStorage.getItem('lumox_photographs');
    if (local) {
      try {
        const parsed = JSON.parse(local) as Photograph[];
        return parsed.map((p, idx) => {
          // Geolocation parsing helpers to backfill Country and City if missing
          let country = p.country;
          let city = p.city;
          if (!country || !city) {
            const locParts = p.location ? p.location.split(',') : [];
            if (locParts.length >= 2) {
              city = locParts[0].trim();
              country = locParts[locParts.length - 1].trim();
            } else if (locParts.length === 1) {
              city = locParts[0].trim();
              country = 'India';
            } else {
              city = 'Unknown';
              country = 'Unknown';
            }
          }

          return {
            ...p,
            src: resolveAsset(p.src),
            imageSize: p.imageSize || '2.4 MB',
            uploadDate: p.uploadDate || new Date(Date.now() - idx * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            status: p.status || 'published',
            tags: p.tags || [p.category, city.toLowerCase()],
            collections: p.collections || (p.location && p.location.includes('Varanasi') ? ['Varanasi'] : ['Travel']),
            copyright: p.copyright || 'Aryan Sharma Photography © 2026',
            watermarkEnabled: p.watermarkEnabled !== undefined ? p.watermarkEnabled : false,
            views: p.views || Math.floor(Math.random() * 450) + 50,
            subtitle: p.subtitle || `Documentary Series: ${city}`,
            country,
            city,
            rating: p.rating || Math.floor(Math.random() * 3) + 3, // default high ratings for portfolio fallback
            favorite: p.favorite !== undefined ? p.favorite : (p.featured || false),
            lastEdited: p.lastEdited || p.uploadDate || new Date().toISOString().split('T')[0],
            filename: p.filename || `DSC_${1000 + idx}.JPG`
          };
        });
      } catch (e) {
        console.error('Failed to parse photographs from localStorage', e);
      }
    }
    
    // Fallback to static PHOTOGRAPHS, backfilling default fields for Mam
    return PHOTOGRAPHS.map((p, idx) => {
      let country = p.country;
      let city = p.city;
      if (!country || !city) {
        const locParts = p.location ? p.location.split(',') : [];
        if (locParts.length >= 2) {
          city = locParts[0].trim();
          country = locParts[locParts.length - 1].trim();
        } else {
          city = p.location || 'Varanasi';
          country = 'India';
        }
      }

      return {
        ...p,
        src: resolveAsset(p.src),
        imageSize: p.imageSize || '2.4 MB',
        uploadDate: p.uploadDate || new Date(Date.now() - idx * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: p.status || 'published',
        tags: p.tags || [p.category, city.toLowerCase()],
        collections: p.collections || (p.location && p.location.includes('Varanasi') ? ['Varanasi'] : ['Travel']),
        copyright: p.copyright || 'Aryan Sharma Photography © 2026',
        watermarkEnabled: p.watermarkEnabled !== undefined ? p.watermarkEnabled : false,
        views: p.views || Math.floor(Math.random() * 450) + 50,
        subtitle: p.subtitle || `Documentary Series: ${city}`,
        country,
        city,
        rating: p.rating || Math.floor(Math.random() * 3) + 3,
        favorite: p.favorite !== undefined ? p.favorite : (p.featured || false),
        lastEdited: p.lastEdited || p.uploadDate || new Date().toISOString().split('T')[0],
        filename: p.filename || `DSC_${1000 + idx}.JPG`
      };
    });
  });

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [sortBy, setSortBy] = useState('newest');

  const [supabaseLoading, setSupabaseLoading] = useState(false);
  const [supabaseError, setSupabaseError] = useState<string | null>(null);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('lumox_photographs', JSON.stringify(photos));
      window.dispatchEvent(new Event('storage'));
    } catch (e) {
      console.warn('LocalStorage sync failed (possibly QuotaExceededError due to large base64 fallback images):', e);
      // Strip out giant base64 data URLs to prevent QuotaExceeded crash, keeping data in memory state intact!
      try {
        const lighterPhotos = photos.map(p => {
          if (p.src?.startsWith('data:image/')) {
            return { ...p, src: '' }; // Strip giant image source for cache persistence only
          }
          return p;
        });
        localStorage.setItem('lumox_photographs', JSON.stringify(lighterPhotos));
        window.dispatchEvent(new Event('storage'));
      } catch (innerErr) {
        console.error('Failed to sync even lighter photos array to localStorage:', innerErr);
      }
    }
  }, [photos]);

  // Fetch from Supabase on mount
  useEffect(() => {
    if (isSupabaseConfigured) {
      setSupabaseLoading(true);
      fetchPhotosFromSupabase()
        .then(data => {
          if (data && data.length > 0) {
            setPhotos(data);
          } else {
            // Seeding if Supabase table is empty
            console.log('Supabase photos table is empty, seeding defaults...');
            const seedPromises = photos.map(photo => savePhotoMetadataToSupabase(photo));
            Promise.all(seedPromises)
              .then(() => {
                console.log('Seeding successful!');
                setSupabaseError(null);
              })
              .catch(err => {
                console.error('Failed to seed Supabase photos table:', err);
                setSupabaseError(`Failed to seed Supabase photos table: ${err.message || err}. This is likely due to Row Level Security (RLS) policies. Please run the setup SQL in your Supabase SQL Editor.`);
              });
          }
          setSupabaseError(null);
        })
        .catch(err => {
          console.error('Supabase fetch failed, falling back to local cache/data:', err);
          setSupabaseError(err.message || 'Supabase Connection Error');
        })
        .finally(() => {
          setSupabaseLoading(false);
        });
    }
  }, []);

  // Handle cross-tab or cross-window updates
  useEffect(() => {
    const handleStorageChange = (e: Event) => {
      // Only process real StorageEvents from other tabs/windows to prevent self-overwriting memory state
      if (typeof StorageEvent !== 'undefined' && !(e instanceof StorageEvent)) {
        return;
      }
      const local = localStorage.getItem('lumox_photographs');
      if (local) {
        try {
          const parsed = JSON.parse(local) as Photograph[];
          const resolvedParsed = parsed.map(photo => ({
            ...photo,
            src: resolveAsset(photo.src)
          }));
          if (JSON.stringify(resolvedParsed) !== JSON.stringify(photos)) {
            setPhotos(resolvedParsed);
          }
        } catch (e) {
          console.error(e);
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [photos]);

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setSearchQuery('');
  };

  // Derive filter lookup lists dynamically from photographs
  const {
    allCollections,
    allCameras,
    allLenses,
    allCountries,
    allCities,
    allYears,
    allMonths
  } = useMemo(() => {
    const collectionsSet = new Set<string>([
      'Varanasi', 'Ladakh', 'Punjab', 'Markets', 'Portrait Series', 
      'Monsoon', 'Village Life', 'People', 'Travel', 'Architecture'
    ]);
    const camerasSet = new Set<string>();
    const lensesSet = new Set<string>();
    const countriesSet = new Set<string>();
    const citiesSet = new Set<string>();
    const yearsSet = new Set<string>();
    const monthsSet = new Set<string>();

    photos.forEach(p => {
      if (p.collections) p.collections.forEach(c => collectionsSet.add(c));
      if (p.exif?.camera) camerasSet.add(p.exif.camera);
      if (p.exif?.lens) lensesSet.add(p.exif.lens);
      if (p.country) countriesSet.add(p.country);
      if (p.city) citiesSet.add(p.city);
      
      // Parse dates (e.g. "April 2026" or "2026-04-12")
      if (p.date) {
        const parts = p.date.split(' ');
        if (parts.length === 2) {
          monthsSet.add(parts[0]);
          yearsSet.add(parts[1]);
        } else {
          const yrMatch = p.date.match(/\d{4}/);
          if (yrMatch) yearsSet.add(yrMatch[0]);
          const moMatch = p.date.match(/[A-Za-z]+/);
          if (moMatch) monthsSet.add(moMatch[0]);
        }
      }
    });

    return {
      allCollections: Array.from(collectionsSet).sort(),
      allCameras: Array.from(camerasSet).sort(),
      allLenses: Array.from(lensesSet).sort(),
      allCountries: Array.from(countriesSet).sort(),
      allCities: Array.from(citiesSet).sort(),
      allYears: Array.from(yearsSet).sort((a, b) => b.localeCompare(a)), // Newest year first
      allMonths: Array.from(monthsSet).sort()
    };
  }, [photos]);

  // Real-time Storage Stats
  const stats = useMemo(() => {
    let featured = 0;
    let draft = 0;
    let published = 0;
    let archived = 0;
    let totalBytes = 0;
    let newestDate = '';

    photos.forEach(p => {
      if (p.featured) featured++;
      if (p.status === 'draft') draft++;
      else if (p.status === 'published') published++;
      else if (p.status === 'archived') archived++;

      // Estimate byte sizes
      if (p.src?.startsWith('data:image/')) {
        totalBytes += Math.round(p.src.length * 0.75);
      } else {
        // Parse size string e.g. "2.4 MB"
        const sizeVal = parseFloat(p.imageSize || '2.0');
        const isKB = p.imageSize?.toLowerCase().includes('kb');
        totalBytes += sizeVal * (isKB ? 1024 : 1024 * 1024);
      }

      if (p.uploadDate && (!newestDate || p.uploadDate > newestDate)) {
        newestDate = p.uploadDate;
      }
    });

    const formatSize = (bytes: number) => {
      if (bytes > 1024 * 1024 * 1024) {
        return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
      }
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    const formattedLastUpload = newestDate
      ? new Date(newestDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      : 'No uploads';

    return {
      totalPhotos: photos.length,
      featuredPhotos: featured,
      draftPhotos: draft,
      publishedPhotos: published,
      archivedPhotos: archived,
      collectionsCount: allCollections.length,
      storageUsed: formatSize(totalBytes),
      lastUpload: formattedLastUpload
    };
  }, [photos, allCollections]);

  // Filtered & Sorted Photographs
  const filteredPhotos = useMemo(() => {
    return photos
      .filter(p => {
        // 1. Search Query
        if (searchQuery) {
          const q = searchQuery.toLowerCase();
          const titleMatch = p.title?.toLowerCase().includes(q);
          const subtitleMatch = p.subtitle?.toLowerCase().includes(q);
          const descMatch = p.description?.toLowerCase().includes(q);
          const locationMatch = p.location?.toLowerCase().includes(q) || p.country?.toLowerCase().includes(q) || p.city?.toLowerCase().includes(q);
          const cameraMatch = p.exif?.camera?.toLowerCase().includes(q);
          const lensMatch = p.exif?.lens?.toLowerCase().includes(q);
          const categoryMatch = p.category?.toLowerCase().includes(q);
          const tagMatch = p.tags?.some(t => t.toLowerCase().includes(q));
          const collectionMatch = p.collections?.some(c => c.toLowerCase().includes(q));
          const filenameMatch = p.filename?.toLowerCase().includes(q);

          if (!titleMatch && !subtitleMatch && !descMatch && !locationMatch && !cameraMatch && !lensMatch && !categoryMatch && !tagMatch && !collectionMatch && !filenameMatch) {
            return false;
          }
        }

        // 2. Filters
        if (filters.category !== 'all' && p.category !== filters.category) return false;
        if (filters.collection !== 'all' && !p.collections?.includes(filters.collection)) return false;
        if (filters.camera !== 'all' && p.exif?.camera !== filters.camera) return false;
        if (filters.lens !== 'all' && p.exif?.lens !== filters.lens) return false;
        if (filters.country !== 'all' && p.country !== filters.country) return false;
        if (filters.city !== 'all' && p.city !== filters.city) return false;
        
        // Year / Month match
        if (filters.year !== 'all' && (!p.date || !p.date.includes(filters.year))) return false;
        if (filters.month !== 'all' && (!p.date || !p.date.toLowerCase().includes(filters.month.toLowerCase()))) return false;
        
        // Status matching
        if (filters.status !== 'all' && p.status !== filters.status) return false;
        
        // Feature, Favorite, Rating
        if (filters.featured === 'featured' && !p.featured) return false;
        if (filters.featured === 'standard' && p.featured) return false;
        
        if (filters.favorite === 'favorite' && !p.favorite) return false;
        if (filters.favorite === 'standard' && p.favorite) return false;
        
        if (filters.rating !== 'all' && p.rating !== Number(filters.rating)) return false;

        return true;
      })
      .sort((a, b) => {
        // 3. Sorting
        switch (sortBy) {
          case 'newest': {
            const dateA = a.uploadDate || '';
            const dateB = b.uploadDate || '';
            return dateB.localeCompare(dateA);
          }
          case 'oldest': {
            const dateA = a.uploadDate || '';
            const dateB = b.uploadDate || '';
            return dateA.localeCompare(dateB);
          }
          case 'alpha':
            return (a.title || '').localeCompare(b.title || '');
          case 'recently_edited': {
            const editA = a.lastEdited || a.uploadDate || '';
            const editB = b.lastEdited || b.uploadDate || '';
            return editB.localeCompare(editA);
          }
          case 'featured':
            if (a.featured && !b.featured) return -1;
            if (!a.featured && b.featured) return 1;
            return 0;
          case 'views':
            return (b.views || 0) - (a.views || 0);
          case 'manual':
          default:
            // Preserve index-based order as in the original state array
            return 0;
        }
      });
  }, [photos, searchQuery, filters, sortBy]);

  // Operations
  const addPhoto = (photo: Photograph) => {
    const timestamp = new Date().toISOString().split('T')[0];
    const enriched: Photograph = {
      ...photo,
      status: photo.status || 'draft', // Draft by default as requested in Workflow
      uploadDate: photo.uploadDate || timestamp,
      lastEdited: timestamp,
      views: photo.views || 0,
      rating: photo.rating || 3,
      favorite: photo.favorite !== undefined ? photo.favorite : false
    };
    setPhotos(prev => [enriched, ...prev]);

    if (isSupabaseConfigured) {
      savePhotoMetadataToSupabase(enriched).catch(err => {
        console.error('Failed to save added photo to Supabase:', err);
        setSupabaseError(`Failed to save added photo: ${err.message || err}. Ensure the photos table exists and Row-Level Security (RLS) is configured.`);
      });
    }
  };

  const updatePhoto = (id: string, updated: Partial<Photograph>) => {
    setPhotos(prev => {
      return prev.map(p => {
        if (p.id === id) {
          const merged = {
            ...p,
            ...updated,
            lastEdited: new Date().toISOString().split('T')[0],
            exif: {
              ...p.exif,
              ...(updated.exif || {})
            }
          } as Photograph;

          if (isSupabaseConfigured) {
            savePhotoMetadataToSupabase(merged).catch(err => {
              console.error('Failed to update photo in Supabase:', err);
              setSupabaseError(`Failed to update photo: ${err.message || err}. Ensure the photos table exists and Row-Level Security (RLS) is configured.`);
            });
          }
          return merged;
        }
        return p;
      });
    });
  };

  const deletePhoto = (id: string) => {
    setPhotos(prev => prev.filter(p => p.id !== id));
    setSelectedIds(prev => prev.filter(i => i !== id));

    if (isSupabaseConfigured) {
      deletePhotoFromSupabase(id).catch(err => {
        console.error('Failed to delete photo from Supabase:', err);
        setSupabaseError(`Failed to delete photo: ${err.message || err}. Ensure RLS is configured to permit deletion.`);
      });
    }
  };

  const duplicatePhoto = (id: string) => {
    const index = photos.findIndex(p => p.id === id);
    if (index === -1) return;
    
    const original = photos[index];
    const copy: Photograph = {
      ...original,
      id: `copy-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      title: `Copy of ${original.title}`,
      filename: original.filename ? `COPY_${original.filename}` : `COPY_DSC_${1000 + index}.JPG`,
      uploadDate: new Date().toISOString().split('T')[0],
      lastEdited: new Date().toISOString().split('T')[0],
      status: 'draft', // Always copy as a draft
      featured: false,
      views: 0,
    };

    setPhotos(prev => {
      const updated = [...prev];
      updated.splice(index + 1, 0, copy);
      return updated;
    });

    if (isSupabaseConfigured) {
      savePhotoMetadataToSupabase(copy).catch(err => {
        console.error('Failed to save duplicated photo to Supabase:', err);
        setSupabaseError(`Failed to save duplicated photo: ${err.message || err}. Ensure RLS is configured.`);
      });
    }
  };

  const replaceImage = (id: string, newSrc: string, newSize: string) => {
    updatePhoto(id, { src: newSrc, imageSize: newSize });
  };

  const reorderPhotos = (startIndex: number, endIndex: number) => {
    // Only perform manual array movement
    setPhotos(prev => {
      const result = Array.from(prev);
      const [removed] = result.splice(startIndex, 1);
      if (removed) {
        result.splice(endIndex, 0, removed);
        
        if (isSupabaseConfigured) {
          savePhotoMetadataToSupabase(removed as Photograph).catch(err => {
            console.error('Failed to save reordered photo to Supabase:', err);
            setSupabaseError(`Failed to save reordered photo: ${err.message || err}. Ensure RLS is configured.`);
          });
        }
      }
      return result;
    });
  };

  // Bulk operations
  const bulkDelete = () => {
    if (selectedIds.length === 0) return;
    setPhotos(prev => prev.filter(p => !selectedIds.includes(p.id)));
    
    if (isSupabaseConfigured) {
      selectedIds.forEach(id => {
        deletePhotoFromSupabase(id).catch(err => {
          console.error('Failed to delete bulk photo from Supabase:', err);
          setSupabaseError(`Failed to bulk delete photo: ${err.message || err}.`);
        });
      });
    }
    setSelectedIds([]);
  };

  const bulkMoveCategory = (category: Photograph['category']) => {
    if (selectedIds.length === 0) return;
    setPhotos(prev => prev.map(p => {
      if (selectedIds.includes(p.id)) {
        const updated = { ...p, category, lastEdited: new Date().toISOString().split('T')[0] };
        if (isSupabaseConfigured) {
          savePhotoMetadataToSupabase(updated).catch(err => {
            console.error('Failed to save bulk category move to Supabase:', err);
          });
        }
        return updated;
      }
      return p;
    }));
    setSelectedIds([]);
  };

  const bulkAddCollection = (collection: string) => {
    if (selectedIds.length === 0) return;
    setPhotos(prev => prev.map(p => {
      if (selectedIds.includes(p.id)) {
        const collections = p.collections || [];
        if (!collections.includes(collection)) {
          const updated = { ...p, collections: [...collections, collection], lastEdited: new Date().toISOString().split('T')[0] };
          if (isSupabaseConfigured) {
            savePhotoMetadataToSupabase(updated).catch(err => console.error(err));
          }
          return updated;
        }
      }
      return p;
    }));
    setSelectedIds([]);
  };

  const bulkRemoveCollection = (collection: string) => {
    if (selectedIds.length === 0) return;
    setPhotos(prev => prev.map(p => {
      if (selectedIds.includes(p.id)) {
        const collections = p.collections || [];
        const updated = {
          ...p,
          collections: collections.filter(c => c !== collection),
          lastEdited: new Date().toISOString().split('T')[0]
        };
        if (isSupabaseConfigured) {
          savePhotoMetadataToSupabase(updated).catch(err => console.error(err));
        }
        return updated;
      }
      return p;
    }));
    setSelectedIds([]);
  };

  const bulkToggleFeature = (featured: boolean) => {
    if (selectedIds.length === 0) return;
    setPhotos(prev => prev.map(p => {
      if (selectedIds.includes(p.id)) {
        const updated = { ...p, featured, lastEdited: new Date().toISOString().split('T')[0] };
        if (isSupabaseConfigured) {
          savePhotoMetadataToSupabase(updated).catch(err => console.error(err));
        }
        return updated;
      }
      return p;
    }));
    setSelectedIds([]);
  };

  const bulkToggleStatus = (status: 'draft' | 'published' | 'archived') => {
    if (selectedIds.length === 0) return;
    setPhotos(prev => prev.map(p => {
      if (selectedIds.includes(p.id)) {
        const updated = { ...p, status, lastEdited: new Date().toISOString().split('T')[0] };
        if (isSupabaseConfigured) {
          savePhotoMetadataToSupabase(updated).catch(err => console.error(err));
        }
        return updated;
      }
      return p;
    }));
    setSelectedIds([]);
  };

  const bulkToggleFavorite = (favorite: boolean) => {
    if (selectedIds.length === 0) return;
    setPhotos(prev => prev.map(p => {
      if (selectedIds.includes(p.id)) {
        const updated = { ...p, favorite, lastEdited: new Date().toISOString().split('T')[0] };
        if (isSupabaseConfigured) {
          savePhotoMetadataToSupabase(updated).catch(err => console.error(err));
        }
        return updated;
      }
      return p;
    }));
    setSelectedIds([]);
  };

  const bulkSetRating = (rating: number) => {
    if (selectedIds.length === 0) return;
    setPhotos(prev => prev.map(p => {
      if (selectedIds.includes(p.id)) {
        const updated = { ...p, rating, lastEdited: new Date().toISOString().split('T')[0] };
        if (isSupabaseConfigured) {
          savePhotoMetadataToSupabase(updated).catch(err => console.error(err));
        }
        return updated;
      }
      return p;
    }));
    setSelectedIds([]);
  };

  const bulkExportMetadata = () => {
    if (selectedIds.length === 0) return;
    const selectedPhotos = photos.filter(p => selectedIds.includes(p.id));
    
    // Create clean metadata list for export
    const exportData = selectedPhotos.map(p => ({
      id: p.id,
      filename: p.filename,
      title: p.title,
      subtitle: p.subtitle,
      description: p.description,
      category: p.category,
      collections: p.collections,
      location: p.location,
      country: p.country,
      city: p.city,
      date: p.date,
      gps: p.gps,
      status: p.status,
      featured: p.featured,
      favorite: p.favorite,
      rating: p.rating,
      exif: p.exif,
      views: p.views,
      uploadDate: p.uploadDate,
      lastEdited: p.lastEdited,
      copyright: p.copyright
    }));

    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(exportData, null, 2)
    )}`;
    
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute('download', `MAM_Metadata_Export_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <MediaContext.Provider value={{
      photos,
      filteredPhotos,
      selectedIds,
      searchQuery,
      filters,
      sortBy,
      setPhotos,
      setSelectedIds,
      setSearchQuery,
      setFilters,
      resetFilters,
      setSortBy,
      addPhoto,
      updatePhoto,
      deletePhoto,
      duplicatePhoto,
      replaceImage,
      reorderPhotos,
      bulkDelete,
      bulkMoveCategory,
      bulkAddCollection,
      bulkRemoveCollection,
      bulkToggleFeature,
      bulkToggleStatus,
      bulkToggleFavorite,
      bulkSetRating,
      bulkExportMetadata,
      allCollections,
      allCameras,
      allLenses,
      allCountries,
      allCities,
      allYears,
      allMonths,
      stats,
      isSupabaseConnected: isSupabaseConfigured,
      supabaseLoading,
      supabaseError
    }}>
      {children}
    </MediaContext.Provider>
  );
};
