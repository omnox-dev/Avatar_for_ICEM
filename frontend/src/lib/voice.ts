/**
 * Prof. Aiden UI - Standardized Neural Voice Engine
 * Handles full-duplex conversational AI (STT & TTS)
 */

// --- SPEECH RECOGNITION (STT) ---
export const startListening = (onResult: (text: string) => void, onEnd?: () => void) => {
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
        const transcript = event.results[0][0].transcript;
        console.log("STT: Interim Result:", transcript);
        if (event.results[0].isFinal) {
            console.log("STT: Final Transcript:", transcript);
            onResult(transcript);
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

// --- TEXT TO SPEECH (TTS) ---
export const speak = async (
    text: string, 
    onStart?: () => void, 
    onEnd?: () => void, 
    onBuffer?: (buffer: AudioBuffer) => void
) => {
    const cleanText = text.replace(/[*_#`]/g, '').trim();
    if (!cleanText) {
        onStart?.();
        setTimeout(() => onEnd?.(), 100);
        return;
    }

    // --- ANTI-COLLISION ENGINE ---
    if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
    }

    try {
        console.log("TTS: Requesting synthesis from backend...");
        const response = await fetch('http://localhost:8000/api/v1/avatar/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: cleanText })
        });

        if (response.ok) {
            const blob = await response.blob();
            if (blob.size > 100) {
                const arrayBuffer = await blob.arrayBuffer();
                const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
                const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);

                if (onBuffer) {
                    console.log("TTS: 3D Sync Mode Active - Handing over buffer.");
                    onStart?.();
                    onBuffer(audioBuffer);
                    setTimeout(() => onEnd?.(), (audioBuffer.duration * 1000) + 500);
                    return;
                }

                const url = URL.createObjectURL(blob);
                const audio = new Audio(url);
                audio.onplay = () => onStart?.();
                audio.onended = () => { onEnd?.(); URL.revokeObjectURL(url); };
                await audio.play();
                return;
            }
        }
        
        // Final Fallback: Local Safety Mode
        console.warn("TTS: Cloud Synthesis Failed. Using zero-latency safety fallback.");
        fallbackToBrowser(cleanText, onStart, onEnd);
        
    } catch (err) {
        console.error("TTS: Synthesis Pipeline Error:", err);
        fallbackToBrowser(cleanText, onStart, onEnd);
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
