/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Photograph } from './types';

// ES module imports of high-quality uploaded images inside ./assets/images
import documentaryRikshaDriver1 from './assets/images/Documentary-riksha-driver1.jpg';
import documentaryRikshaDriver2 from './assets/images/Documentary-riksha-driver2.jpg';
import portraitPunjabiMan from './assets/images/Portrait-punjabi-man.jpg';
import streetCityBus from './assets/images/Street-city-bus.jpg';
import streetManOnRiksha from './assets/images/Street-man-on-riksha.jpg';
import streetVadodraMarketGate from './assets/images/Street-vadodra-market-gate.jpg';
import streetVadodraMarket2 from './assets/images/Street-vadodra-market2.jpg';
import streetVododraMarket from './assets/images/Street-vododra-market.jpg';
import landscapeRuralHouse from './assets/images/landscape-rural-house.jpg';
import landscapeVehicleInMist from './assets/images/landscape-vehicle-in-mist.jpg';
import portraitManSmokes from './assets/images/portrait-man-smokes.jpg';
import portraitOldmanInRain from './assets/images/portrait-oldman-in-rain.jpg';
import portraitSnaksSeller from './assets/images/portrait-snaks-seller.jpg';
import heroCover from './assets/images/Hero-cover.jpg';

// Mapping table of filenames to their compiled/resolved Vite module imports
export const ASSET_MAP: Record<string, string> = {
  'Documentary-riksha-driver1.jpg': documentaryRikshaDriver1,
  'Documentary-riksha-driver2.jpg': documentaryRikshaDriver2,
  'Portrait-punjabi-man.jpg': portraitPunjabiMan,
  'Street-city-bus.jpg': streetCityBus,
  'Street-man-on-riksha.jpg': streetManOnRiksha,
  'Street-vadodra-market-gate.jpg': streetVadodraMarketGate,
  'Street-vadodra-market2.jpg': streetVadodraMarket2,
  'Street-vododra-market.jpg': streetVododraMarket,
  'landscape-rural-house.jpg': landscapeRuralHouse,
  'landscape-vehicle-in-mist.jpg': landscapeVehicleInMist,
  'portrait-man-smokes.jpg': portraitManSmokes,
  'portrait-oldman-in-rain.jpg': portraitOldmanInRain,
  'portrait-snaks-seller.jpg': portraitSnaksSeller,
  'Hero-cover.jpg': heroCover,
};

/**
 * Resolves an arbitrary path, filename, or hashed URL to its properly imported Vite ES Module URL.
 * Handles old hardcoded paths (like "/src/assets/images/..."), relative paths, raw filenames, and hashed names.
 * If the path is a Base64 string, an external URL, or not found in the asset map, it returns the original path.
 */
export function resolveAsset(pathStr: string): string {
  if (!pathStr) return pathStr;
  if (pathStr.startsWith('data:')) return pathStr;

  const lowerPath = pathStr.toLowerCase();
  
  // Find a key in ASSET_MAP whose base name is contained within the lowercase path
  for (const key of Object.keys(ASSET_MAP)) {
    const dotIdx = key.lastIndexOf('.');
    const baseName = dotIdx !== -1 ? key.substring(0, dotIdx) : key;
    
    if (lowerPath.includes(baseName.toLowerCase())) {
      return ASSET_MAP[key];
    }
  }
  
  return pathStr;
}

