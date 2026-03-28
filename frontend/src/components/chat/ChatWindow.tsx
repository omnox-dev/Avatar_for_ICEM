import React, { useState, useEffect, useRef } from 'react';
import { Send, Mic, Sparkles, Loader2, Volume2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { startListening, speak } from '@/lib/voice';

export const ChatWindow = ({ onAIResponse }: { onAIResponse?: (text: string) => void }) => {
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, text: "Hey Champ! Ready to crush your Class 10 prep today? What should we learn?", sender: 'ai' }
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<WebSocket | null>(null);

  // Initialize WebSocket connection to Backend
  useEffect(() => {
    const socket = new WebSocket('ws://localhost:8000/ws/chat');
    socketRef.current = socket;

    socket.onmessage = (event) => {
      const data = event.data;
      
      if (data === "__END__") {
        setIsThinking(false);
        return;
      }

      setMessages(prev => {
        const lastMsg = prev[prev.length - 1];
        if (lastMsg && lastMsg.sender === 'ai' && lastMsg.id > Date.now() - 10000) {
            const updatedText = lastMsg.text + data;
            return [...prev.slice(0, -1), { ...lastMsg, text: updatedText }];
        }
        return [...prev, { id: Date.now(), text: data, sender: 'ai' }];
      });
    };

    socket.onclose = () => console.warn("WebSocket closed. Attempting reconnect...");
    socket.onerror = (err) => console.error("WebSocket error:", err);

    return () => socket.close();
  }, []);

  // --- Voice Input (Unified STT) ---
  const handleStartListening = () => {
    startListening((text) => {
        setInput(text);
    }, () => {
        setIsListening(false);
    });
    setIsListening(true);
  };

  const stopListening = () => setIsListening(false);

  // --- Voice Output (Using new free high-quality TTS) ---
  const speakText = (text: string) => {
    if (onAIResponse) onAIResponse(text);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => { scrollToBottom(); }, [messages]);

  // Trigger Avatar when AI finishes response
  useEffect(() => {
    if (!isThinking) {
        const lastMsg = messages[messages.length - 1];
        if (lastMsg && lastMsg.sender === 'ai' && lastMsg.text.length > 2) {
            // Check if we already spoke this EXACT message to prevent loops
            const lastSpoken = (window as any)._lastSpokenText;
            if (lastSpoken !== lastMsg.text) {
                if (onAIResponse) onAIResponse(lastMsg.text);
                (window as any)._lastSpokenText = lastMsg.text;
            }
        }
    }
  }, [isThinking, messages, onAIResponse]);

  const handleSend = async () => {
    if (!input.trim() || isThinking || !socketRef.current) return;
    
    // Check if WebSocket is ready (OPEN)
    if (socketRef.current.readyState !== WebSocket.OPEN) {
        console.warn("WebSocket is still connecting. Retrying in 1s...");
        setMessages(prev => [...prev, { id: Date.now(), text: "Connecting to Study Core...", sender: 'ai' }]);
        return;
    }

    const userMsg = { id: Date.now(), text: input, sender: 'user' };
    setMessages(prev => [...prev, userMsg]);
    setIsThinking(true);

    // Send query to Backend via WebSocket
    try {
        socketRef.current.send(JSON.stringify({
            message: input,
            subject: "General",
            mode: "simplified"
        }));
        setInput('');
    } catch (err) {
        console.error("WS Send Error:", err);
        setIsThinking(false);
    }
  };

  return (
    <div className="flex flex-col h-full glass rounded-3xl overflow-hidden">
      <div className="p-6 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <h2 className="font-semibold text-lg">SuccessSunflower</h2>
        </div>
        <div className="flex gap-2">
            <span className="px-3 py-1 bg-primary/20 rounded-full text-xs font-medium border border-primary/30 flex items-center gap-1">
                <Sparkles size={12} className="text-secondary" /> Smart Mode
            </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
        {messages.map((msg) => (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            key={msg.id}
            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[80%] p-4 rounded-2xl ${
              msg.sender === 'user' 
                ? 'bg-primary text-white ml-auto rounded-tr-none' 
                : 'glass text-slate-100 rounded-tl-none border border-white/5'
            }`}>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
              {msg.sender === 'ai' && (
                  <button 
                    onClick={() => speakText(msg.text)} 
                    className="mt-2 text-xs text-primary flex items-center gap-1 hover:text-primary/80"
                  >
                    <Volume2 size={12} /> Repeat
                  </button>
              )}
            </div>
          </motion.div>
        ))}
        {isThinking && (
            <div className="flex justify-start">
               <div className="glass p-4 rounded-2xl rounded-tl-none border border-white/5">
                <Loader2 size={16} className="animate-spin text-primary" />
               </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-6 border-t border-white/10 bg-white/5">
        <div className="relative flex items-center gap-3">
          <button 
            onClick={handleStartListening}
            className={`p-3 rounded-full glass hover:bg-white/10 transition-colors ${isListening ? 'text-rose-500 animate-pulse' : 'text-slate-300'}`}
          >
            <Mic size={20} />
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            disabled={isThinking}
            placeholder={isListening ? "Listening... Speak now!" : "Ask anything (e.g., 'Explain Bohr's Model')..."}
            className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-5 py-3 text-sm focus:outline-none focus:border-primary/50 transition-colors disabled:opacity-50"
          />
          <button 
            onClick={handleSend}
            disabled={isThinking || !input.trim()}
            className="p-3 rounded-full bg-primary hover:bg-primary/80 transition-all shadow-lg shadow-indigo-500/20 disabled:scale-95 disabled:opacity-50"
          >
            <Send size={20} className="text-white" />
          </button>
        </div>
      </div>
    </div>
  );
};
