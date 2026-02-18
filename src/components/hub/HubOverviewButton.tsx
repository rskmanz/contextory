'use client';

import React from 'react';
import { OVERVIEW_ICON } from './hub-constants';

interface HubOverviewButtonProps {
  isActive: boolean;
  onClick: () => void;
}

export function HubOverviewButton({ isActive, onClick }: HubOverviewButtonProps) {
  return (
    <>
      <div className="px-3 pt-3 pb-2">
        <button
          onClick={onClick}
          className={`w-full h-8 px-3 flex items-center gap-2 rounded-md text-left transition-colors ${
            isActive
              ? 'bg-zinc-100 text-zinc-900'
              : 'text-zinc-500 hover:bg-zinc-50 hover:text-zinc-700'
          }`}
        >
          {OVERVIEW_ICON}
          <span className="text-[13px] font-medium">Overview</span>
        </button>
      </div>
      <div className="border-t border-zinc-100 mx-3" />
    </>
  );
}
