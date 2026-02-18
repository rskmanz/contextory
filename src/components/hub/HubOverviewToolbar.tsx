'use client';

import React from 'react';
import type { ViewOption } from './hub-constants';

interface HubOverviewToolbarProps {
  title: string;
  count: number;
  countLabel?: string;
  viewOptions?: ViewOption[];
  activeView?: string;
  onViewChange?: (key: string) => void;
  children?: React.ReactNode;
}

export function HubOverviewToolbar({
  title,
  count,
  countLabel,
  viewOptions,
  activeView,
  onViewChange,
  children,
}: HubOverviewToolbarProps) {
  const label = countLabel || title.toLowerCase();

  return (
    <div className="h-11 px-5 flex items-center justify-between border-b border-zinc-100 bg-white shrink-0">
      <div className="flex items-center gap-3">
        <span className="text-[13px] font-semibold text-zinc-800">{title}</span>
        <span className="text-[11px] text-zinc-400 tabular-nums">
          {count} {label}
        </span>
      </div>
      <div className="flex items-center gap-3">
        {viewOptions && viewOptions.length > 0 && onViewChange && (
          <div className="flex items-center bg-zinc-100 rounded-md p-0.5">
            {viewOptions.map(opt => (
              <button
                key={opt.key}
                onClick={() => onViewChange(opt.key)}
                className={`p-1.5 rounded transition-all ${
                  activeView === opt.key
                    ? 'bg-white text-zinc-800 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-600'
                }`}
                title={opt.label}
              >
                {opt.icon}
              </button>
            ))}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
