"use client";
import React from 'react';
import { BookOpen, Trophy, Clock } from 'lucide-react';

export const StudyProgress = () => {
    const stats = [
        { label: "Concepts Mastered", value: "12/45", icon: BookOpen, color: "text-blue-400" },
        { label: "Mock Test Score", value: "88%", icon: Trophy, color: "text-amber-400" },
        { label: "Study Time", value: "14.5h", icon: Clock, color: "text-emerald-400" }
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {stats.map((stat, i) => (
                <div key={i} className="glass p-5 rounded-2xl border border-white/5 hover:border-white/10 transition-all hover:translate-y-[-2px]">
                    <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-xl bg-white/5 ${stat.color}`}>
                            <stat.icon size={22} />
                        </div>
                        <div>
                            <p className="text-xs text-slate-400 font-medium">{stat.label}</p>
                            <p className="text-xl font-bold text-white">{stat.value}</p>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};
