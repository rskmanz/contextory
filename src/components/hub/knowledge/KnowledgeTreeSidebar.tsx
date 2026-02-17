'use client';

import React from 'react';
import { HubSidebar } from '../HubSidebar';
import { HubSidebarItem } from '../HubSidebarItem';
import { HubSidebarSection } from '../HubSidebarSection';
import type { FileNode } from '../HubTreeView';

const DOC_ICON = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-zinc-400">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
  </svg>
);

interface KnowledgeTreeSidebarProps {
  tree: FileNode[];
  selectedFileId: string | null;
  onSelectFile: (node: FileNode) => void;
  onAddDocument?: () => void;
}

/** Flatten a tree of FileNodes into a flat list of file-type nodes */
function flattenFiles(nodes: FileNode[]): FileNode[] {
  const result: FileNode[] = [];
  for (const node of nodes) {
    if (node.type === 'file') {
      result.push(node);
    }
    if (node.children) {
      result.push(...flattenFiles(node.children));
    }
  }
  return result;
}

export function KnowledgeTreeSidebar({ tree, selectedFileId, onSelectFile, onAddDocument }: KnowledgeTreeSidebarProps) {
  const files = flattenFiles(tree);

  return (
    <HubSidebar width="w-56" className="z-10">
      <div className="py-3 px-3">
        <HubSidebarSection
          label="Documents"
          count={files.length}
          onAdd={onAddDocument}
        >
          {files.length === 0 ? (
            <div className="flex items-center justify-center py-12">
              <span className="text-[11px] text-zinc-300">No documents</span>
            </div>
          ) : (
            files.map(file => (
              <HubSidebarItem
                key={file.id}
                id={file.id}
                name={file.name}
                icon={DOC_ICON}
                isSelected={selectedFileId === file.id}
                onSelect={() => onSelectFile(file)}
              />
            ))
          )}
        </HubSidebarSection>
      </div>
    </HubSidebar>
  );
}
