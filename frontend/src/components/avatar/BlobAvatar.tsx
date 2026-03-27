import React from 'react';
import { motion } from 'framer-motion';

export const BlobAvatar = ({ isSpeaking }: { isSpeaking?: boolean }) => {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
      {/* Background Glow */}
      <motion.div
        animate={{
          scale: isSpeaking ? [1, 1.2, 1] : [1, 1.05, 1],
          opacity: isSpeaking ? [0.3, 0.6, 0.3] : [0.2, 0.3, 0.2],
        }}
        transition={{
          duration: isSpeaking ? 2 : 4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute w-64 h-64 bg-primary/30 rounded-full blur-[80px]"
      />

      {/* The Blob */}
      <motion.div
        animate={{
          borderRadius: [
            "60% 40% 30% 70% / 60% 30% 70% 40%",
            "30% 60% 70% 40% / 50% 60% 30% 60%",
            "60% 40% 30% 70% / 60% 30% 70% 40%",
          ],
          scale: isSpeaking ? [1, 1.1, 1] : 1,
          rotate: [0, 90, 180, 270, 360],
        }}
        transition={{
          borderRadius: {
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          },
          rotate: {
            duration: 20,
            repeat: Infinity,
            ease: "linear",
          },
          scale: {
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }
        }}
        className="relative w-48 h-48 bg-gradient-to-br from-primary via-indigo-500 to-secondary shadow-2xl overflow-hidden glass border border-white/20"
      >
        {/* Animated Inner Gradients for Depth */}
        <motion.div 
            animate={{ 
                x: [-20, 20, -20],
                y: [-20, 20, -20]
            }}
            transition={{
                duration: 5,
                repeat: Infinity,
                ease: "easeInOut"
            }}
            className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent blur-xl" 
        />
        
        {/* Pulsing Core */}
        {isSpeaking && (
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.5, 0] }}
                transition={{ duration: 1, repeat: Infinity }}
                className="absolute inset-0 bg-white/30 blur-2xl flex items-center justify-center"
            />
        )}
      </motion.div>

      {/* Interactive Particles */}
      {isSpeaking && (
          <div className="absolute inset-0 pointer-events-none">
              {[...Array(6)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ 
                        opacity: [0, 1, 0],
                        scale: [0, 1.5, 0],
                        x: (Math.random() - 0.5) * 200,
                        y: (Math.random() - 0.5) * 200,
                    }}
                    transition={{
                        duration: 2,
                        repeat: Infinity,
                        delay: i * 0.3,
                    }}
                    className="absolute top-1/2 left-1/2 w-2 h-2 rounded-full bg-secondary/50 blur-[2px]"
                  />
              ))}
          </div>
      )}
    </div>
  );
};
