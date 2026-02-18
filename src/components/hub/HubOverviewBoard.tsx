'use client';

import React, { useMemo } from 'react';

interface HubOverviewBoardProps<T extends { id: string }> {
  items: T[];
  groupBy: (item: T) => string;
  groupLabel?: (group: string) => React.ReactNode;
  renderCard: (item: T) => React.ReactNode;
  onClickItem: (item: T) => void;
  onDeleteItem?: (id: string) => void;
  emptyTitle?: string;
}

export function HubOverviewBoard<T extends { id: string }>({
  items,
  groupBy,
  groupLabel,
  renderCard,
  onClickItem,
  onDeleteItem,
  emptyTitle = 'No items',
}: HubOverviewBoardProps<T>) {
  const groups = useMemo(() => {
    const map: Record<string, T[]> = {};
    for (const item of items) {
      const key = groupBy(item);
      if (!map[key]) map[key] = [];
      map[key].push(item);
    }
    return Object.entries(map);
  }, [items, groupBy]);

  if (items.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <p className="text-[13px] text-zinc-400">{emptyTitle}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-x-auto overflow-y-hidden">
      <div className="flex gap-4 h-full min-w-min">
        {groups.map(([group, groupItems]) => (
          <div key={group} className="w-64 shrink-0 flex flex-col bg-zinc-50/50 rounded-lg border border-zinc-100">
            <div className="h-10 px-3 flex items-center justify-between border-b border-zinc-100 shrink-0">
              <div className="flex items-center gap-2">
                {groupLabel ? groupLabel(group) : (
                  <span className="text-[12px] font-semibold text-zinc-700">{group}</span>
                )}
                <span className="text-[10px] text-zinc-400 tabular-nums">{groupItems.length}</span>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
              {groupItems.map(item => (
                <button
                  key={item.id}
                  onClick={() => onClickItem(item)}
                  className="group relative w-full p-3 rounded-md bg-white border border-zinc-100 hover:border-zinc-200 hover:shadow-sm transition-all text-left"
                >
                  {renderCard(item)}
                  {onDeleteItem && (
                    <button
                      onClick={(e) => { e.stopPropagation(); onDeleteItem(item.id); }}
                      className="absolute top-2 right-2 w-5 h-5 rounded flex items-center justify-center text-zinc-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M18 6L6 18M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
