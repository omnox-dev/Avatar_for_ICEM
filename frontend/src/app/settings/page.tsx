"use client";
import React from 'react';
import { Settings, User, Bell, Lock, Database } from 'lucide-react';

export default function SettingsPage() {
    const sections = [
        { icon: User, label: "Profile Settings", desc: "Manage your name, avatar, and grade info." },
        { icon: Bell, label: "Notifications", desc: "Control email and browser alerts for study reminders." },
        { icon: Database, label: "Knowledge Storage", desc: "Index your own external PDFs or notes." },
        { icon: Lock, label: "API Configuration", desc: "Change Gemini or D-ID API keys for the session." }
    ];

    return (
        <div className="p-8 max-w-4xl mx-auto">
            <header className="mb-10 text-center">
                <h1 className="text-3xl font-bold font-heading mb-2 text-white">Account Preferences</h1>
                <p className="text-slate-400 text-sm">Customize your personal AI Study Buddy experience.</p>
            </header>

            <div className="space-y-4">
                {sections.map((section, i) => (
                    <div key={i} className="glass p-6 rounded-3xl border border-white/5 hover:bg-white/5 transition-all cursor-pointer flex items-center justify-between group">
                        <div className="flex items-center gap-6">
                            <div className="p-4 rounded-2xl bg-white/5 text-slate-300 group-hover:text-primary transition-colors">
                                <section.icon size={24} />
                            </div>
                            <div>
                                <h3 className="font-bold text-white group-hover:text-primary transition-colors">{section.label}</h3>
                                <p className="text-sm text-slate-400">{section.desc}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            
            <div className="mt-12 text-center text-[10px] text-slate-500 uppercase tracking-widest font-bold">
                StudyBuddy v1.0.0 • Powered by Google Gemini & D-ID
            </div>
        </div>
    );
}
