/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Loader from './components/Loader';
import Hero from './components/Hero';
import Gallery from './components/Gallery';
import AboutAndAwards from './components/AboutAndAwards';
import ServicesAndBooking from './components/ServicesAndBooking';
import Footer from './components/Footer';
import CursorGlow from './components/CursorGlow';

// Admin / Auth additions
import { AuthProvider, useAuth } from './context/AuthContext';
import AdminLogin from './components/AdminLogin';
import AdminDashboard from './components/AdminDashboard';

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

function AppContent() {
  const { user, isLoading: authLoading } = useAuth();
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  const [isLoading, setIsLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('hero');
  const [isMobile, setIsMobile] = useState(false);

  // Router listener for state-based popstate navigation
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    
    // Intercept clicks on internal links to provide a real SPA transitions
    const handleLocalLinkClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const anchor = target.closest('a');
      if (anchor && anchor.getAttribute('href')?.startsWith('/')) {
        const href = anchor.getAttribute('href') || '';
        e.preventDefault();
        window.history.pushState({}, '', href);
        setCurrentPath(href);
      }
    };

    window.addEventListener('popstate', handlePopState);
    document.addEventListener('click', handleLocalLinkClick);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      document.removeEventListener('click', handleLocalLinkClick);
    };
  }, []);

  const navigate = (to: string) => {
    window.history.pushState({}, '', to);
    setCurrentPath(to);
  };

  // Smooth scroll handler
  const handleNavClick = (sectionId: string) => {
    setActiveSection(sectionId);
    if (sectionId === 'hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Resize listener
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    handleResize(); // Initial call

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Update active navigation category based on scroll position using IntersectionObserver for high performance
  useEffect(() => {
    if (isLoading || currentPath === '/admin') return;

    const sections = ['hero-section', 'portfolio', 'about-section', 'services'];
    
    const observerOptions = {
      root: null,
      rootMargin: '-30% 0px -40% 0px', // Trigger when section occupies the active portion of viewport
      threshold: 0,
    };

    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          if (id === 'hero-section') {
            setActiveSection('hero');
          } else {
            setActiveSection(id);
          }
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);

    sections.forEach((id) => {
      const element = document.getElementById(id);
      if (element) {
        observer.observe(element);
      }
    });

    // Fallback for extreme top of the page
    const handleScroll = () => {
      if (window.scrollY < 80) {
        setActiveSection('hero');
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, [isLoading, currentPath]);

  // Handle visual loading screen
  useEffect(() => {
    // If we're loading admin console, bypass primary cinematic site loader
    if (currentPath === '/admin') {
      setIsLoading(false);
    }
  }, [currentPath]);

  // Render Admin Panels
  if (currentPath === '/admin') {
    if (authLoading) {
      return (
        <div className="min-h-screen bg-neutral-950 flex flex-col items-center justify-center font-mono text-xs uppercase tracking-widest text-neutral-500">
          <div className="w-12 h-12 rounded-full border-t border-amber-500 animate-spin mb-4" />
          <span>Securing Portals...</span>
        </div>
      );
    }

    if (!user) {
      return <AdminLogin onBackToSite={() => navigate('/')} />;
    }

    return <AdminDashboard />;
  }

  // Render Standard Public Website
  return (
    <div className={`relative min-h-screen bg-neutral-950 text-neutral-100 overflow-x-hidden font-sans select-none antialiased selection:bg-amber-500 selection:text-neutral-950 ${isLoading ? 'h-screen overflow-hidden' : ''}`}>
      
      {/* 1. CINEMATIC LOADING SCREEN */}
      <AnimatePresence>
        {isLoading && (
          <Loader onComplete={() => setIsLoading(false)} />
        )}
      </AnimatePresence>

      {/* 2. CUSTOM DESKTOP GLOW CURSOR */}
      {!isMobile && !isLoading && <CursorGlow />}

      {/* 3. MAIN PORTFOLIO MODULES */}
      <div
        className="transition-opacity duration-1000"
        style={{ opacity: isLoading ? 0 : 1, pointerEvents: isLoading ? 'none' : 'auto' }}
      >
        {/* Header / Parallax Hero */}
        <Hero onNavClick={handleNavClick} activeSection={activeSection} />

        {/* Portfolio Exhibition & Filters (Selected Work) */}
        <Gallery />

        {/* About (About Me) */}
        <AboutAndAwards />

        {/* Services, Licensing requests, Client Proofing, Booking Form (Contact) */}
        <ServicesAndBooking />

        {/* Brand Footer & Newsletter */}
        <Footer onNavClick={handleNavClick} />
      </div>

    </div>
  );
}
