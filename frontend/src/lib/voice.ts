/**
 * Prof. Aiden UI - Standardized Neural Voice Engine
 * Handles full-duplex conversational AI (STT & TTS)
 */

// --- SPEECH RECOGNITION (STT) ---
export const startListening = (onResult: (text: string) => void, onEnd?: () => void, onInterim?: (text: string) => void) => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
        console.error("STT: Browser does not support Web Speech API.");
        return null;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = true; // Show text as it's spoken (Feels alive!)
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
        console.log("STT: Listening session started.");
    };

    recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
                finalTranscript += event.results[i][0].transcript;
            } else {
                interimTranscript += event.results[i][0].transcript;
            }
        }

        if (finalTranscript) {
            console.log("STT: Final Transcript:", finalTranscript);
            onResult(finalTranscript);
        } else if (interimTranscript) {
            console.log("STT: Interim Result:", interimTranscript);
            onInterim?.(interimTranscript);
        }
    };

    recognition.onerror = (event: any) => {
        const error = event.error;
        console.error("STT: Recognition error:", error);
        
        if (error === 'network') {
            console.warn("STT: Connection lost to recognition servers.");
            onResult("Error: Your internet connection is currently unstable for voice sync.");
        }

        if (error === 'no-speech') {
            // Quietly reset, no spam
            onEnd?.();
        }
    };

    recognition.onend = () => {
        console.log("STT: Listening session ended.");
        onEnd?.();
    };

    try {
        recognition.start();
    } catch (e) {
        console.error("STT: Start failed:", e);
    }

    return recognition;
};

let sharedAudioCtx: AudioContext | null = null;
let isSynthesizing = false; // Singleton Guard to prevent dual/overlapping outputs

const getAudioCtx = () => {
    if (!sharedAudioCtx && typeof window !== 'undefined') {
        const AC = (window as any).AudioContext || (window as any).webkitAudioContext;
        if (AC) sharedAudioCtx = new AC();
    }
    return sharedAudioCtx;
};

// --- TEXT TO SPEECH (TTS) ---
export const speak = async (
    text: string, 
    onStart?: () => void, 
    onEnd?: () => void, 
    onBuffer?: (payload: { audioB64: string; words: string[]; wtimes: number[]; wdurations: number[] }, text: string) => void
) => {
    // 1. Double-trigger Protection
    if (isSynthesizing) {
        console.warn("TTS: Blocked concurrent synthesis job.");
        return;
    }

    const cleanText = text.replace(/[*_#`]/g, '').trim();
    if (!cleanText) {
        onStart?.();
        setTimeout(() => onEnd?.(), 100);
        return;
    }

    isSynthesizing = true;
    
    // --- ANTI-COLLISION ENGINE ---
    if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
    }

    try {
        console.log("TTS: Requesting synthesis + word timings from backend...");
        const response = await fetch('http://localhost:8000/api/v1/avatar/tts_with_timing', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: cleanText })
        });

        if (response.ok) {
            const json = await response.json();
            const { audio: audioB64, words, wtimes, wdurations } = json;

            if (onBuffer) {
                console.log(`TTS: Sending base64 audio + ${words.length} word timings to avatar iframe.`);
                onStart?.();
                onBuffer({ audioB64, words, wtimes, wdurations }, cleanText);

                // Estimate duration from character count (roughly 60ms/char)
                const estimatedMs = Math.max(1500, cleanText.length * 65);
                setTimeout(() => { onEnd?.(); isSynthesizing = false; }, estimatedMs);
                return;
            }

            // No avatar: decode and play directly
            const binary = atob(audioB64);
            const bytes = new Uint8Array(binary.length);
            for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
            const url = URL.createObjectURL(new Blob([bytes], { type: 'audio/mpeg' }));
            const audio = new Audio(url);
            audio.onplay = () => onStart?.();
            audio.onended = () => { onEnd?.(); URL.revokeObjectURL(url); isSynthesizing = false; };
            await audio.play();
            return;
        }
        
        // Final Fallback: Local Safety Mode
        console.warn("TTS: Cloud Synthesis Failed. Using zero-latency safety fallback.");
        fallbackToBrowser(cleanText, onStart, () => {
             onEnd?.();
             isSynthesizing = false;
        });
        
    } catch (err) {
        console.error("TTS: Synthesis Pipeline Error:", err);
        fallbackToBrowser(cleanText, onStart, () => {
            onEnd?.();
            isSynthesizing = false;
        });
    }
};

const fallbackToBrowser = (text: string, onStart?: () => void, onEnd?: () => void) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
        onEnd?.(); return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const bestVoice = voices.find(v => v.name.includes('Neural')) || 
                      voices.find(v => v.lang.startsWith('en')) || voices[0];
    if (bestVoice) utterance.voice = bestVoice;
    utterance.onstart = () => onStart?.();
    utterance.onend = () => onEnd?.();
    window.speechSynthesis.speak(utterance);
};
