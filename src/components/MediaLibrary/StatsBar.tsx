/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Camera, Star, FileText, Globe, FolderHeart, HardDrive, Clock } from 'lucide-react';
import { useMedia } from './MediaContext';

export default function StatsBar() {
  const { stats } = useMedia();

  const cards = [
    {
      title: 'Total Assets',
      value: stats.totalPhotos,
      desc: 'Digital Negatives',
      icon: Camera,
      color: 'text-neutral-400',
      bg: 'border-neutral-900 bg-neutral-950/20'
    },
    {
      title: 'Featured',
      value: stats.featuredPhotos,
      desc: 'Portfolio Highlights',
      icon: Star,
      color: 'text-amber-500',
      bg: 'border-amber-500/10 bg-amber-500/[0.01]'
    },
    {
      title: 'Draft Queue',
      value: stats.draftPhotos,
      desc: 'Needs Metadata',
      icon: FileText,
      color: 'text-orange-400',
      bg: 'border-orange-500/10 bg-orange-500/[0.01]'
    },
    {
      title: 'Published',
      value: stats.publishedPhotos,
      desc: 'Visible in Gallery',
      icon: Globe,
      color: 'text-emerald-400',
      bg: 'border-emerald-500/10 bg-emerald-500/[0.01]'
    },
    {
      title: 'Collections',
      value: stats.collectionsCount,
      desc: 'Subject Folders',
      icon: FolderHeart,
      color: 'text-blue-400',
      bg: 'border-blue-500/10 bg-blue-500/[0.01]'
    },
    {
      title: 'Storage Used',
      value: stats.storageUsed,
      desc: 'Estimated Base64',
      icon: HardDrive,
      color: 'text-amber-500',
      bg: 'border-amber-500/10 bg-amber-500/[0.01]'
    },
    {
      title: 'Last Upload',
      value: stats.lastUpload,
      desc: 'Latest Asset Ingestion',
      icon: Clock,
      color: 'text-purple-400',
      bg: 'border-neutral-900 bg-neutral-950/20'
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-4">
      {cards.map((card, idx) => {
        const IconComponent = card.icon;
        return (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.04, duration: 0.3 }}
            className={`border rounded-lg p-3.5 flex flex-col justify-between transition-all hover:border-amber-500/30 group ${card.bg}`}
          >
            <div className="flex justify-between items-start gap-2">
              <span className="text-[10px] font-sans font-medium uppercase tracking-widest text-neutral-500 leading-none">
                {card.title}
              </span>
              <IconComponent className={`w-3.5 h-3.5 ${card.color} opacity-70 group-hover:opacity-100 transition-all`} />
            </div>

            <div className="mt-2.5">
              <span className="text-lg sm:text-xl font-mono font-bold text-stone-100 tracking-tight leading-none">
                {card.value}
              </span>
              <span className="text-[9px] font-sans text-neutral-500 block mt-1 tracking-wide truncate leading-none">
                {card.desc}
              </span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
