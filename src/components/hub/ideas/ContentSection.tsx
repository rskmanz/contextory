'use client';

import React from 'react';
import { ChatMarkdown } from '@/components/chat/ChatMarkdown';
import { PhaseHeader } from '../PhaseHeader';
import { useMarkdown } from '@/lib/use-markdown';
import type { ObjectItem } from '@/types';
import type { Tab } from '../HubTabBar';

interface ContentSectionProps {
  item: ObjectItem;
  onOpenTab: (tab: Tab) => void;
}

export function ContentSection({ item, onOpenTab }: ContentSectionProps) {
  const { content, isLoading } = useMarkdown(item.id);

  return (
    <div id="content" className="relative group/section bg-white px-6 py-8">
      <PhaseHeader step="01" title="Original Content" subtitle="Source Information" />

      {/* Rounded Module Card */}
      <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6 group/card hover:border-zinc-200 hover:shadow-md transition-all">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="text-[10px] font-semibold text-zinc-300 uppercase tracking-[0.1em]">Original Input</div>
            {item.fieldValues?.type && (
              <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-zinc-50 border border-zinc-100/50 text-zinc-400">
                {String(item.fieldValues.type)}
              </span>
            )}
          </div>
          <button
            onClick={() => onOpenTab({
              id: `edit-${item.id}`,
              label: `Edit: ${item.name}`,
              type: 'editor',
              content: content || item.name,
            })}
            className="text-[10px] text-zinc-400 hover:text-zinc-900 font-medium px-2 py-1 rounded bg-zinc-50 border border-zinc-100/50 hover:bg-zinc-100 transition-all opacity-0 group-hover/card:opacity-100"
          >
            Modify
          </button>
        </div>

        {isLoading ? (
          <div className="space-y-3 animate-pulse">
            <div className="h-4 w-3/4 bg-zinc-50 rounded" />
            <div className="h-4 w-1/2 bg-zinc-50 rounded" />
            <div className="h-4 w-2/3 bg-zinc-50 rounded" />
          </div>
        ) : content ? (
          <div className="text-zinc-800 prose prose-sm max-w-none prose-headings:text-zinc-900 prose-p:text-zinc-600 prose-li:text-zinc-600 prose-strong:text-zinc-800">
            <ChatMarkdown content={content} />
          </div>
        ) : (
          <div className="text-[13px] text-zinc-400 italic">No content yet. Click Modify to add content.</div>
        )}

        {/* Tags */}
        {Array.isArray(item.fieldValues?.tags) && (item.fieldValues.tags as string[]).length > 0 && (
          <div className="flex items-center gap-2 mt-4 pt-4 border-t border-zinc-50">
            {(item.fieldValues.tags as string[]).map((tag: string) => (
              <span key={tag} className="text-[10px] text-zinc-500 bg-zinc-50 border border-zinc-100 px-2 py-1 rounded-lg">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Vertical Pipeline Connector */}
      <div className="absolute bottom-0 left-[34px] w-[2px] h-8 bg-gradient-to-b from-zinc-200 to-transparent translate-y-full z-10" />
    </div>
  );
}