export const PHOTOGRAPHS: Photograph[] = [
  {
    id: 'documentary-riksha-driver1',
    src: documentaryRikshaDriver1,
    alt: 'A documentary study of a local rickshaw driver in India',
    category: 'documentary',
    title: 'Rikshaw Driver I',
    description: 'An intimate documentary study capturing a local rickshaw driver navigating Varanasi\'s historic narrow streets.',
    location: 'Varanasi, Uttar Pradesh, India',
    date: 'April 2026',
    exif: {
      camera: 'Leica M11-P',
      lens: 'Summilux-M 35mm f/1.4 ASPH',
      shutter: '1/250s',
      aperture: 'f/2.0',
      iso: 200,
      focalLength: '35mm'
    },
    watermarkText: 'LUMOXARYAN © 2026',
    featured: true
  },
  {
    id: 'documentary-riksha-driver2',
    src: documentaryRikshaDriver2,
    alt: 'A raw documentary portrait of a rickshaw driver in deep contemplation',
    category: 'documentary',
    title: 'Rikshaw Driver II',
    description: 'A candid close-up portrait documenting the strong focus, intense gaze, and resilience of an elder rickshaw puller.',
    location: 'Varanasi, Uttar Pradesh, India',
    date: 'April 2026',
    exif: {
      camera: 'Leica M11-P',
      lens: 'Summilux-M 35mm f/1.4 ASPH',
      shutter: '1/180s',
      aperture: 'f/1.4',
      iso: 160,
      focalLength: '35mm'
    },
    watermarkText: 'LUMOXARYAN © 2026',
    featured: true
  },
  {
    id: 'portrait-punjabi-man',
    src: portraitPunjabiMan,
    alt: 'A striking portrait of a Punjabi elder with a traditional turban',
    category: 'portrait',
    title: 'Punjabi Man',
    description: 'A powerful studio-quality portrait highlighting the proud posture, deep wisdom, and vibrant turban of a Punjabi gentleman.',
    location: 'Amritsar, Punjab, India',
    date: 'May 2026',
    exif: {
      camera: 'Hasselblad X2D 100C',
      lens: 'XCD 90mm f/2.5',
      shutter: '1/160s',
      aperture: 'f/2.5',
      iso: 64,
      focalLength: '90mm'
    },
    watermarkText: 'LUMOXARYAN © 2026',
    featured: true
  },
  {
    id: 'street-city-bus',
    src: streetCityBus,
    alt: 'A dynamic street photograph of a local city bus in motion',
    category: 'street',
    title: 'City Bus',
    description: 'A dynamic street photograph capturing a classic municipal city bus slicing through urban market traffic.',
    location: 'Vadodara, Gujarat, India',
    date: 'March 2026',
    exif: {
      camera: 'Leica Q3',
      lens: 'Summilux 28mm f/1.7 ASPH (Fixed)',
      shutter: '1/500s',
      aperture: 'f/4.0',
      iso: 100,
      focalLength: '28mm'
    },
    watermarkText: 'LUMOXARYAN © 2026',
    featured: true
  },
  {
    id: 'street-man-on-riksha',
    src: streetManOnRiksha,
    alt: 'A street photo of a man resting peacefully on his rickshaw',
    category: 'street',
    title: 'Man on Rikshaw',
    description: 'A quiet, observational street capture of a rickshaw operator resting on his vehicle during an afternoon lull.',
    location: 'Vadodara, Gujarat, India',
    date: 'March 2026',
    exif: {
      camera: 'Leica Q3',
      lens: 'Summilux 28mm f/1.7 ASPH (Fixed)',
      shutter: '1/200s',
      aperture: 'f/2.8',
      iso: 200,
      focalLength: '28mm'
    },
    watermarkText: 'LUMOXARYAN © 2026',
    featured: true
  },
  {
    id: 'street-vadodra-market-gate',
    src: streetVadodraMarketGate,
    alt: 'The majestic historic gateway entrance to Vadodara market',
    category: 'street',
    title: 'Vadodara Market Gate',
    description: 'A beautiful capture of the historic decorative stone gateway that arches over the entrance to Vadodara\'s oldest market.',
    location: 'Vadodara, Gujarat, India',
    date: 'March 2026',
    exif: {
      camera: 'Sony A7R V',
      lens: 'FE 35mm f/1.4 GM',
      shutter: '1/320s',
      aperture: 'f/5.6',
      iso: 100,
      focalLength: '35mm'
    },
    watermarkText: 'LUMOXARYAN © 2026',
    featured: true
  },
  {
    id: 'street-vadodra-market2',
    src: streetVadodraMarket2,
    alt: 'The lively and colourful environment of Vadodara market at noon',
    category: 'street',
    title: 'Vadodara Market II',
    description: 'A wide-angle perspective documenting the high energy, bustling vendors, and historic facades of Vadodara\'s traditional bazaar.',
    location: 'Vadodara, Gujarat, India',
    date: 'March 2026',
    exif: {
      camera: 'Sony A7R V',
      lens: 'FE 35mm f/1.4 GM',
      shutter: '1/250s',
      aperture: 'f/2.8',
      iso: 200,
      focalLength: '35mm'
    },
    watermarkText: 'LUMOXARYAN © 2026',
    featured: true
  },
  {
    id: 'street-vododra-market',
    src: streetVododraMarket,
    alt: 'Daily commerce and life flowing inside Vadodara\'s historic market',
    category: 'street',
    title: 'Vadodara Market',
    description: 'An atmospheric snapshot detailing the daily movement, textures, and deep cultural heritage of the Vadodara marketplace.',
    location: 'Vadodara, Gujarat, India',
    date: 'March 2026',
    exif: {
      camera: 'Sony A7R V',
      lens: 'FE 35mm f/1.4 GM',
      shutter: '1/250s',
      aperture: 'f/2.0',
      iso: 100,
      focalLength: '35mm'
    },
    watermarkText: 'LUMOXARYAN © 2026',
    featured: true
  },
  {
    id: 'landscape-rural-house',
    src: landscapeRuralHouse,
    alt: 'A quiet and charming rural house in an Indian countryside setting',
    category: 'landscape',
    title: 'Rural House',
    description: 'A scenic landscape capture of a peaceful traditional brick house surrounded by the rustic charm of rural fields.',
    location: 'Rural Bihar, India',
    date: 'February 2026',
    exif: {
      camera: 'Hasselblad X2D 100C',
      lens: 'XCD 38mm f/2.5',
      shutter: '1/125s',
      aperture: 'f/8.0',
      iso: 64,
      focalLength: '38mm'
    },
    watermarkText: 'LUMOXARYAN © 2026',
    featured: true
  },
  {
    id: 'landscape-vehicle-in-mist',
    src: landscapeVehicleInMist,
    alt: 'A vehicle driving through beautiful thick morning fog in the mountains',
    category: 'landscape',
    title: 'Vehicle in Mist',
    description: 'A moody, high-contrast landscape shot of a single vehicle headlights-on navigating deep mountain curves wrapped in thick mist.',
    location: 'Himalayan Foothills, Himachal Pradesh, India',
    date: 'January 2026',
    exif: {
      camera: 'Leica SL3',
      lens: 'Vario-Elmarit-SL 24-70mm f/2.8',
      shutter: '1/160s',
      aperture: 'f/4.0',
      iso: 400,
      focalLength: '50mm'
    },
    watermarkText: 'LUMOXARYAN © 2026',
    featured: true
  },
  {
    id: 'portrait-man-smokes',
    src: portraitManSmokes,
    alt: 'A portrait focusing on a man with a cigarette and rising smoke',
    category: 'portrait',
    title: 'Man Smokes',
    description: 'An atmospheric, high-contrast portrait studying the face of a local resident amidst gentle columns of rising smoke.',
    location: 'Patna, Bihar, India',
    date: 'February 2026',
    exif: {
      camera: 'Sony A7R V',
      lens: 'FE 50mm f/1.2 GM',
      shutter: '1/125s',
      aperture: 'f/1.2',
      iso: 320,
      focalLength: '50mm'
    },
    watermarkText: 'LUMOXARYAN © 2026',
    featured: true
  },
  {
    id: 'portrait-oldman-in-rain',
    src: portraitOldmanInRain,
    alt: 'A stunning close-up portrait of an elderly man with monsoon rain droplets',
    category: 'portrait',
    title: 'Old Man in Rain',
    description: 'A beautiful, emotional close-up portrait of an elderly man standing outdoors as the monsoon rain washes over his features.',
    location: 'Kolkata, West Bengal, India',
    date: 'June 2026',
    exif: {
      camera: 'Leica M11-P',
      lens: 'Summilux-M 50mm f/1.4 ASPH',
      shutter: '1/125s',
      aperture: 'f/1.4',
      iso: 400,
      focalLength: '50mm'
    },
    watermarkText: 'LUMOXARYAN © 2026',
    featured: true
  },
  {
    id: 'portrait-snaks-seller',
    src: portraitSnaksSeller,
    alt: 'An engaging study of a local street vendor selling traditional snacks',
    category: 'portrait',
    title: 'Snacks Seller',
    description: 'An active environmental portrait documenting a local street food vendor masterfully cooking and selling hot Indian snacks.',
    location: 'Varanasi, Uttar Pradesh, India',
    date: 'April 2026',
    exif: {
      camera: 'Leica Q3',
      lens: 'Summilux 28mm f/1.7 ASPH (Fixed)',
      shutter: '1/100s',
      aperture: 'f/2.0',
      iso: 250,
      focalLength: '28mm'
    },
    watermarkText: 'LUMOXARYAN © 2026',
    featured: true
  }
].map(p => ({ ...p, src: resolveAsset(p.src) })) as Photograph[];
