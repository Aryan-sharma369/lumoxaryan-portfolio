/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface EXIFData {
  camera: string;
  lens: string;
  shutter: string;
  aperture: string;
  iso: number;
  focalLength: string;
}

export interface Photograph {
  id: string;
  src: string;
  alt: string;
  category: string;
  title: string;
  description: string;
  location: string;
  date: string;
  exif: EXIFData;
  watermarkText?: string;
  featured?: boolean;
  imageSize?: string;
  uploadDate?: string;
  gps?: string;
  tags?: string[];
  collections?: string[];
  status?: 'draft' | 'published' | 'archived';
  copyright?: string;
  watermarkEnabled?: boolean;
  views?: number;
  subtitle?: string;
  country?: string;
  city?: string;
  rating?: number; // 1-5 rating scale
  favorite?: boolean;
  lastEdited?: string;
  filename?: string;
  focusPoint?: 'top' | 'center' | 'bottom' | 'left' | 'right';
  cropX?: number;
  cropY?: number;
  cropScale?: number;
  brightness?: number;
  contrast?: number;
  overlayOpacity?: number;
  displayOrder?: number;
}

export interface StoryProject {
  id: string;
  title: string;
  subtitle: string;
  intro: string;
  cover: string;
  location: string;
  date: string;
  narrative: string;
  photos: {
    src: string;
    caption: string;
    title: string;
    exif?: EXIFData;
  }[];
}

export interface JournalEntry {
  id: string;
  title: string;
  excerpt: string;
  content: string; // Markdown or plain HTML
  cover: string;
  date: string;
  category: string;
  readTime: string;
  location: string;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  details: string[];
  startingPrice: string;
}

export interface LocationMarker {
  id: string;
  name: string;
  lat: number; // For rendering on custom coordinates
  lng: number;
  type: 'project' | 'shoot';
  title: string;
  description: string;
  imageUrl: string;
}
