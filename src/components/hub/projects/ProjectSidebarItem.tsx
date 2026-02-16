'use client';

import React, { useState, useRef, useEffect } from 'react';
import type { Workspace } from '@/types';

interface ProjectSidebarItemProps {
  workspace: Workspace;
  isSelected: boolean;
  onSelect: (ws: Workspace) => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
}

export function ProjectSidebarItem({ workspace, isSelected, onSelect, onRename, onDelete }: ProjectSidebarItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(workspace.name);
  const [showMenu, setShowMenu] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    if (showMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showMenu]);

  const handleSaveEdit = () => {
    const trimmed = editName.trim();
    if (trimmed && trimmed !== workspace.name) {
      onRename(workspace.id, trimmed);
    } else {
      setEditName(workspace.name);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSaveEdit();
    } else if (e.key === 'Escape') {
      setEditName(workspace.name);
      setIsEditing(false);
    }
  };

  if (isEditing) {
    return (
      <div className="w-full flex items-center gap-2 py-2.5 px-3 rounded-xl bg-zinc-50 border border-zinc-200">
        {workspace.icon && <span className="text-sm">{workspace.icon}</span>}
        <input
          ref={inputRef}
          value={editName}
          onChange={(e) => setEditName(e.target.value)}
          onBlur={handleSaveEdit}
          onKeyDown={handleKeyDown}
          className="flex-1 text-[11px] font-bold text-zinc-800 bg-transparent outline-none uppercase tracking-[0.2em]"
        />
      </div>
    );
  }

  return (
    <div className="relative group">
      <button
        onClick={() => onSelect(workspace)}
        className={`w-full text-left flex items-center gap-3 py-3.5 px-3 rounded-xl transition-all ${isSelected ? 'bg-slate-900 text-white shadow-lg' : 'hover:bg-zinc-50 text-zinc-400'
          }`}
      >
        {workspace.icon && <span className="text-sm">{workspace.icon}</span>}
        <span className="text-[11px] font-black uppercase tracking-[0.3em] truncate flex-1">{workspace.name}</span>
      </button>

      {/* Hover menu trigger */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          setShowMenu(!showMenu);
        }}
        className={`absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md flex items-center justify-center transition-opacity ${
          isSelected
            ? 'text-white/60 hover:text-white hover:bg-white/10 opacity-100'
            : 'text-zinc-300 hover:text-zinc-600 hover:bg-zinc-100 opacity-0 group-hover:opacity-100'
        }`}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="12" cy="6" r="1.5" />
          <circle cx="12" cy="12" r="1.5" />
          <circle cx="12" cy="18" r="1.5" />
        </svg>
      </button>

      {/* Dropdown menu */}
      {showMenu && (
        <div
          ref={menuRef}
          className="absolute right-0 top-full mt-1 w-32 bg-white border border-zinc-200 rounded-lg shadow-lg z-50 py-1"
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(false);
              setIsEditing(true);
            }}
            className="w-full text-left px-3 py-2 text-xs text-zinc-600 hover:bg-zinc-50 transition-colors"
          >
            Rename
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(false);
              if (window.confirm(`Delete "${workspace.name}"? This cannot be undone.`)) {
                onDelete(workspace.id);
              }
            }}
            className="w-full text-left px-3 py-2 text-xs text-red-600 hover:bg-red-50 transition-colors"
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
