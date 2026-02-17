'use client';

import React, { useState, useRef, useEffect } from 'react';

interface HubSidebarItemProps {
  id: string;
  name: string;
  icon?: React.ReactNode;
  isSelected: boolean;
  onSelect: () => void;
  onRename?: (id: string, name: string) => void;
  onDelete?: (id: string) => void;
}

export function HubSidebarItem({
  id,
  name,
  icon,
  isSelected,
  onSelect,
  onRename,
  onDelete,
}: HubSidebarItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(name);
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
    if (!showMenu) return;
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [showMenu]);

  const commitRename = () => {
    const trimmed = editName.trim();
    if (trimmed && trimmed !== name && onRename) {
      onRename(id, trimmed);
    }
    setIsEditing(false);
  };

  const startRename = () => {
    setEditName(name);
    setIsEditing(true);
    setShowMenu(false);
  };

  if (isEditing) {
    return (
      <div className="h-8 px-3 flex items-center">
        <input
          ref={inputRef}
          value={editName}
          onChange={(e) => setEditName(e.target.value)}
          onBlur={commitRename}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commitRename();
            if (e.key === 'Escape') setIsEditing(false);
          }}
          className="w-full text-[13px] font-medium text-zinc-800 bg-white border border-zinc-200 rounded-md px-2 py-1 outline-none focus:border-zinc-400"
        />
      </div>
    );
  }

  const hasMenu = onRename || onDelete;

  return (
    <div className="relative group">
      <button
        onClick={onSelect}
        onDoubleClick={() => { if (onRename) startRename(); }}
        className={`w-full h-8 px-3 flex items-center gap-2 rounded-md text-left transition-colors ${
          isSelected
            ? 'bg-zinc-100 text-zinc-900'
            : 'text-zinc-500 hover:bg-zinc-50 hover:text-zinc-700'
        }`}
      >
        {icon && <span className="shrink-0">{icon}</span>}
        <span className="text-[13px] font-medium truncate flex-1 min-w-0">{name}</span>
      </button>

      {hasMenu && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowMenu(!showMenu);
          }}
          className={`absolute right-1 top-1/2 -translate-y-1/2 w-5 h-5 rounded flex items-center justify-center transition-opacity ${
            isSelected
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

      {showMenu && (
        <div
          ref={menuRef}
          className="absolute right-0 top-full mt-1 w-32 bg-white border border-zinc-200 rounded-md shadow-lg z-50 py-1"
        >
          {onRename && (
            <button
              onClick={(e) => { e.stopPropagation(); startRename(); }}
              className="w-full text-left px-3 py-1.5 text-[12px] text-zinc-600 hover:bg-zinc-50 transition-colors"
            >
              Rename
            </button>
          )}
          {onDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(false);
                if (window.confirm(`Delete "${name}"? This cannot be undone.`)) {
                  onDelete(id);
                }
              }}
              className="w-full text-left px-3 py-1.5 text-[12px] text-red-600 hover:bg-red-50 transition-colors"
            >
              Delete
            </button>
          )}
        </div>
      )}
    </div>
  );
}
