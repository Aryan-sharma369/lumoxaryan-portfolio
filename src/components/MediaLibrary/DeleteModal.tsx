/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Trash2 } from 'lucide-react';

interface DeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  photoTitle?: string;
  isBulk?: boolean;
  count?: number;
}

export default function DeleteModal({
  isOpen,
  onClose,
  onConfirm,
  photoTitle = 'this photograph',
  isBulk = false,
  count = 0
}: DeleteModalProps) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* BACKDROP */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/80 backdrop-blur-xs transition-opacity" 
        />

        {/* MODAL CARD */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative w-full max-w-md bg-neutral-950 border border-neutral-900 rounded-2xl p-6 shadow-2xl z-10 space-y-6"
        >
          {/* CRITICAL ICON ROW */}
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500 shrink-0">
              <AlertTriangle className="w-6 h-6 stroke-[1.8]" />
            </div>
            <div>
              <span className="text-[10px] font-mono tracking-widest text-red-500 uppercase block mb-0.5 font-bold">Irreversible Action</span>
              <h3 className="text-sm font-sans tracking-wider font-semibold uppercase text-white">
                {isBulk ? `Delete ${count} Photographs?` : 'Delete Photograph?'}
              </h3>
            </div>
          </div>

          {/* PARAGRAPH INFO */}
          <p className="text-xs text-neutral-400 leading-relaxed font-light">
            {isBulk ? (
              <span>You are about to permanently remove <strong className="text-white font-medium">{count} photographs</strong> from your active exhibition. This process will purge all associate EXIF datasets, geolocation tags, and custom metadata.</span>
            ) : (
              <span>You are about to permanently remove <strong className="text-white font-medium">"{photoTitle}"</strong> from your active exhibition. This process will purge all associate EXIF datasets, geolocation tags, and custom metadata.</span>
            )}
            <br />
            <span className="text-red-400/80 font-mono mt-2 block text-[10px] uppercase">This action cannot be undone.</span>
          </p>

          {/* ACTIONS CONTAINER */}
          <div className="flex gap-3 justify-end border-t border-neutral-900 pt-4">
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg border border-neutral-800 hover:border-neutral-700 bg-neutral-900/20 text-neutral-400 hover:text-white font-mono text-[10px] uppercase tracking-widest transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                onConfirm();
                onClose();
              }}
              className="px-5 py-2.5 rounded-lg bg-red-500 hover:bg-red-600 text-white font-mono text-[10px] uppercase tracking-widest font-bold transition-all flex items-center gap-1.5 shadow-[0_0_20px_rgba(239,68,68,0.1)]"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
