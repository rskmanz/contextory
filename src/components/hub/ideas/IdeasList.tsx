'use client';

import React, { useState, useRef, useEffect } from 'react';
import { HubSidebar } from '../HubSidebar';
import { HubSidebarSection } from '../HubSidebarSection';
import { IDEA_STATUS_STYLES, IDEA_STATUS_DEFAULT_STYLE } from '@/lib/ideas-constants';
import type { ObjectItem } from '@/types';

interface IdeasListProps {
  ideas: ObjectItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onRename?: (id: string, name: string) => void;
  onDelete?: (id: string) => void;
  topContent?: React.ReactNode;
}

export function IdeasList({ ideas, selectedId, onSelect, onAdd, onRename, onDelete, topContent }: IdeasListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [menuId, setMenuId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editingId && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingId]);

  useEffect(() => {
    if (!menuId) return;
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [menuId]);

  const startRename = (idea: ObjectItem) => {
    setEditName(idea.name);
    setEditingId(idea.id);
    setMenuId(null);
  };

  const commitRename = () => {
    if (!editingId) return;
    const trimmed = editName.trim();
    if (trimmed && onRename) {
      onRename(editingId, trimmed);
    }
    setEditingId(null);
  };

  return (
    <HubSidebar width="w-56" className="z-20">
      {topContent}
      <div className="py-3 px-3">
        <HubSidebarSection label="Ideas" count={ideas.length} onAdd={onAdd}>
          {ideas.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-[13px] text-zinc-400 mb-2">No ideas yet</p>
              <button
                onClick={onAdd}
                className="text-[11px] font-medium text-[#5E6AD2] hover:underline"
              >
                Create your first idea
              </button>
            </div>
          ) : ideas.map((idea) => (
            <div
              key={idea.id}
              className={`relative group w-full text-left px-4 py-2.5 border-b border-zinc-50 transition-colors cursor-pointer ${
                selectedId === idea.id ? 'bg-zinc-50' : 'hover:bg-zinc-50/50'
              }`}
              onClick={() => { if (editingId !== idea.id) onSelect(idea.id); }}
              onDoubleClick={() => { if (onRename) startRename(idea); }}
            >
              {editingId === idea.id ? (
                <input
                  ref={inputRef}
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  onBlur={commitRename}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitRename();
                    if (e.key === 'Escape') setEditingId(null);
                  }}
                  className="w-full text-[13px] font-medium text-zinc-800 bg-white border border-zinc-200 rounded-md px-2 py-0.5 outline-none focus:border-zinc-400"
                  onClick={(e) => e.stopPropagation()}
                />
              ) : (
                <div className="text-[13px] font-medium text-zinc-800 truncate pr-6">{idea.name}</div>
              )}
              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                <span className="text-[10px] text-zinc-300 tracking-wide uppercase">{String(idea.fieldValues?.type ?? '')}</span>
                <span className="text-[10px] text-zinc-200">&middot;</span>
                <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                  IDEA_STATUS_STYLES[String(idea.fieldValues?.status ?? '')] ?? IDEA_STATUS_DEFAULT_STYLE
                }`}>{String(idea.fieldValues?.status ?? '')}</span>
                {Array.isArray(idea.fieldValues?.tags) && (idea.fieldValues.tags as string[]).slice(0, 2).map((tag: string) => (
                  <span key={tag} className="text-[9px] text-zinc-400 bg-zinc-50 border border-zinc-100 px-1.5 py-0.5 rounded">
                    {tag}
                  </span>
                ))}
              </div>

              {/* 3-dot menu */}
              {(onRename || onDelete) && editingId !== idea.id && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setMenuId(menuId === idea.id ? null : idea.id);
                  }}
                  className={`absolute right-2 top-2.5 w-6 h-6 rounded-md flex items-center justify-center transition-opacity ${
                    selectedId === idea.id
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

              {menuId === idea.id && (
                <div
                  ref={menuRef}
                  className="absolute right-2 top-10 w-32 bg-white border border-zinc-200 rounded-md shadow-lg z-50 py-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  {onRename && (
                    <button
                      onClick={() => startRename(idea)}
                      className="w-full text-left px-3 py-1.5 text-[12px] text-zinc-600 hover:bg-zinc-50 transition-colors"
                    >
                      Rename
                    </button>
                  )}
                  {onDelete && (
                    <button
                      onClick={() => {
                        setMenuId(null);
                        onDelete(idea.id);
                      }}
                      className="w-full text-left px-3 py-1.5 text-[12px] text-red-600 hover:bg-red-50 transition-colors"
                    >
                      Delete
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </HubSidebarSection>
      </div>
    </HubSidebar>
  );
}
