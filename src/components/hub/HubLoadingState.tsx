'use client';

import React from 'react';

interface HubLoadingStateProps {
  message?: string;
}

export function HubLoadingState({ message = 'Loading' }: HubLoadingStateProps) {
  return (
    <div className="flex h-full items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-4">
        <div className="w-2 h-2 rounded-full bg-slate-900 animate-pulse" />
        <span className="text-[10px] font-bold text-zinc-300 uppercase tracking-[0.3em]">{message}</span>
      </div>
    </div>
  );
}
