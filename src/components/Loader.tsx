/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface LoaderProps {
  onComplete: () => void;
}

export default function Loader({ onComplete }: LoaderProps) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState(0); // 0: loading, 1: text reveal

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => setPhase(1), 300);
          setTimeout(() => onComplete(), 2100);
          return 100;
        }
        // Random incremental steps
        const increment = Math.floor(Math.random() * 8) + 4;
        return Math.min(prev + increment, 100);
      });
    }, 100);

    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      id="loader-container"
      className="fixed inset-0 bg-neutral-950 z-50 flex flex-col justify-between p-8 sm:p-12 md:p-16 select-none"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, y: -50 }}
      transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
    >
          {/* Top Info */}
          <div className="flex justify-between items-start text-xs font-mono text-neutral-500 uppercase tracking-widest">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              Aryan Sharma Portfolio
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              Varanasi • Ladakh • Spiti
            </motion.div>
          </div>

          {/* Center Brand and Philosophy */}
          <div className="max-w-4xl mx-auto w-full text-center my-auto flex flex-col items-center justify-center">
            {phase === 0 ? (
              <div className="space-y-6">
                <motion.h1
                  id="loader-brand-title"
                  className="text-4xl sm:text-6xl md:text-8xl font-sans tracking-[0.25em] font-light text-neutral-100 uppercase"
                  initial={{ letterSpacing: '0.05em', opacity: 0 }}
                  animate={{ letterSpacing: '0.25em', opacity: 1 }}
                  transition={{ duration: 1.2, ease: 'easeOut' }}
                >
                  LUMOXARYAN
                </motion.h1>
                <motion.p
                  className="text-neutral-500 text-xs sm:text-sm font-mono uppercase tracking-[0.2em]"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  Documentary & Visual Storytelling
                </motion.p>
              </div>
            ) : (
              <motion.div
                className="space-y-4 px-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.6, ease: 'easeInOut' }}
              >
                <p className="text-xl sm:text-3xl md:text-4xl font-serif text-neutral-300 font-light italic leading-relaxed">
                  "Stories Hidden In Plain Sight"
                </p>
                <div className="w-12 h-[1px] bg-amber-500/50 mx-auto my-4" />
                <p className="text-xs font-mono uppercase tracking-[0.3em] text-neutral-400">
                  Capturing Authentic Human Journeys
                </p>
              </motion.div>
            )}
          </div>

          {/* Bottom Loading Progress */}
          <div className="flex flex-col sm:flex-row justify-between items-end sm:items-center text-neutral-400 font-mono text-xs tracking-wider border-t border-neutral-900 pt-6">
            <div className="flex items-center gap-4 w-full sm:w-2/3 mb-4 sm:mb-0">
              <span className="text-neutral-600 font-mono">{String(progress).padStart(3, '0')}%</span>
              <div className="relative h-[2px] bg-neutral-900 flex-1 overflow-hidden">
                <motion.div
                  className="absolute top-0 left-0 h-full bg-amber-500"
                  style={{ width: `${progress}%` }}
                  transition={{ ease: 'easeOut' }}
                />
              </div>
            </div>
            <div className="uppercase text-neutral-500 text-[10px] sm:text-xs">
              Scroll to explore depth
            </div>
          </div>
        </motion.div>
  );
}
