'use client';

import React from 'react';

interface HubSidebarProps {
  width?: string;
  header?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function HubSidebar({
  width = 'w-80',
  header,
  children,
  className = '',
}: HubSidebarProps) {
  return (
    <div className={`${width} border-r border-zinc-100 flex flex-col bg-white ${className}`}>
      {header && (
        <div className="h-16 px-8 flex items-center border-b border-zinc-50 shrink-0">
          {header}
        </div>
      )}
      <div className="flex-1 overflow-y-auto no-scrollbar">
        {children}
      </div>
    </div>
  );
}
