/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';

export default function CursorGlow() {
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (glowRef.current) {
        // Use translate3d to leverage GPU acceleration for buttery-smooth performance
        glowRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <div
      ref={glowRef}
      className="fixed top-0 left-0 w-64 h-64 rounded-full bg-amber-500/[0.03] blur-[100px] pointer-events-none z-50 -translate-x-1/2 -translate-y-1/2 will-change-transform"
      style={{ transform: 'translate3d(-500px, -500px, 0)' }}
    />
  );
}
