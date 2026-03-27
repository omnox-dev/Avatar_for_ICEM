"use client";
import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface TalkingAvatarProps {
  isSpeaking: boolean;
  onBuffer?: (callback: (payload: { audioB64: string; words: string[]; wtimes: number[]; wdurations: number[] }, text: string) => void) => void;
}

export const TalkingAvatar = ({ isSpeaking, onBuffer }: TalkingAvatarProps) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const onBufferRef = useRef(onBuffer);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Keep ref current
  useEffect(() => { onBufferRef.current = onBuffer; }, [onBuffer]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'AVATAR_READY') {
        console.log('TalkingAvatar: iframe ready, registering buffer callback');
        setLoading(false);

        // Register the speak callback AFTER avatar is ready
        if (onBufferRef.current) {
          onBufferRef.current((payload, _text) => {
            // Send to iframe via postMessage
            iframeRef.current?.contentWindow?.postMessage({
              type: 'SPEAK',
              payload,
            }, '*');
          });
        }
      }
      if (event.data?.type === 'AVATAR_ERROR') {
        setError('Avatar failed to load');
        setLoading(false);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  return (
    <div className="w-full h-full relative">
      <iframe
        ref={iframeRef}
        src="/avatar.html"
        className="w-full h-full border-0"
        style={{ background: 'transparent' }}
        allow="autoplay; microphone"
        title="3D Avatar"
      />

      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center bg-slate-900/40 backdrop-blur-md rounded-[3rem]"
          >
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-xs font-bold uppercase tracking-widest text-white/60">
                {error || 'Initializing Professor...'}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cinematic Lighting Overlays */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent via-transparent to-slate-950/80 z-10" />
      <div className="absolute top-0 left-0 w-full h-1/3 bg-gradient-to-b from-primary/10 to-transparent opacity-50 z-10" />
    </div>
  );
};
