'use client';

import React, { useState } from 'react';
import { ChatMarkdown } from '@/components/chat/ChatMarkdown';
import type { ObjectItem } from '@/types';
import { useMarkdown } from '@/lib/use-markdown';

interface KnowledgeEditorProps {
  selectedItem: ObjectItem | null;
  contextLabel: string;
  showCommitButton: boolean;
}

export function KnowledgeEditor({ selectedItem, contextLabel }: KnowledgeEditorProps) {
  const { content, setContent, isSaving, isLoading } = useMarkdown(selectedItem?.id ?? null);
  const [mode, setMode] = useState<'preview' | 'edit'>('preview');

  return (
    <div className="h-full flex flex-col bg-white relative min-w-0">
      <div className="h-12 px-8 flex items-center justify-between border-b border-zinc-100 bg-white z-10 shrink-0">
        {selectedItem ? (
          <>
            <div className="flex items-center gap-4">
              <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-[0.15em]">
                {contextLabel}
              </span>
              <span className="text-zinc-200">/</span>
              <span className="text-[11px] text-zinc-700 font-medium truncate max-w-[200px]">
                {selectedItem.name}
              </span>
              {isSaving && (
                <span className="text-[9px] text-zinc-300 font-medium animate-pulse">Saving...</span>
              )}
            </div>
            <div className="flex items-center bg-zinc-100 rounded-lg p-0.5">
              <button
                onClick={() => setMode('preview')}
                className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all ${mode === 'preview' ? 'bg-white text-zinc-800 shadow-sm' : 'text-zinc-400 hover:text-zinc-600'}`}
              >
                Preview
              </button>
              <button
                onClick={() => setMode('edit')}
                className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all ${mode === 'edit' ? 'bg-white text-zinc-800 shadow-sm' : 'text-zinc-400 hover:text-zinc-600'}`}
              >
                Edit
              </button>
            </div>
          </>
        ) : (
          <div />
        )}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto">
        {selectedItem ? (
          <div className="max-w-3xl mx-auto w-full px-10 py-8">
            {isLoading ? (
              <div className="space-y-4 pt-4">
                <div className="h-6 w-1/3 bg-zinc-50 rounded animate-pulse" />
                <div className="h-4 w-3/4 bg-zinc-50 rounded animate-pulse" />
                <div className="h-4 w-1/2 bg-zinc-50 rounded animate-pulse" />
                <div className="h-4 w-2/3 bg-zinc-50 rounded animate-pulse" />
              </div>
            ) : mode === 'preview' ? (
              content ? (
                <div className="prose prose-sm max-w-none prose-headings:text-zinc-900 prose-p:text-zinc-600 prose-li:text-zinc-600 prose-strong:text-zinc-800 prose-code:text-zinc-700 prose-code:bg-zinc-50 prose-pre:bg-zinc-50 prose-pre:border prose-pre:border-zinc-100">
                  <ChatMarkdown content={content} />
                </div>
              ) : (
                <div className="text-[13px] text-zinc-300 italic pt-4">
                  No content yet. Switch to Edit mode to start writing.
                </div>
              )
            ) : (
              <textarea
                key={selectedItem.id + '-content'}
                className="w-full min-h-[calc(100vh-200px)] text-[14px] text-zinc-700 focus:outline-none resize-none bg-transparent font-mono leading-relaxed placeholder-zinc-200"
                placeholder="Start writing markdown..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
            )}
          </div>
        ) : (
          <div className="h-full flex items-center justify-center">
            <div className="text-center space-y-3">
              <div className="w-1.5 h-1.5 rounded-full bg-zinc-200 mx-auto" />
              <p className="text-[11px] text-zinc-300">Select a document to view</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
