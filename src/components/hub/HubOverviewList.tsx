'use client';

import React from 'react';

export interface HubOverviewColumn<T> {
  key: string;
  label: string;
  width?: string;
  align?: 'left' | 'right';
  render: (item: T) => React.ReactNode;
}

interface HubOverviewListProps<T extends { id: string }> {
  items: T[];
  columns: HubOverviewColumn<T>[];
  onClickItem: (item: T) => void;
  onDeleteItem?: (id: string) => void;
  emptyTitle?: string;
  emptySubtitle?: string;
}

export function HubOverviewList<T extends { id: string }>({
  items,
  columns,
  onClickItem,
  onDeleteItem,
  emptyTitle = 'No items',
  emptySubtitle = 'Create one to get started',
}: HubOverviewListProps<T>) {
  if (items.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <p className="text-[13px] text-zinc-400">{emptyTitle}</p>
          <p className="text-[11px] text-zinc-300 mt-1">{emptySubtitle}</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Column Headers */}
      <div className="h-8 px-5 flex items-center border-b border-zinc-100 bg-zinc-50/30 shrink-0">
        {columns.map(col => (
          <div
            key={col.key}
            className={`text-[10px] font-semibold text-zinc-400 uppercase tracking-wider ${
              col.width || 'flex-1'
            } ${col.align === 'right' ? 'text-right' : ''}`}
          >
            {col.label}
          </div>
        ))}
        {onDeleteItem && <div className="w-8" />}
      </div>

      {/* Rows */}
      <div className="flex-1 overflow-y-auto">
        {items.map(item => (
          <div
            key={item.id}
            role="button"
            tabIndex={0}
            onClick={() => onClickItem(item)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClickItem(item); } }}
            className="w-full h-[36px] px-5 flex items-center border-b border-zinc-50 hover:bg-zinc-50 transition-colors group text-left cursor-pointer"
          >
            {columns.map(col => (
              <div
                key={col.key}
                className={`${col.width || 'flex-1'} min-w-0 ${
                  col.align === 'right' ? 'text-right' : ''
                }`}
              >
                {col.render(item)}
              </div>
            ))}
            {onDeleteItem && (
              <div className="w-8 flex justify-end">
                <button
                  onClick={(e) => { e.stopPropagation(); onDeleteItem(item.id); }}
                  className="text-zinc-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
