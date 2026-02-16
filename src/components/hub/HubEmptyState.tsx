'use client';

import React from 'react';

interface HubEmptyStateProps {
  message: string;
  subtitle?: string;
}

export function HubEmptyState({ message, subtitle }: HubEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full opacity-40 gap-4">
      <div className="w-1.5 h-1.5 rounded-full bg-slate-900" />
      <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-[0.2em]">{message}</span>
      {subtitle && (
        <span className="text-[10px] text-zinc-300 tracking-wide">{subtitle}</span>
      )}
    </div>
  );
}
