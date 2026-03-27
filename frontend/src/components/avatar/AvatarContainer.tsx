"use client";
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Mic2, User, Sparkles } from 'lucide-react';
import { BlobAvatar } from './BlobAvatar';
import dynamic from 'next/dynamic';

const TalkingAvatar = dynamic(() => import('./TalkingAvatar').then(mod => mod.TalkingAvatar), { 
    ssr: false, 
    loading: () => <div className="animate-pulse bg-slate-800 rounded-[3rem] w-full h-full" /> 
});

interface AvatarContainerProps {
  isLoading?: boolean;
  isSpeaking?: boolean;
  onBuffer?: (callback: (payload: { audioB64: string; words: string[]; wtimes: number[]; wdurations: number[] }, text: string) => void) => void;
}

export const AvatarContainer = ({ isLoading, isSpeaking, onBuffer }: AvatarContainerProps) => {
  const [use3D, setUse3D] = useState(true);

  return (
    <div className="relative aspect-square w-full glass rounded-[4rem] overflow-hidden group border border-white/5 bg-slate-950/50 backdrop-blur-3xl shadow-[0_0_80px_rgba(0,0,0,0.5)]">
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent z-10 pointer-events-none" />
      
      <AnimatePresence mode="wait">
        {!use3D ? (
          <motion.div 
            key="blob-avatar"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="w-full h-full"
          >
            <BlobAvatar isSpeaking={isSpeaking || false} />
          </motion.div>
        ) : (
          <motion.div 
            key="3d-avatar"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="w-full h-full"
          >
            <TalkingAvatar isSpeaking={isSpeaking || false} onBuffer={onBuffer} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mode Toggle Button */}
      <button 
        onClick={() => setUse3D(!use3D)}
        className="absolute top-6 left-6 z-20 glass p-2.5 rounded-2xl border border-white/10 hover:bg-white/10 transition-all group/btn"
        title={use3D ? "Switch to Brand Blob" : "Switch to 3D Teacher"}
      >
        {use3D ? <Sparkles size={16} className="text-secondary" /> : <User size={16} className="text-primary" />}
      </button>

      {isLoading && (
        <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm z-30 flex items-center justify-center flex-col gap-2 rounded-[3rem]">
            <Loader2 className="animate-spin text-primary" size={32} />
            <p className="text-[10px] font-bold uppercase tracking-widest text-primary shadow-sm">Neural Syncing...</p>
        </div>
      )}

      {isSpeaking && (
          <div className="absolute top-6 right-6 z-20 flex items-center gap-2 bg-primary/20 backdrop-blur-md px-3 py-1.5 rounded-full border border-primary/30">
              <Mic2 size={12} className="text-secondary animate-pulse" />
              <span className="text-[10px] uppercase font-bold text-white tracking-widest">Active Voice</span>
          </div>
      )}

      <div className="absolute bottom-8 left-8 z-20">
        <h3 className="text-2xl font-bold text-white drop-shadow-lg tracking-tight">Prof. Aiden</h3>
        <div className="flex items-center gap-1.5 opacity-80 mt-0.5">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <p className="text-[10px] text-slate-300 font-bold uppercase tracking-widest">
                Class 10 AI Tutor • {use3D ? "3D Vision" : "Core System"}
            </p>
        </div>
      </div>
    </div>
  );
};
