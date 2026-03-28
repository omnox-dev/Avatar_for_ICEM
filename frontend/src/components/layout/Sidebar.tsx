"use client";
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, BookOpen, FileText, BarChart2, Settings, GraduationCap } from 'lucide-react';

const menuItems = [
  { icon: Home, label: 'Dashboard', href: '/' },
  { icon: BookOpen, label: 'Syllabus', href: '/syllabus' },
  { icon: FileText, label: 'Mock Tests', href: '/mock-tests' },
  { icon: BarChart2, label: 'Analytics', href: '/analytics' },
  { icon: Settings, label: 'Settings', href: '/settings' }
];

export const Sidebar = () => {
  const pathname = usePathname();

  return (
    <div className="w-64 glass h-screen flex flex-col p-6 border-r border-white/5 fixed left-0 top-0">
      <div className="flex items-center gap-3 mb-12 px-2">
        <div className="p-2 bg-primary rounded-xl">
          <GraduationCap size={24} className="text-white" />
        </div>
        <h1 className="text-xl font-bold font-heading bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">SuccessSunflower</h1>
      </div>

      <nav className="flex-1 space-y-2">
        {menuItems.map((item, i) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={i}
              href={item.href}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-2xl transition-all ${
                isActive 
                  ? 'bg-primary/10 text-primary border border-primary/20 shadow-sm' 
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto glass p-5 rounded-2xl border border-white/5">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-secondary to-amber-500 flex items-center justify-center font-bold text-slate-900">JS</div>
          <div>
            <p className="text-sm font-bold text-white">Join Smith</p>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Grade 10-A</p>
          </div>
        </div>
        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
          <div className="h-full bg-primary w-[70%]" />
        </div>
      </div>
    </div>
  );
};
