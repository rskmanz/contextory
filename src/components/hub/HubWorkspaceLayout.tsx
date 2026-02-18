'use client';

import React from 'react';

interface HubWorkspaceLayoutProps {
  sidebar?: React.ReactNode;
  content: React.ReactNode;
  chat?: React.ReactNode;
  onBack?: () => void;
  backLabel?: string;
}

export function HubWorkspaceLayout({
  sidebar,
  content,
  chat,
  onBack,
  backLabel = 'Back',
}: HubWorkspaceLayoutProps) {
  return (
    <div className="flex h-full overflow-hidden">
      {/* Zone 1: Sidebar */}
      {sidebar && (
        <div className="flex flex-col shrink-0 border-r border-zinc-100">
          {onBack && (
            <button
              onClick={onBack}
              className="h-11 px-4 flex items-center gap-1.5 text-zinc-400 hover:text-zinc-700 transition-colors text-[11px] font-medium border-b border-zinc-100 shrink-0"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
              {backLabel}
            </button>
          )}
          <div className="flex-1 min-h-0 overflow-y-auto">
            {sidebar}
          </div>
        </div>
      )}

      {/* Zone 2: Content */}
      <div className="flex-1 flex flex-col min-w-0 bg-white">
        {content}
      </div>

      {/* Zone 3: Chat */}
      {chat && (
        <div className="shrink-0 border-l border-zinc-100">
          {chat}
        </div>
      )}
    </div>
  );
}
