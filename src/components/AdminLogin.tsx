/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Lock, Mail, Eye, EyeOff, Loader2, ArrowLeft, ShieldAlert, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { resolveAsset } from '../data';

interface AdminLoginProps {
  onBackToSite: () => void;
}

export default function AdminLogin({ onBackToSite }: AdminLoginProps) {
  const { login, error: authError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!email || !password) {
      setValidationError('Please enter both your email address and administrative key.');
      return;
    }

    setIsSubmitting(true);
    try {
      const success = await login(email, password);
      if (!success) {
        setIsSubmitting(false);
      }
    } catch (err) {
      setValidationError('A critical network authentication error occurred.');
      setIsSubmitting(false);
    }
  };

  const activeError = validationError || authError;

  return (
    <div className="relative min-h-screen bg-neutral-950 flex flex-col justify-center items-center px-4 sm:px-6 overflow-hidden selection:bg-amber-500 selection:text-neutral-950">
      
      {/* Parallax ambient background layer (Hero Cover mirror) */}
      <div 
        className="absolute inset-0 bg-cover bg-center opacity-15 filter grayscale blur-[4px] pointer-events-none scale-105"
        style={{ backgroundImage: `url(${resolveAsset('/src/assets/images/Hero-cover.jpg')})` }}
      />
      
      {/* Modern gradient overlays */}
      <div className="absolute inset-0 bg-radial-[circle_at_center,transparent_40%,rgba(10,10,10,0.95)] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-amber-500/5 blur-[150px] pointer-events-none" />

      {/* Floating navigation bar for returning */}
      <div className="absolute top-8 left-4 sm:left-8 z-30">
        <button
          onClick={onBackToSite}
          className="flex items-center gap-2 px-4 py-2 text-xs font-mono uppercase tracking-widest text-neutral-400 hover:text-amber-500 hover:bg-neutral-900/40 rounded-full border border-neutral-900 transition-all duration-300 group"
        >
          <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
          <span>Return To Portfolio</span>
        </button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-md z-10"
      >
        {/* Decorative corner framing */}
        <div className="absolute -top-3 -left-3 w-6 h-6 border-t-2 border-l-2 border-amber-500/40 pointer-events-none" />
        <div className="absolute -top-3 -right-3 w-6 h-6 border-t-2 border-r-2 border-amber-500/40 pointer-events-none" />
        <div className="absolute -bottom-3 -left-3 w-6 h-6 border-b-2 border-l-2 border-amber-500/40 pointer-events-none" />
        <div className="absolute -bottom-3 -right-3 w-6 h-6 border-b-2 border-r-2 border-amber-500/40 pointer-events-none" />

        {/* Login container Card */}
        <div className="p-8 sm:p-10 rounded-2xl bg-neutral-900/60 border border-neutral-900/95 backdrop-blur-md shadow-2xl">
          
          {/* Logo & Header */}
          <div className="text-center space-y-3 mb-10">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-amber-500/5 border border-amber-500/20 text-amber-500 mb-2">
              <Lock className="w-6 h-6 stroke-[1.5]" />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-amber-500 flex items-center justify-center gap-1.5">
                <Sparkles className="w-3 h-3" /> Secure Access Portal
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif text-white tracking-tight mt-1">
                LUMOXARYAN
              </h2>
              <p className="text-xs text-neutral-500 font-mono tracking-wider mt-1.5 uppercase">
                Admin Console
              </p>
            </div>
          </div>

          {/* Form Fields */}
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Error messaging Banner */}
            {activeError && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-start gap-3 p-4 rounded-xl bg-red-500/5 border border-red-500/20 text-red-400 text-xs leading-relaxed"
              >
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block mb-0.5">Authentication Failed</span>
                  {activeError}
                </div>
              </motion.div>
            )}

            {/* Email Field */}
            <div className="space-y-2">
              <label htmlFor="email" className="text-[11px] font-mono text-neutral-400 uppercase tracking-widest block">
                Administrative Email
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500">
                  <Mail className="w-4 h-4 stroke-[1.5]" />
                </div>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-neutral-950/70 border border-neutral-800 rounded-xl py-3.5 pl-11 pr-4 text-xs text-neutral-200 placeholder-neutral-600 focus:outline-none focus:border-amber-500 transition-colors"
                  disabled={isSubmitting}
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label htmlFor="password" className="text-[11px] font-mono text-neutral-400 uppercase tracking-widest block">
                  Console Password
                </label>
                <span className="text-[9px] font-mono text-neutral-600 lowercase tracking-wider">
                  Case sensitive
                </span>
              </div>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500">
                  <Lock className="w-4 h-4 stroke-[1.5]" />
                </div>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-neutral-950/70 border border-neutral-800 rounded-xl py-3.5 pl-11 pr-11 text-xs text-neutral-200 placeholder-neutral-600 focus:outline-none focus:border-amber-500 transition-colors"
                  disabled={isSubmitting}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300 transition-colors"
                  disabled={isSubmitting}
                >
                  {showPassword ? <EyeOff className="w-4 h-4 stroke-[1.5]" /> : <Eye className="w-4 h-4 stroke-[1.5]" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="relative w-full flex items-center justify-center bg-amber-500 hover:bg-amber-400 disabled:bg-neutral-800 text-neutral-950 disabled:text-neutral-600 font-mono text-xs uppercase tracking-widest font-semibold py-4 px-6 rounded-xl transition-all duration-300 disabled:cursor-not-allowed group overflow-hidden mt-2 shadow-lg shadow-amber-500/10"
            >
              {isSubmitting ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying Credentials...</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span>Sign In To Console</span>
                </div>
              )}
            </button>

          </form>

        </div>
        
        {/* Footnote */}
        <div className="text-center mt-6">
          <p className="text-[10px] font-mono text-neutral-600 uppercase tracking-widest leading-relaxed">
            Authorized Personnel Only.<br />
            IP logging is active. Unauthorized access attempts are monitored.
          </p>
        </div>

      </motion.div>
    </div>
  );
}
