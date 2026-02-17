'use client';

import React from 'react';

interface HubSidebarSectionProps {
  label: string;
  count?: number;
  onAdd?: () => void;
  children: React.ReactNode;
}

export function HubSidebarSection({ label, count, onAdd, children }: HubSidebarSectionProps) {
  return (
    <div>
      <div className="px-2 mb-1 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">{label}</span>
          {count !== undefined && (
            <span className="text-[10px] text-zinc-300 tabular-nums">{count}</span>
          )}
        </div>
        {onAdd && (
          <button
            onClick={onAdd}
            className="w-5 h-5 rounded flex items-center justify-center text-zinc-300 hover:text-zinc-600 hover:bg-zinc-100 transition-colors"
            title={`Add ${label.toLowerCase()}`}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>
        )}
      </div>
      <div className="space-y-0.5">
        {children}
      </div>
    </div>
  );
}
