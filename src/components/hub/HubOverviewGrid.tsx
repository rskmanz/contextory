'use client';

import React from 'react';

interface HubOverviewGridProps<T extends { id: string }> {
  items: T[];
  renderCard: (item: T) => React.ReactNode;
  onClickItem: (item: T) => void;
  onDeleteItem?: (id: string) => void;
  emptyTitle?: string;
  emptyAction?: { label: string; onClick: () => void };
  cols?: string;
}

export function HubOverviewGrid<T extends { id: string }>({
  items,
  renderCard,
  onClickItem,
  onDeleteItem,
  emptyTitle = 'No items',
  emptyAction,
  cols = 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3',
}: HubOverviewGridProps<T>) {
  if (items.length === 0) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center space-y-2">
          <p className="text-[13px] text-zinc-400">{emptyTitle}</p>
          {emptyAction && (
            <button
              onClick={emptyAction.onClick}
              className="text-[11px] font-medium text-[#5E6AD2] hover:underline"
            >
              {emptyAction.label}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`grid ${cols} gap-3`}>
      {items.map(item => (
        <button
          key={item.id}
          onClick={() => onClickItem(item)}
          className="group relative text-left p-4 rounded-md border border-zinc-100 hover:border-zinc-200 hover:bg-zinc-50/50 transition-all"
        >
          {renderCard(item)}
          {onDeleteItem && (
            <button
              onClick={(e) => { e.stopPropagation(); onDeleteItem(item.id); }}
              className="absolute top-2 right-2 w-6 h-6 rounded-md flex items-center justify-center text-zinc-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          )}
        </button>
      ))}
    </div>
  );
}
