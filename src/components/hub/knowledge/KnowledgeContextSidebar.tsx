'use client';

import React, { useState, useRef, useEffect } from 'react';
import { HubSidebar } from '../HubSidebar';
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
  const [menuId, setMenuId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);
  const editInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuId(null);
      }
    };
    if (menuId) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [menuId]);

  useEffect(() => {
    if (editingId && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [editingId]);

  const startRename = (ws: Workspace) => {
    setEditName(ws.name);
    setEditingId(ws.id);
    setMenuId(null);
  };

  const commitRename = () => {
    if (!editingId) return;
    const trimmed = editName.trim();
    if (trimmed && onRenameProject) {
      onRenameProject(editingId, trimmed);
    }
    setEditingId(null);
  };

  return (
    <HubSidebar width="w-44" className="z-20">
      <div className="pt-5 px-3 space-y-0.5">
        <button
          onClick={() => onSelectContext('global')}
          className={`w-full text-left px-4 py-3 rounded-xl transition-all ${selectedContext === 'global'
            ? 'bg-zinc-100 text-zinc-900 border border-zinc-200'
            : 'text-zinc-400 hover:text-zinc-700 hover:bg-zinc-50 border border-transparent'
          }`}
        >
          <span className="text-[11px] font-bold uppercase tracking-[0.15em]">Global</span>
        </button>

        <div className="h-px bg-zinc-100 my-3 mx-3" />

        <div className="px-3 mb-2 flex items-center justify-between">
          <span className="text-[9px] font-bold text-zinc-300 uppercase tracking-[0.15em]">Projects</span>
          {onCreateProject && (
            <button
              onClick={onCreateProject}
              className="w-5 h-5 rounded flex items-center justify-center text-zinc-300 hover:text-zinc-600 hover:bg-zinc-100 transition-all"
              title="New Project"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </button>
          )}
        </div>

        {workspaces.map(ws => (
          <div key={ws.id} className="relative group">
            {editingId === ws.id ? (
              <div className="px-4 py-2.5">
                <input
                  ref={editInputRef}
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  onBlur={commitRename}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitRename();
                    if (e.key === 'Escape') setEditingId(null);
                  }}
                  className="w-full text-[11px] font-medium text-zinc-800 bg-white border border-zinc-200 rounded-md px-2 py-1 outline-none focus:border-zinc-400"
                />
              </div>
            ) : (
              <button
                onClick={() => onSelectContext(ws.id)}
                onDoubleClick={() => { if (onRenameProject) startRename(ws); }}
                className={`w-full text-left px-4 py-3 rounded-xl transition-all ${selectedContext === ws.id
                  ? 'bg-zinc-100 text-zinc-900 border border-zinc-200'
                  : 'text-zinc-400 hover:text-zinc-700 hover:bg-zinc-50 border border-transparent'
                }`}
              >
                <span className="text-[11px] font-medium truncate block pr-5">
                  {ws.icon ? `${ws.icon} ` : ''}{ws.name}
                </span>
              </button>
            )}

            {(onRenameProject || onDeleteProject) && editingId !== ws.id && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuId(menuId === ws.id ? null : ws.id);
                }}
                className={`absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 rounded flex items-center justify-center transition-opacity ${
                  selectedContext === ws.id
                    ? 'text-zinc-400 hover:text-zinc-600 opacity-100'
                    : 'text-zinc-300 hover:text-zinc-600 opacity-0 group-hover:opacity-100'
                }`}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                  <circle cx="12" cy="6" r="1.5" />
                  <circle cx="12" cy="12" r="1.5" />
                  <circle cx="12" cy="18" r="1.5" />
                </svg>
              </button>
            )}

            {menuId === ws.id && (
              <div
                ref={menuRef}
                className="absolute right-0 top-full mt-1 w-32 bg-white border border-zinc-200 rounded-lg shadow-lg z-50 py-1"
              >
                {onRenameProject && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      startRename(ws);
                    }}
                    className="w-full text-left px-3 py-2 text-xs text-zinc-600 hover:bg-zinc-50 transition-colors"
                  >
                    Rename
                  </button>
                )}
                {onDeleteProject && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setMenuId(null);
                      if (window.confirm(`Delete "${ws.name}"? This cannot be undone.`)) {
                        onDeleteProject(ws.id);
                        if (selectedContext === ws.id) {
                          onSelectContext('global');
                        }
                      }
                    }}
                    className="w-full text-left px-3 py-2 text-xs text-red-600 hover:bg-red-50 transition-colors"
                  >
                    Delete
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </HubSidebar>
  );
}
