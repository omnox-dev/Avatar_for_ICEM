"use client";
import React from 'react';
import { BarChart, TrendingUp, Calendar, Heart } from 'lucide-react';

export default function AnalyticsPage() {
  return (
    <div className="p-8 max-w-6xl mx-auto">
      <header className="mb-10 flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold font-heading mb-2 bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">Study Insights</h1>
          <p className="text-slate-400">Deep dive into your learning behavior and exam readiness.</p>
        </div>
        <div className="flex gap-3">
            <button className="glass px-4 py-2 rounded-xl text-sm font-bold text-white">Week</button>
            <button className="bg-primary px-4 py-2 rounded-xl text-sm font-bold text-white shadow-lg shadow-indigo-500/10">Month</button>
        </div>
      </header>

      <div className="grid grid-cols-12 gap-8">
          <div className="col-span-8 space-y-8">
              <div className="glass p-8 rounded-3xl border border-white/5 h-[400px] flex items-center justify-center">
                  <div className="text-center space-y-4">
                      <div className="p-4 rounded-full bg-primary/10 inline-block text-primary">
                          <BarChart size={40} />
                      </div>
                      <h3 className="text-xl font-bold text-white">Visual Progress Tracking</h3>
                      <p className="text-slate-400 max-w-xs text-sm">Interactive charts for weak topics and subject-wise mastery is arriving soon.</p>
                  </div>
              </div>
          </div>
          <div className="col-span-4 space-y-6">
              <div className="glass p-6 rounded-3xl border border-white/5">
                  <div className="flex items-center gap-4 mb-4">
                      <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-500">
                          <TrendingUp size={20} />
                      </div>
                      <h4 className="font-bold text-white">Growth Peak</h4>
                  </div>
                  <p className="text-3xl font-bold text-white mb-1">+12%</p>
                  <p className="text-xs text-slate-400">Study efficiency increase this month</p>
              </div>

              <div className="glass p-6 rounded-3xl border border-white/5 bg-gradient-to-br from-rose-500/5 to-transparent">
                  <div className="flex items-center gap-4 mb-4">
                      <div className="p-3 rounded-2xl bg-rose-500/10 text-rose-500">
                          <Heart size={20} />
                      </div>
                      <h4 className="font-bold text-white">Mood Tracker</h4>
                  </div>
                  <p className="text-xl font-bold text-white mb-1">Motivated 🔥</p>
                  <p className="text-xs text-slate-400">Based on your recent study sessions</p>
              </div>
          </div>
      </div>
    </div>
  );
}
