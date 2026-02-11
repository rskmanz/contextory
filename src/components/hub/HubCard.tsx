'use client';

import React from 'react';

interface HubCardProps {
  title: string;
  subtitle?: string;
  status?: string;
  statusLabel?: string;
  category?: string;
  origin?: string;
  projectName?: string;
  isSelected?: boolean;
  onClick?: () => void;
  height?: string;
}

const STATUS_DOT_CLASSES: Record<string, string> = {
  'done': 'bg-zinc-200',
  'in-progress': 'bg-slate-900 animate-pulse',
  'todo': 'bg-zinc-100',
};

export function HubCard({
  title,
  status,
  statusLabel,
  category,
  origin,
  projectName,
  isSelected = false,
  onClick,
  height = 'h-[180px]',
}: HubCardProps) {
  const isDone = status === 'done';
  const dotClass = STATUS_DOT_CLASSES[status ?? ''] ?? 'bg-zinc-100';

  return (
    <button
      onClick={onClick}
      className={`text-left p-6 rounded-[2rem] border transition-all relative group flex flex-col justify-between ${height} ${
        isSelected
          ? 'bg-white border-slate-900 shadow-xl -translate-y-1'
          : 'bg-white border-zinc-100 hover:border-slate-200 hover:shadow-md'
      }`}
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div
            className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-widest ${
              origin === 'project'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-400'
            }`}
          >
            {origin === 'project' ? projectName : origin}
          </div>
          <div className={`w-2 h-2 rounded-full ${dotClass}`} />
        </div>
        <div
          className={`text-[15px] font-bold leading-tight line-clamp-2 ${
            isDone ? 'text-zinc-300 line-through' : 'text-slate-900'
          }`}
        >
          {title}
        </div>
      </div>

      <div className="mt-auto">
        <div className="border-t border-zinc-50 pt-3 flex items-center justify-between">
          <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-widest truncate max-w-[120px]">
            {category}
          </span>
          <span className="text-[9px] text-zinc-300 font-bold uppercase tracking-widest">
            {statusLabel ?? status}
          </span>
        </div>
      </div>

      {isSelected && (
        <div className="absolute -right-2 -top-2 w-6 h-6 bg-slate-900 text-white rounded-full flex items-center justify-center shadow-lg transform rotate-12">
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
          >
            <path d="M5 13l4 4L19 7" />
          </svg>
        </div>
      )}
    </button>
  );
}
