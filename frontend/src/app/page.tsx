"use client";
import React, { useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { StudyProgress } from '@/components/learning/StudyProgress';
import { ChatWindow } from '@/components/chat/ChatWindow';
import { AvatarContainer } from '@/components/avatar/AvatarContainer';
import { Sparkles, Trophy, Zap, Clock, Mic, Video } from 'lucide-react';
import { speak } from '@/lib/voice';
import { motion, AnimatePresence } from 'framer-motion';
import { TalkingPopup } from '@/components/chat/TalkingPopup';
import { useCallback } from 'react';

export default function Home() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isAvatarLoading, setIsAvatarLoading] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [avatarBufferCallback, setAvatarBufferCallback] = useState<((payload: { audioB64: string; words: string[]; wtimes: number[]; wdurations: number[] }, text: string) => void) | null>(null);
  const [showTalkingPopup, setShowTalkingPopup] = useState(false);

  // Memoize the callback registration to prevent infinite loops
  const handleRegisterBuffer = useCallback((cb: (payload: { audioB64: string; words: string[]; wtimes: number[]; wdurations: number[] }, text: string) => void) => {
    setAvatarBufferCallback(() => cb);
  }, []);

  // Unified Backend AI Handler
  const handleUserMessage = async (text: string): Promise<string> => {
    try {
        const response = await fetch('http://localhost:8000/api/v1/chat/message', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: text })
        });
        const data = await response.json();
        return data.response;
    } catch (err) {
        console.error("AI Fetch Error:", err);
        return "I'm having trouble connecting right now. Please check your internet.";
    }
  };

  const unlockAudio = async () => {
    setAudioEnabled(true);
    await speak(" ", () => setIsSpeaking(true), () => setIsSpeaking(false));
  };

  const handleNewAIResponse = async (text: string) => {
    if (!audioEnabled) return;
    setIsAvatarLoading(true);
    await speak(text, () => {
        setIsSpeaking(true);
        setIsAvatarLoading(false);
    }, () => setIsSpeaking(false), avatarBufferCallback || undefined);
  };

  return (
    <div className="p-8 relative">
        {/* Audio Context Unlocker Overlay */}
        {!audioEnabled && (
            <div className="fixed inset-0 z-[100] bg-slate-950/40 backdrop-blur-md flex items-center justify-center">
                <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="glass p-10 rounded-[3rem] text-center border border-white/10 shadow-2xl space-y-6 max-w-md mx-4"
                >
                    <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Zap size={32} className="text-secondary animate-pulse" />
                    </div>
                    <div>
                        <h2 className="text-3xl font-bold text-white mb-2">Join SuccessSunflower</h2>
                        <p className="text-slate-400 text-sm">Welcome to SuccessSunflower. Enable your neural audio interface to start learning with Prof. Aiden.</p>
                    </div>
                    <button 
                        onClick={unlockAudio}
                        className="w-full bg-primary py-4 rounded-2xl font-bold text-lg hover:bg-primary/80 transition-all shadow-lg shadow-indigo-500/20 text-white"
                    >
                        Enter Session
                    </button>
                    <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">Supports Natural Edge/Polly Voices</p>
                </motion.div>
            </div>
        )}

        {/* Header Section */}
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-4xl font-bold font-heading mb-2 bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">Welcome back, Champ! 👋</h1>
            <p className="text-slate-400">Your Class 10 Board prep is 68% complete. Keep going!</p>
          </div>
          <div className="flex gap-4">
            <button className="glass flex items-center gap-2 px-6 py-3 rounded-2xl hover:bg-white/10 transition-all font-medium border border-white/5">
                <Clock size={18} className="text-amber-400" /> Study Timer
            </button>
            <button className="bg-primary flex items-center gap-2 px-6 py-3 rounded-2xl hover:bg-primary/80 transition-all font-bold shadow-lg shadow-indigo-500/20 text-white">
                <Zap size={18} className="text-secondary" /> Resume Last Lesson
            </button>
          </div>
        </header>

        {/* Study Stats Dashboard */}
        <div className="mb-10">
          <StudyProgress />
        </div>

        {/* Main Interaction Area: Avatar & Chat */}
        <div className="grid grid-cols-12 gap-10 h-[calc(100vh-320px)] min-h-[600px]">
          {/* Avatar Area (Now Bigger: 5/12) */}
          <div className="col-span-5 flex flex-col gap-6 h-full">
            <div className="flex-1 relative group">
                {/* Immersive Start Button Overlay */}
                <div className="absolute top-8 right-8 z-30 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <button 
                    onClick={() => setShowTalkingPopup(true)}
                    className="glass flex items-center gap-3 px-6 py-3 rounded-2xl bg-primary/20 hover:bg-primary/40 text-white text-xs font-bold border border-primary/30 transition-all shadow-[0_0_30px_rgba(99,102,241,0.4)] hover:scale-105 active:scale-95"
                  >
                    <Mic size={16} className="text-secondary animate-pulse" /> START NEURAL SYNC
                  </button>
                </div>

                <AvatarContainer 
                    isSpeaking={isSpeaking} 
                    isLoading={isAvatarLoading} 
                    onBuffer={handleRegisterBuffer} 
                />
            </div>
            
            <div className="glass p-8 rounded-[4rem] space-y-4 border border-white/5 bg-slate-900/40 backdrop-blur-3xl shadow-2xl">
                <h3 className="font-bold text-lg flex items-center gap-3">
                    <Sparkles size={22} className="text-secondary" /> Study Insights
                </h3>
                <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-3xl bg-white/5 border border-white/5 group hover:bg-white/10 transition-all">
                        <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Concentration</p>
                        <p className="text-2xl font-bold font-mono">92%</p>
                    </div>
                    <div className="p-4 rounded-3xl bg-white/5 border border-white/5 group hover:bg-white/10 transition-all">
                        <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Goal Streak</p>
                        <p className="text-2xl font-bold font-mono text-secondary">8 Days</p>
                    </div>
                </div>
            </div>
          </div>

          {/* AI Chat Buddy (7/12) */}
          <div className="col-span-7 h-full">
            <ChatWindow onAIResponse={handleNewAIResponse} />
          </div>
        </div>

        {/* --- Conversational AI Popup Overlay --- */}
        <AnimatePresence>
            {showTalkingPopup && (
                <TalkingPopup 
                    onClose={() => setShowTalkingPopup(false)} 
                    onUserMessage={handleUserMessage}
                />
            )}
        </AnimatePresence>

        {/* Floating Quick Action */}
        <div className="fixed bottom-8 right-8">
            <button className="p-5 rounded-full bg-accent hover:scale-110 transition-transform shadow-2xl shadow-rose-500/30 text-white group relative">
                <Trophy size={24} />
                <span className="absolute right-full mr-4 top-1/2 -translate-y-1/2 bg-slate-900 border border-white/10 px-3 py-1.5 rounded-xl text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                    Daily Leaderboard
                </span>
            </button>
        </div>
    </div>
  );
}
