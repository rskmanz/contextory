'use client';

import React from 'react';

interface HubContextBarProps {
  workspaces: { id: string; name: string; icon?: string }[];
  selectedContext: string;
  onSelect: (ctx: string) => void;
  allLabel?: string;
}

export function HubContextBar({
  workspaces,
  selectedContext,
  onSelect,
  allLabel = 'All',
}: HubContextBarProps) {
  return (
    <div className="h-10 px-5 flex items-center gap-1 border-b border-zinc-100 bg-zinc-50/60 shrink-0">
      <button
        onClick={() => onSelect('global')}
        className={`h-6 px-2.5 rounded text-[11px] font-medium transition-all ${
          selectedContext === 'global'
            ? 'bg-white text-zinc-900 shadow-sm ring-1 ring-zinc-200'
            : 'text-zinc-500 hover:text-zinc-700 hover:bg-white/80'
        }`}
      >
        {allLabel}
      </button>
      {workspaces.map(ws => (
        <button
          key={ws.id}
          onClick={() => onSelect(ws.id)}
          className={`h-6 px-2.5 rounded text-[11px] font-medium transition-all ${
            selectedContext === ws.id
              ? 'bg-white text-zinc-900 shadow-sm ring-1 ring-zinc-200'
              : 'text-zinc-500 hover:text-zinc-700 hover:bg-white/80'
          }`}
        >
          {ws.name}
        </button>
      ))}
    </div>
  );
}
