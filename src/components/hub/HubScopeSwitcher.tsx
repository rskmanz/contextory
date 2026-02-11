'use client';

import React from 'react';

interface HubScopeSwitcherProps {
  scope: string;
  options: string[];
  onScopeChange: (scope: string) => void;
}

export function HubScopeSwitcher({ scope, options, onScopeChange }: HubScopeSwitcherProps) {
  return (
    <div className="flex bg-slate-50 p-0.5 rounded-xl border border-zinc-100">
      {options.map((option) => (
        <button
          key={option}
          onClick={() => onScopeChange(option)}
          className={`px-3 py-1 text-[9px] font-bold uppercase tracking-widest rounded-lg transition-all ${
            scope === option
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-zinc-400 hover:text-zinc-700'
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
