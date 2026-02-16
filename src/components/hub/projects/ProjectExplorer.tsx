'use client';

import React from 'react';
import { HubSidebar } from '../HubSidebar';
import { ProjectSidebarItem } from './ProjectSidebarItem';
import type { Workspace } from '@/types';

interface ProjectExplorerProps {
  workspaces: Workspace[];
  activeWorkspaceId: string | undefined;
  onSelectWorkspace: (ws: Workspace) => void;
  onCreateProject: () => void;
  onRenameProject: (id: string, name: string) => void;
  onDeleteProject: (id: string) => void;
}

export function ProjectExplorer({
  workspaces,
  activeWorkspaceId,
  onSelectWorkspace,
  onCreateProject,
  onRenameProject,
  onDeleteProject,
}: ProjectExplorerProps) {
  return (
    <HubSidebar width="w-64" className="z-30">
      <div className="py-8 px-4 space-y-1">
        <div className="px-4 mb-4 flex items-center justify-between">
          <span className="text-[9px] font-black text-zinc-300 uppercase tracking-[0.2em]">Projects</span>
          <button
            onClick={onCreateProject}
            className="w-6 h-6 rounded-md flex items-center justify-center text-zinc-300 hover:text-zinc-600 hover:bg-zinc-100 transition-all"
            title="New Project"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>
        </div>
        {workspaces.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 opacity-40 gap-3">
            <div className="w-1 h-1 rounded-full bg-slate-900" />
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em]">No projects</span>
          </div>
        ) : (
          workspaces.map((ws) => (
            <ProjectSidebarItem
              key={ws.id}
              workspace={ws}
              isSelected={activeWorkspaceId === ws.id}
              onSelect={onSelectWorkspace}
              onRename={onRenameProject}
              onDelete={onDeleteProject}
            />
          ))
        )}
      </div>
    </HubSidebar>
  );
}
