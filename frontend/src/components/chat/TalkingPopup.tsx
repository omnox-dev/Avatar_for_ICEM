"use client";
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, X, Sparkles, Volume2, MicOff, MessageSquare } from 'lucide-react';
import { TalkingAvatar } from '../avatar/TalkingAvatar';
import { startListening, speak } from '@/lib/voice';

interface TalkingPopupProps {
  onClose: () => void;
  onUserMessage: (text: string) => Promise<string>;
}

export const TalkingPopup: React.FC<TalkingPopupProps> = ({ onClose, onUserMessage }) => {
  const [isListening, setIsListening] = useState(false);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  
  // BUG 2 FIX: Use a ref instead of state, so the callback is never stale
  // when speak() is called from handleSendToAI.
  const onBufferReadyRef = useRef<((payload: { audioB64: string; words: string[]; wtimes: number[]; wdurations: number[] }, text: string) => void) | null>(null);

  // Memoize to prevent infinite re-renders with 3D Avatar initialization
  const handleRegisterBuffer = useCallback((cb: (payload: { audioB64: string; words: string[]; wtimes: number[]; wdurations: number[] }, text: string) => void) => {
    onBufferReadyRef.current = cb;
  }, []);

  const startConversation = () => {
    setIsListening(true);
    setAiResponse("");
    setTranscript("Listening...");
    
    // We'll use a local ref or state to track if we've heard anything
    let heardSpeech = false;

    startListening((text) => {
        // STT SPEED FIX: Final transcript is ready — call AI IMMEDIATELY.
        // Do NOT wait for onEnd (which adds 1.5s silence timeout).
        heardSpeech = true;
        setTranscript(text);
        setIsListening(false);
        handleSendToAI(text);
    }, () => {
        // MICROPHONE CLOSED (fallback if onResult never fires)
        setIsListening(false);
        if (!heardSpeech) {
            setTranscript("Didn't catch that. Try again!");
        }
    }, (interim) => {
        // SHOW LIVE typing effect
        setTranscript(interim);
    });
  };
   

  const handleSendToAI = async (text: string) => {
    setIsAiThinking(true);
    try {
        const response = await onUserMessage(text);
        setAiResponse(response);
        setIsAiThinking(false);
        
        // Let the 3D avatar speak the response
        await speak(
            response, 
            () => setIsSpeaking(true), 
            () => setIsSpeaking(false),
            onBufferReadyRef.current || undefined  // BUG 2 FIX: always reads current value
        );
    } catch (err) {
        setTranscript("Sorry, I encountered an error.");
        setIsAiThinking(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/90 backdrop-blur-2xl p-6 overflow-hidden"
    >
      <div className="relative w-full max-w-6xl h-full flex flex-col items-center gap-8 py-10">
        
        {/* Close Button */}
        <button 
            onClick={onClose}
            className="absolute top-0 right-0 glass p-3 rounded-full hover:bg-white/10 text-slate-400"
        >
            <X size={24} />
        </button>

        {/* 3D Avatar Display (Center Piece) */}
        <div className="relative w-full aspect-video max-h-[60%] flex items-center justify-center">
            <div className="w-full h-full max-w-[600px] shadow-[0_0_100px_rgba(99,102,241,0.2)] rounded-[4rem] overflow-hidden">
                <TalkingAvatar 
                    isSpeaking={isSpeaking} 
                    onBuffer={handleRegisterBuffer} 
                />
            </div>
            
            {/* Visualizer Effect (Neural) */}
            <AnimatePresence>
                {(isSpeaking || isListening) && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="absolute inset-0 z-[-1]"
                    >
                        <div className="w-full h-full rounded-full bg-primary/10 blur-[120px] animate-pulse" />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>

        {/* Interaction Info */}
        <div className="flex flex-col items-center gap-6 max-w-2xl w-full">
            <AnimatePresence mode="wait">
                <motion.div 
                    key={transcript + aiResponse}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="text-center px-6"
                >
                    <p className={`text-[10px] uppercase font-bold tracking-[0.2em] mb-2 ${transcript.includes("Network Error") ? 'text-red-400' : 'text-primary/70'}`}>
                        {transcript.includes("Network Error") ? "Connectivity Error" : isSpeaking ? "AI Talking" : isAiThinking ? "Generating Response" : isListening ? "Listening" : "Ready"}
                    </p>
                    <h2 className={`text-2xl md:text-3xl font-bold tracking-tight leading-snug drop-shadow-md ${transcript.includes("Network Error") ? 'text-red-400/90' : 'text-white'}`}>
                        {isSpeaking ? aiResponse : isListening ? "Tell me your doubt, I'm listening..." : transcript || "Welcome! Click the mic to start."}
                    </h2>
                </motion.div>
            </AnimatePresence>

            {/* Main Command Button */}
            <div className="relative mt-8 group">
                <AnimatePresence>
                    {isListening && (
                        <div className="absolute inset-[-20px] rounded-full bg-primary/20 blur-xl animate-ping" />
                    )}
                </AnimatePresence>
                
                <button 
                    onClick={isListening ? () => {} : startConversation}
                    disabled={isSpeaking || isAiThinking}
                    className={`relative z-10 w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-2xl ${
                        isListening ? 'bg-red-500 text-white' : 
                        isSpeaking ? 'bg-primary/50 text-white/50 cursor-not-allowed' :
                        'bg-gradient-to-tr from-primary to-indigo-500 text-white'
                    }`}
                >
                    {isListening ? (
                        <MicOff size={32} />
                    ) : (
                        <Mic size={32} />
                    )}
                </button>
            </div>
            
            <p className="text-white/40 text-[10px] uppercase font-bold tracking-widest mt-4">
                Click Mic to Begin Session
            </p>
        </div>

        {/* Footer Actions */}
        <div className="flex gap-4 mt-auto">
            <button className="glass px-6 py-2.5 rounded-2xl flex items-center gap-2 text-xs font-bold text-slate-300">
                <MessageSquare size={14} /> Text Mode
            </button>
            <div className={`glass px-6 py-2.5 rounded-2xl flex items-center gap-2 text-xs font-bold ${isSpeaking ? 'text-secondary' : 'text-slate-500'}`}>
                <Volume2 size={14} /> AI Voice Focus
            </div>
            <div className="glass px-6 py-2.5 rounded-2xl flex items-center gap-2 text-xs font-bold text-slate-300">
                <Sparkles size={14} className="text-amber-400" /> Human Mode
            </div>
        </div>
      </div>
    </motion.div>
  );
};
