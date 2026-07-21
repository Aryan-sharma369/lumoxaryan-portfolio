/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, SlidersHorizontal, X, Star, MapPin, Camera, Calendar, Folder } from 'lucide-react';
import { useMedia } from './MediaContext';

export default function PhotoFilters() {
  const {
    searchQuery,
    setSearchQuery,
    filters,
    setFilters,
    resetFilters,
    allCollections,
    allCameras,
    allLenses,
    allCountries,
    allCities,
    allYears,
    allMonths
  } = useMedia();

  const [isExpanded, setIsExpanded] = useState(false);

  // Compute number of active advanced filters
  const activeFiltersCount = React.useMemo(() => {
    let count = 0;
    if (filters.category !== 'all') count++;
    if (filters.collection !== 'all') count++;
    if (filters.camera !== 'all') count++;
    if (filters.lens !== 'all') count++;
    if (filters.country !== 'all') count++;
    if (filters.city !== 'all') count++;
    if (filters.year !== 'all') count++;
    if (filters.month !== 'all') count++;
    if (filters.status !== 'all') count++;
    if (filters.featured !== 'all') count++;
    if (filters.favorite !== 'all') count++;
    if (filters.rating !== 'all') count++;
    return count;
  }, [filters]);

  const handleFilterChange = (key: keyof typeof filters, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  return (
    <div className="bg-neutral-950/20 border border-neutral-900 rounded-xl p-4 space-y-4">
      {/* Top Search & Essential Filters */}
      <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, location, camera, lens, category, tags, collections..."
            className="w-full pl-10 pr-10 py-2 rounded bg-neutral-900/60 border border-neutral-800 focus:border-amber-500/50 text-xs text-white placeholder-neutral-500 outline-none transition-colors font-sans"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-0.5 text-neutral-500 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex w-full md:w-auto gap-2.5 items-center justify-end">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className={`px-4 py-2 rounded text-[10px] font-mono uppercase tracking-widest flex items-center gap-2 border transition-all ${
              isExpanded || activeFiltersCount > 0
                ? 'border-amber-500/50 bg-amber-500/5 text-amber-400'
                : 'border-neutral-800 bg-neutral-900/40 text-neutral-400 hover:border-neutral-700 hover:text-stone-200'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Advanced Filters</span>
            {activeFiltersCount > 0 && (
              <span className="ml-1 px-1.5 py-0.5 rounded-full bg-amber-500 text-neutral-950 text-[9px] font-bold font-sans">
                {activeFiltersCount}
              </span>
            )}
          </button>

          {(searchQuery || activeFiltersCount > 0) && (
            <button
              onClick={resetFilters}
              className="px-3 py-2 rounded text-[10px] font-mono uppercase tracking-widest border border-neutral-900 bg-neutral-950 hover:bg-neutral-900 text-neutral-400 hover:text-white transition-colors"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Advanced Filters Expandable Panel */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="pt-3 border-t border-neutral-900 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
              
              {/* Category */}
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase tracking-widest text-neutral-500 flex items-center gap-1.5">
                  <SlidersHorizontal className="w-2.5 h-2.5 text-neutral-600" />
                  Category
                </label>
                <select
                  value={filters.category}
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                  className="w-full p-2 text-xs bg-neutral-900 border border-neutral-800 rounded text-neutral-300 focus:border-amber-500/40 outline-none font-sans"
                >
                  <option value="all">All Categories</option>
                  <option value="documentary">Documentary</option>
                  <option value="street">Street</option>
                  <option value="portrait">Portrait</option>
                  <option value="landscape">Landscape</option>
                </select>
              </div>

              {/* Collection */}
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase tracking-widest text-neutral-500 flex items-center gap-1.5">
                  <Folder className="w-2.5 h-2.5 text-neutral-600" />
                  Collection
                </label>
                <select
                  value={filters.collection}
                  onChange={(e) => handleFilterChange('collection', e.target.value)}
                  className="w-full p-2 text-xs bg-neutral-900 border border-neutral-800 rounded text-neutral-300 focus:border-amber-500/40 outline-none font-sans"
                >
                  <option value="all">All Collections</option>
                  {allCollections.map(col => (
                    <option key={col} value={col}>{col}</option>
                  ))}
                </select>
              </div>

              {/* Camera */}
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase tracking-widest text-neutral-500 flex items-center gap-1.5">
                  <Camera className="w-2.5 h-2.5 text-neutral-600" />
                  Camera Body
                </label>
                <select
                  value={filters.camera}
                  onChange={(e) => handleFilterChange('camera', e.target.value)}
                  className="w-full p-2 text-xs bg-neutral-900 border border-neutral-800 rounded text-neutral-300 focus:border-amber-500/40 outline-none font-sans"
                >
                  <option value="all">All Cameras</option>
                  {allCameras.map(cam => (
                    <option key={cam} value={cam}>{cam}</option>
                  ))}
                </select>
              </div>

              {/* Lens */}
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase tracking-widest text-neutral-500 flex items-center gap-1.5">
                  <Camera className="w-2.5 h-2.5 text-neutral-600" />
                  Lens Model
                </label>
                <select
                  value={filters.lens}
                  onChange={(e) => handleFilterChange('lens', e.target.value)}
                  className="w-full p-2 text-xs bg-neutral-900 border border-neutral-800 rounded text-neutral-300 focus:border-amber-500/40 outline-none font-sans"
                >
                  <option value="all">All Lenses</option>
                  {allLenses.map(lens => (
                    <option key={lens} value={lens}>{lens}</option>
                  ))}
                </select>
              </div>

              {/* Country */}
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase tracking-widest text-neutral-500 flex items-center gap-1.5">
                  <MapPin className="w-2.5 h-2.5 text-neutral-600" />
                  Country
                </label>
                <select
                  value={filters.country}
                  onChange={(e) => handleFilterChange('country', e.target.value)}
                  className="w-full p-2 text-xs bg-neutral-900 border border-neutral-800 rounded text-neutral-300 focus:border-amber-500/40 outline-none font-sans"
                >
                  <option value="all">All Countries</option>
                  {allCountries.map(country => (
                    <option key={country} value={country}>{country}</option>
                  ))}
                </select>
              </div>

              {/* City */}
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase tracking-widest text-neutral-500 flex items-center gap-1.5">
                  <MapPin className="w-2.5 h-2.5 text-neutral-600" />
                  City
                </label>
                <select
                  value={filters.city}
                  onChange={(e) => handleFilterChange('city', e.target.value)}
                  className="w-full p-2 text-xs bg-neutral-900 border border-neutral-800 rounded text-neutral-300 focus:border-amber-500/40 outline-none font-sans"
                >
                  <option value="all">All Cities</option>
                  {allCities.map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>

              {/* Year */}
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase tracking-widest text-neutral-500 flex items-center gap-1.5">
                  <Calendar className="w-2.5 h-2.5 text-neutral-600" />
                  Year
                </label>
                <select
                  value={filters.year}
                  onChange={(e) => handleFilterChange('year', e.target.value)}
                  className="w-full p-2 text-xs bg-neutral-900 border border-neutral-800 rounded text-neutral-300 focus:border-amber-500/40 outline-none font-sans"
                >
                  <option value="all">All Years</option>
                  {allYears.map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>

              {/* Month */}
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase tracking-widest text-neutral-500 flex items-center gap-1.5">
                  <Calendar className="w-2.5 h-2.5 text-neutral-600" />
                  Month
                </label>
                <select
                  value={filters.month}
                  onChange={(e) => handleFilterChange('month', e.target.value)}
                  className="w-full p-2 text-xs bg-neutral-900 border border-neutral-800 rounded text-neutral-300 focus:border-amber-500/40 outline-none font-sans"
                >
                  <option value="all">All Months</option>
                  {allMonths.map(month => (
                    <option key={month} value={month}>{month}</option>
                  ))}
                </select>
              </div>

              {/* Status */}
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase tracking-widest text-neutral-500 flex items-center gap-1.5">
                  <SlidersHorizontal className="w-2.5 h-2.5 text-neutral-600" />
                  Workflow Status
                </label>
                <select
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  className="w-full p-2 text-xs bg-neutral-900 border border-neutral-800 rounded text-neutral-300 focus:border-amber-500/40 outline-none font-sans"
                >
                  <option value="all">All Workflows</option>
                  <option value="draft">Draft Queue</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              {/* Featured */}
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase tracking-widest text-neutral-500 flex items-center gap-1.5">
                  <Star className="w-2.5 h-2.5 text-neutral-600" />
                  Featured Status
                </label>
                <select
                  value={filters.featured}
                  onChange={(e) => handleFilterChange('featured', e.target.value)}
                  className="w-full p-2 text-xs bg-neutral-900 border border-neutral-800 rounded text-neutral-300 focus:border-amber-500/40 outline-none font-sans"
                >
                  <option value="all">All</option>
                  <option value="featured">Featured Only</option>
                  <option value="standard">Standard Only</option>
                </select>
              </div>

              {/* Favorite */}
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase tracking-widest text-neutral-500 flex items-center gap-1.5">
                  <Star className="w-2.5 h-2.5 text-neutral-600" />
                  Favorite Rating
                </label>
                <select
                  value={filters.favorite}
                  onChange={(e) => handleFilterChange('favorite', e.target.value)}
                  className="w-full p-2 text-xs bg-neutral-900 border border-neutral-800 rounded text-neutral-300 focus:border-amber-500/40 outline-none font-sans"
                >
                  <option value="all">All</option>
                  <option value="favorite">Favorites Only</option>
                  <option value="standard">Non-Favorites</option>
                </select>
              </div>

              {/* Rating */}
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase tracking-widest text-neutral-500 flex items-center gap-1.5">
                  <Star className="w-2.5 h-2.5 text-neutral-600" />
                  Star Rating
                </label>
                <select
                  value={filters.rating}
                  onChange={(e) => handleFilterChange('rating', e.target.value)}
                  className="w-full p-2 text-xs bg-neutral-900 border border-neutral-800 rounded text-neutral-300 focus:border-amber-500/40 outline-none font-sans"
                >
                  <option value="all">All Ratings</option>
                  <option value="5">★★★★★ (5 Stars)</option>
                  <option value="4">★★★★☆ (4 Stars)</option>
                  <option value="3">★★★☆☆ (3 Stars)</option>
                  <option value="2">★★☆☆☆ (2 Stars)</option>
                  <option value="1">★☆☆☆☆ (1 Star)</option>
                </select>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
