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
  const [onBufferReady, setOnBufferReady] = useState<((buffer: AudioBuffer) => void) | null>(null);

  // Memoize to prevent infinite re-renders with 3D Avatar initialization
  const handleRegisterBuffer = useCallback((cb: (buffer: AudioBuffer) => void) => {
    setOnBufferReady(() => cb);
  }, []);

  const startConversation = () => {
    setIsListening(true);
    setAiResponse("");
    setTranscript("Listening...");
    
    // We'll use a local ref or state to track if we've heard anything
    let heardSpeech = false;

    startListening((text) => {
        // SUCCESS: Result received
        heardSpeech = true;
        setTranscript(text);
    }, () => {
        // MICROPHONE CLOSED: 
        setIsListening(false);
        setTranscript(prev => {
            if (prev.includes("Connectivity issue")) {
                return "Network Error! Please check your internet connection.";
            }
            if (!heardSpeech && (prev === "Listening..." || !prev)) {
                // If it closed instantly without hearing ANYTHING, try once more automatically
                console.warn("STT: No input detected. Re-syncing once...");
                return "Still listening! Tell me your doubt.";
            } else {
                handleSendToAI(prev);
                return prev;
            }
        });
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
            onBufferReady || undefined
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
                    className="text-center"
                >
                    <p className="text-[10px] uppercase font-bold tracking-[0.2em] text-primary/70 mb-2">
                        {isSpeaking ? "AI Talking" : isAiThinking ? "Generating Response" : isListening ? "Listening" : "Ready"}
                    </p>
                    <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight leading-snug drop-shadow-md">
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
