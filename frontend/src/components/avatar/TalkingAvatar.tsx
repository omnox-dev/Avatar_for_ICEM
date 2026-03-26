"use client";
import React, { useEffect, useRef, useState } from 'react';

interface TalkingAvatarProps {
  isSpeaking: boolean;
  onBuffer?: (callback: (buffer: AudioBuffer) => void) => void;
  avatarUrl?: string;
}

export const TalkingAvatar = ({ 
  isSpeaking, 
  onBuffer,
  avatarUrl = "https://cdn.jsdelivr.net/gh/met4citizen/TalkingHead@1.7/avatars/brunette.glb" 
}: TalkingAvatarProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!containerRef.current || typeof window === 'undefined') return;

    let headInstance: any;

    const init = async () => {
      try {
        // 1. Inject an ImportMap for Three.js (Crucial for CDN ES Modules)
        if (!document.getElementById('avatar-import-map')) {
          const script = document.createElement('script');
          script.id = 'avatar-import-map';
          script.type = 'importmap';
          script.textContent = JSON.stringify({
            "imports": {
              "three": "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js",
              "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"
            }
          });
          document.head.appendChild(script);
        }

        // 2. Load TalkingHead using a dynamic constructor to bypass bundler issues
        const importModule = new Function('url', 'return import(url)');
        const { TalkingHead } = await importModule('https://cdn.jsdelivr.net/gh/met4citizen/TalkingHead@1.7/modules/talkinghead.mjs');
        
        if (!containerRef.current) return;

        // 3. Initialize the Engine
        headInstance = new TalkingHead(containerRef.current!, {
          lipsyncModules: ["en"],
          cameraView: "head",
          modelFPS: 30,
          mixerGainSpeech: 2,
        });

        headRef.current = headInstance;

        // 4. Load & Show Avatar
        await headInstance.showAvatar({
          url: avatarUrl,
          body: 'F',
          avatarMood: 'neutral',
          lipsyncLang: 'en',
        });

        console.log("3D Avatar Initialized with ImportMap Sync");

      } catch (err: any) {
        console.error("TalkingHead CDN Init Error:", err);
        setError("3D System initializing... please wait a moment.");
      }
    };

    init();

    return () => {
      if (headInstance) headInstance.stopAnimation();
    };
  }, [avatarUrl]);

  // Handle lip-sync buffer connection
  useEffect(() => {
    if (onBuffer && headRef.current) {
        onBuffer((buffer: AudioBuffer) => {
            if (headRef.current) {
                console.log("3D Avatar: Handing over audio buffer (" + buffer.duration.toFixed(2) + "s)");
                // We let TalkingHead handle the playback (NOT MUTED)
                // This is the most reliable way to get frame-perfect lip-sync
                headRef.current.speakAudio(buffer, { 
                    avatarMute: false,
                    lipsyncLang: 'en'
                });
            }
        });
    }
  }, [onBuffer]);

  return (
    <div className="relative w-full h-full min-h-[400px] flex items-center justify-center bg-slate-900/50 rounded-[3rem] overflow-hidden border border-white/5 shadow-2xl">
      <div ref={containerRef} className="w-full h-full" />
      
      {error && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-slate-900/80 backdrop-blur-md text-slate-400 text-[10px] uppercase font-bold tracking-widest px-4 py-2 rounded-full border border-white/5 z-20">
          {error}
        </div>
      )}

      {/* Cinematic Lighting Overlays */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent via-transparent to-slate-950/80 z-10" />
      <div className="absolute top-0 left-0 w-full h-1/3 bg-gradient-to-b from-primary/10 to-transparent opacity-50 z-10" />
    </div>
  );
};
