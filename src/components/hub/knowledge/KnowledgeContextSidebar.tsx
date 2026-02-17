'use client';

import React from 'react';
import { HubSidebar } from '../HubSidebar';
import { HubSidebarItem } from '../HubSidebarItem';
import { HubSidebarSection } from '../HubSidebarSection';
import type { Workspace } from '@/types';

interface KnowledgeContextSidebarProps {
  workspaces: Workspace[];
  selectedContext: string;
  onSelectContext: (context: string) => void;
  onCreateProject?: () => void;
  onRenameProject?: (id: string, name: string) => void;
  onDeleteProject?: (id: string) => void;
}

export function KnowledgeContextSidebar({
  workspaces,
  selectedContext,
  onSelectContext,
  onCreateProject,
  onRenameProject,
  onDeleteProject,
}: KnowledgeContextSidebarProps) {
  const handleDeleteProject = (id: string) => {
    if (onDeleteProject) {
      onDeleteProject(id);
      if (selectedContext === id) {
        onSelectContext('global');
      }
    }
  };

  return (
    <HubSidebar width="w-44" className="z-20">
      <div className="pt-3 px-3 space-y-2">
        <HubSidebarItem
          id="global"
          name="Global"
          isSelected={selectedContext === 'global'}
          onSelect={() => onSelectContext('global')}
        />

        <div className="h-px bg-zinc-100 mx-2" />

        <HubSidebarSection
          label="Projects"
          count={workspaces.length}
          onAdd={onCreateProject}
        >
          {workspaces.map(ws => (
            <HubSidebarItem
              key={ws.id}
              id={ws.id}
              name={ws.icon ? `${ws.icon} ${ws.name}` : ws.name}
              isSelected={selectedContext === ws.id}
              onSelect={() => onSelectContext(ws.id)}
              onRename={onRenameProject}
              onDelete={onDeleteProject ? handleDeleteProject : undefined}
            />
          ))}
        </HubSidebarSection>
      </div>
    </HubSidebar>
  );
}
