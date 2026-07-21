/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';

interface ProgressiveImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectRatio?: string; // e.g. "aspect-[3/2]", "aspect-[4/3]", "aspect-square", etc.
  sizes?: string;
  focusPoint?: 'top' | 'center' | 'bottom' | 'left' | 'right';
}

export default function ProgressiveImage({
  src,
  alt,
  className = '',
  aspectRatio = 'aspect-[3/2]',
  sizes,
  focusPoint = 'center',
}: ProgressiveImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);

  // Reset loaded state when src changes
  useEffect(() => {
    setIsLoaded(false);
  }, [src]);

  return (
    <div
      className={`relative overflow-hidden bg-neutral-900/60 ${aspectRatio} ${className}`}
    >
      {/* 1. Elegant Shimmer / Placeholder Skeleton */}
      {!isLoaded && (
        <div className="absolute inset-0 bg-neutral-900 flex items-center justify-center">
          {/* Subtle slow pulsing grid line pattern or glowing amber dot to represent minimal luxury */}
          <div className="w-1.5 h-1.5 bg-amber-500/30 rounded-full animate-ping" />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-neutral-800/10 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />
        </div>
      )}

      {/* 2. Full High-Quality Image with native lazy loading */}
      <img
        src={src || undefined}
        alt={alt}
        sizes={sizes}
        loading="lazy"
        referrerPolicy="no-referrer"
        onLoad={() => setIsLoaded(true)}
        style={{ objectPosition: focusPoint }}
        className={`w-full h-full object-cover select-none transition-all duration-700 ease-out ${
          isLoaded 
            ? 'opacity-100 scale-100 blur-0' 
            : 'opacity-0 scale-[1.02] blur-md'
        }`}
      />
    </div>
  );
}
