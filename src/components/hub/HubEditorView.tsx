'use client';

import React from 'react';
import type { Tab } from './HubTabBar';

interface HubEditorViewProps {
  tab: Tab;
}

export function HubEditorView({ tab }: HubEditorViewProps) {
  return (
    <div className="h-full flex flex-col bg-white">
      <div className="px-6 py-3 border-b border-zinc-50 flex items-center justify-between shrink-0 bg-zinc-50/10">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em]">
            {tab.label}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 border-r border-zinc-100 pr-4 mr-1">
            <button className="p-1.5 hover:bg-zinc-100 rounded text-zinc-400 hover:text-zinc-600 transition-colors">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 7V4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2h-12a2 2 0 0 1-2-2v-3" /><path d="M9 12h12" /><path d="m16 7 5 5-5 5" /></svg>
            </button>
            <button className="p-1.5 hover:bg-zinc-100 rounded text-zinc-400 hover:text-zinc-600 transition-colors">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" /></svg>
            </button>
          </div>
          <button className="text-[10px] font-bold text-zinc-400 hover:text-zinc-900 transition-colors uppercase tracking-widest">Discard</button>
          <button className="px-4 py-1.5 bg-slate-900 text-white text-[10px] font-bold rounded-lg hover:bg-slate-700 transition-colors uppercase tracking-[0.1em] shadow-sm">Save Changes</button>
        </div>
      </div>
      <div className="flex-1 p-8 overflow-y-auto bg-white">
        <div className="max-w-3xl mx-auto h-full">
          <textarea
            className="w-full h-full text-[14px] text-zinc-800 focus:outline-none resize-none bg-transparent font-sans leading-relaxed placeholder-zinc-300"
            defaultValue={tab.content}
            placeholder="Start writing..."
            spellCheck={false}
          />
        </div>
      </div>
      <div className="h-8 px-6 border-t border-zinc-50 flex items-center justify-between bg-zinc-50/30">
        <div className="text-[9px] text-zinc-300 font-medium uppercase tracking-wider">Markdown Editor Active</div>
        <div className="text-[9px] text-zinc-300 font-medium tracking-wider">Words: {tab.content?.split(/\s+/).length || 0}</div>
      </div>
    </div>
  );
}
