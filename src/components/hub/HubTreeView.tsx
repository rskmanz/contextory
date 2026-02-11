'use client';

import React, { useState } from 'react';

export interface FileNode {
  id: string;
  name: string;
  type: 'folder' | 'file';
  children?: FileNode[];
}

interface HubTreeViewProps {
  nodes: FileNode[];
  selectedId?: string | null;
  onSelect: (node: FileNode) => void;
}

function TreeItem({
  node,
  depth,
  selectedId,
  onSelect,
}: {
  node: FileNode;
  depth: number;
  selectedId: string | null;
  onSelect: (node: FileNode) => void;
}) {
  const [expanded, setExpanded] = useState(depth === 0);

  if (node.type === 'folder') {
    return (
      <div className="mb-1">
        <button
          onClick={() => setExpanded((prev) => !prev)}
          className="w-full text-left flex items-center gap-2 py-2 hover:bg-zinc-50 rounded transition-colors group text-zinc-500 font-bold"
          style={{ paddingLeft: `${depth * 14 + 12}px` }}
        >
          <svg
            width="10"
            height="10"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            className={`text-zinc-300 transition-transform ${expanded ? 'rotate-90' : ''}`}
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
          <span className="text-[10px] uppercase tracking-[0.2em]">{node.name}</span>
        </button>
        {expanded &&
          node.children?.map((child) => (
            <TreeItem
              key={child.id}
              node={child}
              depth={depth + 1}
              selectedId={selectedId}
              onSelect={onSelect}
            />
          ))}
      </div>
    );
  }

  return (
    <button
      onClick={() => onSelect(node)}
      className={`w-full text-left flex items-center gap-2 py-2.5 rounded transition-all group ${
        selectedId === node.id
          ? 'bg-slate-100 text-slate-900 border border-zinc-100 shadow-sm'
          : 'text-zinc-500 hover:bg-zinc-50'
      }`}
      style={{ paddingLeft: `${depth * 14 + 28}px` }}
    >
      <div className="w-1 h-1 rounded-full bg-slate-300 group-hover:bg-slate-900 shrink-0" />
      <span className="text-[12px] font-medium truncate flex-1 min-w-0">{node.name}</span>
    </button>
  );
}

export function HubTreeView({ nodes, selectedId = null, onSelect }: HubTreeViewProps) {
  return (
    <div>
      {nodes.map((node) => (
        <TreeItem
          key={node.id}
          node={node}
          depth={0}
          selectedId={selectedId}
          onSelect={onSelect}
        />
      ))}
      {nodes.length === 0 && (
        <div className="py-10 text-center text-[10px] text-zinc-300 font-bold uppercase tracking-widest opacity-50 px-4">
          Empty Context
        </div>
      )}
    </div>
  );
}
