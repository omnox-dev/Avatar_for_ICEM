"use client";
import React from 'react';
import { Book, CheckCircle, PlayCircle, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

const subjects = [
  { 
    name: "Science", 
    chapters: [
      { name: "Light - Reflection", progress: 85, status: "completed" },
      { name: "Electricity", progress: 40, status: "in-progress" },
      { name: "Life Processes", progress: 0, status: "locked" }
    ],
    color: "from-blue-500 to-indigo-600"
  },
  { 
    name: "Mathematics", 
    chapters: [
      { name: "Triangles", progress: 100, status: "completed" },
      { name: "Trigonometry", progress: 20, status: "in-progress" },
      { name: "Probability", progress: 0, status: "locked" }
    ],
    color: "from-amber-400 to-orange-600"
  }
];

export default function SyllabusPage() {
  return (
    <div className="p-8 max-w-6xl mx-auto">
      <header className="mb-10">
        <h1 className="text-4xl font-bold font-heading mb-2 bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">Curriculum Explorer</h1>
        <p className="text-slate-400 text-lg">Master your Class 10 CBSE syllabus one chapter at a time.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {subjects.map((subject, i) => (
          <div key={i} className="glass p-8 rounded-3xl border border-white/5 space-y-6">
            <div className={`h-2 w-24 rounded-full bg-gradient-to-r ${subject.color}`} />
            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
              <Book size={24} className="text-primary" /> {subject.name}
            </h2>

            <div className="space-y-4">
              {subject.chapters.map((chapter, j) => (
                <motion.div 
                    whileHover={{ x: 5 }}
                    key={j} 
                    className="p-4 bg-white/5 rounded-2xl border border-white/5 flex items-center justify-between group"
                >
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-semibold text-white/90">{chapter.name}</span>
                        <span className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">{chapter.progress}%</span>
                    </div>
                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-primary transition-all duration-1000" style={{ width: `${chapter.progress}%` }} />
                    </div>
                  </div>
                  
                  <div className="ml-6">
                      {chapter.status === 'completed' ? (
                          <CheckCircle size={20} className="text-emerald-400" />
                      ) : (
                          <button className="p-2 rounded-xl bg-primary/20 text-primary hover:bg-primary hover:text-white transition-all">
                              <PlayCircle size={20} />
                          </button>
                      )}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Floating Insight Area */}
      <div className="mt-12 glass p-6 rounded-3xl border border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-amber-400/10 text-amber-400">
                  <Clock size={24} />
              </div>
              <div>
                  <h3 className="font-bold text-white">Next Lesson: Refraction</h3>
                  <p className="text-sm text-slate-400">Scheduled for 4:00 PM Tomorrow</p>
              </div>
          </div>
          <button className="bg-primary px-6 py-3 rounded-2xl text-white font-bold hover:bg-primary/80 transition-all">
              Mark as Prepared
          </button>
      </div>
    </div>
  );
}
