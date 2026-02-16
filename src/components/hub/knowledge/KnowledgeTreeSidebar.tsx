'use client';

import React from 'react';
import { HubSidebar, HubTreeView } from '../index';
import type { FileNode } from '../index';

interface KnowledgeTreeSidebarProps {
  tree: FileNode[];
  selectedFileId: string | null;
  onSelectFile: (node: FileNode) => void;
  onAddDocument?: () => void;
}

export function KnowledgeTreeSidebar({ tree, selectedFileId, onSelectFile, onAddDocument }: KnowledgeTreeSidebarProps) {
  return (
    <HubSidebar width="w-56" className="z-10">
      <div className="py-8 px-4">
        {onAddDocument && (
          <button
            onClick={onAddDocument}
            className="w-full mb-6 px-4 py-2.5 bg-zinc-100 text-zinc-700 border border-zinc-200 rounded-xl text-[10px] font-bold uppercase tracking-[0.15em] hover:bg-zinc-200 transition-all active:scale-95"
          >
            + Document
          </button>
        )}
        {tree.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 opacity-40 gap-3">
            <div className="w-1 h-1 rounded-full bg-slate-900" />
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em]">No documents</span>
          </div>
        ) : (
          <HubTreeView
            nodes={tree}
            selectedId={selectedFileId}
            onSelect={onSelectFile}
          />
        )}
      </div>
    </HubSidebar>
  );
}
