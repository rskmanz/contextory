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
      <div className="h-full flex items-center justify-center">
        <p className="text-[13px] text-zinc-400">Select a document from the sidebar</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col overflow-y-auto no-scrollbar">
      <div className="max-w-2xl mx-auto w-full p-8 space-y-6">
        <input
          className="w-full text-xl font-bold text-zinc-900 focus:outline-none bg-transparent"
          defaultValue={selectedItem.name.replace('.md', '')}
          key={selectedItem.id}
        />
        <div className="border-t border-zinc-100 pt-6">
          <textarea
            key={selectedItem.id + '-content'}
            className="w-full h-80 text-[13px] text-zinc-600 focus:outline-none resize-none bg-transparent leading-relaxed"
            defaultValue={`# ${selectedItem.name}\n\nProject documentation for ${workspaceName}.`}
          />
        </div>
      </div>
    </div>
  );
}
