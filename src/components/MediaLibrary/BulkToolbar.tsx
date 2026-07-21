/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FolderHeart, Star, Trash2, X, ChevronUp, ChevronDown, 
  Download, FolderOpen, Globe, FileText, Archive
} from 'lucide-react';
import { useMedia } from './MediaContext';
import { Photograph } from '../../types';

interface BulkToolbarProps {
  onBulkDeleteClick: () => void;
}

export default function BulkToolbar({ onBulkDeleteClick }: BulkToolbarProps) {
  const { 
    selectedIds, 
    setSelectedIds, 
    bulkMoveCategory, 
    bulkAddCollection,
    bulkRemoveCollection,
    bulkToggleFeature, 
    bulkToggleStatus,
    bulkExportMetadata,
    allCollections 
  } = useMedia();

  const [activeMenu, setActiveMenu] = useState<'category' | 'collection' | 'status' | null>(null);

  if (selectedIds.length === 0) return null;

  const categories: Photograph['category'][] = ['documentary', 'street', 'portrait', 'landscape'];

  return (
    <div className="fixed bottom-6 inset-x-6 z-40 flex justify-center pointer-events-none">
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        transition={{ type: 'spring', damping: 22, stiffness: 190 }}
        className="w-full max-w-5xl bg-neutral-950 border border-amber-500/30 rounded-xl p-3 flex flex-col md:flex-row items-center justify-between gap-3 shadow-2xl pointer-events-auto"
      >
        {/* LEFT COUNTER BLOCK */}
        <div className="flex items-center gap-3 shrink-0">
          <button 
            onClick={() => setSelectedIds([])}
            className="p-1 rounded border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
          <div>
            <span className="text-[9px] font-mono tracking-widest text-amber-500 uppercase block font-semibold leading-none mb-1">Batch Active</span>
            <span className="text-xs text-white font-mono leading-none">{selectedIds.length} items selected</span>
          </div>
        </div>

        {/* BATCH ACTION CONTROLS */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          
          {/* FEATURE CONTROLS */}
          <div className="flex bg-neutral-900 border border-neutral-800 rounded p-0.5">
            <button
              onClick={() => bulkToggleFeature(true)}
              className="px-2.5 py-1 rounded text-[9px] font-mono uppercase tracking-wider text-neutral-400 hover:text-amber-500 transition-colors flex items-center gap-1"
              title="Feature Selected"
            >
              <Star className="w-3 h-3 text-amber-500 fill-current" />
              <span>Feature</span>
            </button>
            <button
              onClick={() => bulkToggleFeature(false)}
              className="px-2 py-1 rounded text-[9px] font-mono uppercase tracking-wider text-neutral-500 hover:text-white transition-colors"
              title="Unfeature Selected"
            >
              Unfeature
            </button>
          </div>

          {/* WORKFLOW STATUS POPOVER (Draft / Publish / Archive) */}
          <div className="relative">
            <button
              onClick={() => setActiveMenu(prev => prev === 'status' ? null : 'status')}
              className={`px-3 py-1.5 rounded bg-neutral-900 border text-[10px] font-mono uppercase tracking-wider flex items-center gap-1.5 transition-colors ${
                activeMenu === 'status' ? 'border-amber-500 text-amber-500' : 'border-neutral-800 text-neutral-400 hover:border-neutral-700'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Publish Workflow</span>
              {activeMenu === 'status' ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            </button>
            <AnimatePresence>
              {activeMenu === 'status' && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute bottom-full mb-2 left-0 w-44 bg-neutral-950 border border-neutral-900 rounded p-1.5 shadow-2xl space-y-1"
                >
                  <span className="text-[8px] font-mono text-neutral-500 uppercase tracking-widest block px-2 py-1 border-b border-neutral-900">Change Status</span>
                  
                  <button
                    onClick={() => {
                      bulkToggleStatus('published');
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded text-[10px] font-mono uppercase tracking-wider text-emerald-400 hover:bg-neutral-900 transition-colors flex items-center gap-1.5"
                  >
                    <Globe className="w-3 h-3" />
                    <span>Publish Assets</span>
                  </button>

                  <button
                    onClick={() => {
                      bulkToggleStatus('draft');
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded text-[10px] font-mono uppercase tracking-wider text-amber-500 hover:bg-neutral-900 transition-colors flex items-center gap-1.5"
                  >
                    <FileText className="w-3 h-3" />
                    <span>Draft Queue</span>
                  </button>

                  <button
                    onClick={() => {
                      bulkToggleStatus('archived');
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded text-[10px] font-mono uppercase tracking-wider text-neutral-400 hover:bg-neutral-900 hover:text-red-400 transition-colors flex items-center gap-1.5"
                  >
                    <Archive className="w-3 h-3" />
                    <span>Archive Assets</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* MOVE TO CATEGORY POPOVER */}
          <div className="relative">
            <button
              onClick={() => setActiveMenu(prev => prev === 'category' ? null : 'category')}
              className={`px-3 py-1.5 rounded bg-neutral-900 border text-[10px] font-mono uppercase tracking-wider flex items-center gap-1.5 transition-colors ${
                activeMenu === 'category' ? 'border-amber-500 text-amber-500' : 'border-neutral-800 text-neutral-400 hover:border-neutral-700'
              }`}
            >
              <FolderOpen className="w-3.5 h-3.5" />
              <span>Category</span>
              {activeMenu === 'category' ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            </button>
            <AnimatePresence>
              {activeMenu === 'category' && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute bottom-full mb-2 left-0 w-44 bg-neutral-950 border border-neutral-900 rounded p-1.5 shadow-2xl space-y-1"
                >
                  <span className="text-[8px] font-mono text-neutral-500 uppercase tracking-widest block px-2 py-1 border-b border-neutral-900">Move to category divisions</span>
                  {categories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => {
                        bulkMoveCategory(cat);
                        setActiveMenu(null);
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded text-[10px] font-mono uppercase tracking-wider text-neutral-300 hover:bg-neutral-900 hover:text-amber-500 transition-colors"
                    >
                      📁 {cat}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ADD / MOVE TO COLLECTION POPOVER */}
          <div className="relative">
            <button
              onClick={() => setActiveMenu(prev => prev === 'collection' ? null : 'collection')}
              className={`px-3 py-1.5 rounded bg-neutral-900 border text-[10px] font-mono uppercase tracking-wider flex items-center gap-1.5 transition-colors ${
                activeMenu === 'collection' ? 'border-amber-500 text-amber-500' : 'border-neutral-800 text-neutral-400 hover:border-neutral-700'
              }`}
            >
              <FolderHeart className="w-3.5 h-3.5" />
              <span>Collection</span>
              {activeMenu === 'collection' ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            </button>
            <AnimatePresence>
              {activeMenu === 'collection' && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute bottom-full mb-2 left-0 w-48 bg-neutral-950 border border-neutral-900 rounded p-1.5 shadow-2xl space-y-1.5 max-h-48 overflow-y-auto custom-scrollbar"
                >
                  <span className="text-[8px] font-mono text-neutral-500 uppercase tracking-widest block px-2 py-1 border-b border-neutral-900">Add to / Remove from</span>
                  {allCollections.map(col => (
                    <div key={col} className="flex justify-between items-center px-1.5 py-0.5 hover:bg-neutral-900 rounded gap-1">
                      <button
                        onClick={() => {
                          bulkAddCollection(col);
                          setActiveMenu(null);
                        }}
                        className="text-left px-1.5 py-1 rounded text-[10px] font-mono uppercase tracking-wider text-emerald-400 hover:underline transition-all flex-1"
                      >
                        + {col}
                      </button>
                      <button
                        onClick={() => {
                          bulkRemoveCollection(col);
                          setActiveMenu(null);
                        }}
                        className="px-1.5 py-1 rounded text-[9px] font-mono uppercase tracking-wider text-red-400 hover:bg-red-500/10"
                        title={`Remove selected from ${col}`}
                      >
                        remove
                      </button>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* EXPORT DATA */}
          <button
            onClick={bulkExportMetadata}
            className="px-3 py-1.5 rounded bg-neutral-900 border border-neutral-800 hover:border-neutral-700 text-[10px] font-mono uppercase tracking-wider text-neutral-400 hover:text-white transition-all flex items-center gap-1.5"
            title="Export Selected Metadata as single JSON descriptor"
          >
            <Download className="w-3.5 h-3.5 text-neutral-500" />
            <span>Export JSON</span>
          </button>

          {/* SEPARATOR */}
          <span className="w-[1px] h-6 bg-neutral-900" />

          {/* DELETE BATCH */}
          <button
            onClick={onBulkDeleteClick}
            className="px-4 py-1.5 rounded bg-red-500/10 border border-red-500/20 hover:bg-red-500 hover:text-white hover:border-red-500 text-red-400 text-[10px] font-mono uppercase tracking-widest font-bold transition-all flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Batch</span>
          </button>

        </div>
      </motion.div>
    </div>
  );
}
