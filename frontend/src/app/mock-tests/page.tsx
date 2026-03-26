"use client";
import React from 'react';
import { FileText, Trophy, ArrowRight, Zap, Target } from 'lucide-react';
import { motion } from 'framer-motion';

const tests = [
  { title: "Science: Physics (Optics)", duration: "45 mins", questions: 25, difficulty: "High" },
  { title: "Math: Trigonometry", duration: "60 mins", questions: 30, difficulty: "Medium" },
  { title: "Daily Quick Quiz", duration: "10 mins", questions: 10, difficulty: "Easy" }
];

export default function MockTestsPage() {
  return (
    <div className="p-8 max-w-6xl mx-auto">
      <header className="mb-10 text-center">
        <div className="inline-flex p-3 rounded-2xl bg-primary/20 text-primary mb-4">
            <Trophy size={32} />
        </div>
        <h1 className="text-5xl font-bold font-heading mb-2 bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">Exam Arena</h1>
        <p className="text-slate-400 text-lg">Practice makes permanent. Take a mock test and improve your score.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {tests.map((test, i) => (
              <motion.div 
                whileHover={{ y: -5 }}
                key={i} 
                className="glass p-6 rounded-3xl border border-white/5 flex flex-col group relative overflow-hidden"
              >
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                      <Zap size={80} />
                  </div>
                  
                  <div className="mb-6">
                      <div className="flex items-center gap-2 text-[10px] uppercase font-bold text-primary tracking-widest mb-2">
                          <Target size={12} /> {test.difficulty} difficulty
                      </div>
                      <h3 className="text-xl font-bold text-white mb-1">{test.title}</h3>
                      <p className="text-sm text-slate-400">{test.duration} • {test.questions} Questions</p>
                  </div>

                  <button className="mt-auto w-full py-3 rounded-2xl bg-white/5 hover:bg-primary transition-all text-white font-bold flex items-center justify-center gap-2 group">
                      Start Test <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  </button>
              </motion.div>
          ))}
      </div>

      {/* Stats Quick Look */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="glass p-8 rounded-3xl border-l-4 border-emerald-500">
              <h3 className="text-lg font-bold text-white mb-4">Last Score Performance</h3>
              <div className="flex items-end gap-2">
                  <span className="text-5xl font-bold text-white">92</span>
                  <span className="text-slate-400 mb-2 font-bold">%</span>
                  <div className="ml-auto flex items-center gap-1 text-emerald-400 font-bold">
                      <Zap size={16} /> +4% from last
                  </div>
              </div>
          </div>
          <div className="glass p-8 rounded-3xl border-l-4 border-primary">
              <h3 className="text-lg font-bold text-white mb-4">Questions Attempted</h3>
              <div className="flex items-end gap-2">
                  <span className="text-5xl font-bold text-white">412</span>
                  <span className="text-slate-400 mb-2 font-bold">Today</span>
              </div>
          </div>
      </div>
    </div>
  );
}
