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

  const stats = [
    { label: 'Category', value: workspace.category || 'Uncategorized' },
    { label: 'Tasks', value: taskCount },
    { label: 'Documents', value: docCount },
  ];

  return (
    <div className="h-full overflow-y-auto p-6 no-scrollbar">
      <div className="max-w-2xl space-y-6">
        <div className="grid grid-cols-3 gap-4">
          {stats.map((stat) => (
            <div key={stat.label} className="p-4 rounded-md border border-zinc-100">
              <div className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-2">{stat.label}</div>
              <div className="text-lg font-semibold text-zinc-800">{stat.value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
