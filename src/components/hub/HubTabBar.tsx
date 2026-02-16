'use client';

import React from 'react';

export interface Tab {
  id: string;
  label: string;
  type: 'dashboard' | 'editor';
  content?: string;
  fileName?: string;
}

interface HubTabBarProps {
  tabs: Tab[];
  activeTabId: string;
  onSelect: (id: string) => void;
  onClose: (id: string) => void;
}

export function HubTabBar({ tabs, activeTabId, onSelect, onClose }: HubTabBarProps) {
  return (
    <div className="h-11 px-2 flex items-end gap-1 bg-zinc-50/50 border-b border-zinc-100 overflow-x-auto no-scrollbar">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onSelect(tab.id)}
          className={`group relative h-9 px-4 flex items-center gap-2 rounded-t-lg transition-all min-w-[120px] max-w-[200px] border-x border-t ${activeTabId === tab.id
            ? 'bg-white border-zinc-100 text-zinc-900 z-10'
            : 'bg-transparent border-transparent text-zinc-400 hover:bg-zinc-100/50'
            }`}
        >
          <span className="text-[11px] font-medium truncate">{tab.label}</span>
          {tab.id !== 'dashboard' && (
            <div
              onClick={(e) => {
                e.stopPropagation();
                onClose(tab.id);
              }}
              className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-zinc-100 text-zinc-300 hover:text-zinc-600 transition-colors"
            >
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
            </div>
          )}
          {activeTabId === tab.id && (
            <div className="absolute bottom-[-1px] left-0 right-0 h-[1.5px] bg-slate-900 z-20" />
          )}
        </button>
      ))}
    </div>
  );
}
