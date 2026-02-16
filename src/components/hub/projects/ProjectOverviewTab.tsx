'use client';

import React from 'react';
import type { Workspace } from '@/types';
import type { FileNode } from '../HubTreeView';

interface ProjectOverviewTabProps {
  workspace: Workspace;
  taskCount: number;
  knowledgeTree: FileNode[];
}

export function ProjectOverviewTab({ workspace, taskCount, knowledgeTree }: ProjectOverviewTabProps) {
  const docCount = knowledgeTree.reduce((acc, f) => acc + (f.children?.length || 0), 0);

  return (
    <div className="h-full overflow-y-auto p-16 space-y-24 no-scrollbar">
      <div className="grid grid-cols-2 gap-10 max-w-2xl">
        {[
          { label: 'Category', val: workspace.category || 'Uncategorized' },
          { label: 'Tasks', val: taskCount },
          { label: 'Documents', val: docCount },
        ].map((stat, i) => (
          <div key={i} className="bg-white border-b border-zinc-50 pb-6">
            <div className="text-[9px] text-zinc-300 font-black uppercase tracking-[0.3em] mb-2">{stat.label}</div>
            <div className="text-xl font-bold text-slate-900 tracking-tighter">{stat.val}</div>
          </div>
        ))}
      </div>
      <div className="w-1 h-1 rounded-full bg-slate-900" />
    </div>
  );
}
