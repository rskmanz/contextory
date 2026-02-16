'use client';

import React from 'react';
import type { ObjectItem } from '@/types';

interface ProjectKnowledgeTabProps {
  selectedItem: ObjectItem | null;
  workspaceName: string;
}

export function ProjectKnowledgeTab({ selectedItem, workspaceName }: ProjectKnowledgeTabProps) {
  if (!selectedItem) {
    return (
      <div className="h-full flex flex-col bg-white overflow-y-auto no-scrollbar">
        <div className="flex-1 flex items-center justify-center opacity-10">
          <div className="w-1 h-1 rounded-full bg-slate-900 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-white overflow-y-auto no-scrollbar">
      <div className="p-16 space-y-12 max-w-2xl mx-auto w-full">
        <input
          className="w-full text-4xl font-extrabold text-slate-900 focus:outline-none"
          defaultValue={selectedItem.name.replace('.md', '')}
          key={selectedItem.id}
        />
        <div className="border-t border-zinc-50 pt-12">
          <textarea
            key={selectedItem.id + '-content'}
            className="w-full h-96 text-[16px] text-slate-600 focus:outline-none resize-none bg-transparent"
            defaultValue={`# ${selectedItem.name}\n\nProject documentation for ${workspaceName}.`}
          />
        </div>
      </div>
    </div>
  );
}
