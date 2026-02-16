'use client';

import React from 'react';

interface PhaseHeaderProps {
  step: string;
  title: string;
  subtitle: string;
}

export function PhaseHeader({ step, title, subtitle }: PhaseHeaderProps) {
  return (
    <div className="flex items-center gap-4 mb-4">
      <div className="w-10 h-10 rounded-full bg-white text-slate-900 flex items-center justify-center text-[11px] font-bold shadow-md border border-zinc-100">{step}</div>
      <div className="flex flex-col">
        <h3 className="text-[12px] font-bold text-zinc-800 uppercase tracking-widest leading-none">{title}</h3>
        <span className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider font-medium">{subtitle}</span>
      </div>
    </div>
  );
}
