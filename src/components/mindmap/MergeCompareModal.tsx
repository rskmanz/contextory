'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ContextNode } from '@/types';
import { useStore } from '@/lib/store';
import { TiptapEditor } from '@/components/editor';

interface MergeCompareModalProps {
  sourceNode: ContextNode;
  targetNode: ContextNode;
  onMerge: (sourceId: string, targetId: string, mergedHtml: string) => void;
  onCancel: () => void;
}

async function fetchMarkdownForNode(node: ContextNode): Promise<string> {
  const sourceItemId = node.metadata?.sourceItemId as string | undefined;
  if (!sourceItemId) return '';
  const item = useStore.getState().items.find((i) => i.id === sourceItemId);
  const markdownId = item?.markdownId || sourceItemId;
  try {
    const res = await fetch(`/api/markdown?id=${markdownId}&type=items`);
    if (!res.ok) return '';
    const data = await res.json();
    return data.data?.content || data.content || '';
  } catch {
    return '';
  }
}

export const MergeCompareModal: React.FC<MergeCompareModalProps> = ({
  sourceNode,
  targetNode,
  onMerge,
  onCancel,
}) => {
  const [sourceHtml, setSourceHtml] = useState('');
  const [targetHtml, setTargetHtml] = useState('');
  const [mergedHtml, setMergedHtml] = useState('');
  const [loading, setLoading] = useState(true);
  const panelRef = useRef<HTMLDivElement>(null);

  // Load both nodes' markdown
  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetchMarkdownForNode(sourceNode),
      fetchMarkdownForNode(targetNode),
    ]).then(([src, tgt]) => {
      setSourceHtml(src);
      setTargetHtml(tgt);
      // Pre-populate merged content: target + hr + source
      const combined = tgt
        ? `${tgt}<hr><p><strong>--- Merged from: ${sourceNode.content} ---</strong></p>${src}`
        : src;
      setMergedHtml(combined);
      setLoading(false);
    });
  }, [sourceNode, targetNode]);

  const handleMerge = useCallback(() => {
    onMerge(sourceNode.id, targetNode.id, mergedHtml);
  }, [sourceNode.id, targetNode.id, mergedHtml, onMerge]);

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onCancel]);

  const handleBackdropClick = useCallback(
    (e: React.MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onCancel();
      }
    },
    [onCancel]
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      onClick={handleBackdropClick}
    >
      <div className="absolute inset-0 bg-black/40" />
      <div
        ref={panelRef}
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[85vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100">
          <h2 className="text-lg font-semibold text-zinc-800">Merge Nodes</h2>
          <button
            onClick={onCancel}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Compare body */}
        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-sm text-zinc-400 animate-pulse">Loading content...</p>
          </div>
        ) : (
          <div className="flex-1 flex overflow-hidden min-h-0">
            {/* Source (read-only) */}
            <div className="flex-1 border-r border-zinc-200 flex flex-col min-w-0">
              <div className="px-4 py-2 bg-zinc-50 border-b border-zinc-100">
                <span className="text-xs font-medium text-zinc-500">Source: </span>
                <span className="text-xs text-zinc-700">{sourceNode.content}</span>
              </div>
              <div className="flex-1 overflow-auto p-4">
                <div
                  className="prose prose-sm max-w-none text-zinc-600"
                  dangerouslySetInnerHTML={{ __html: sourceHtml || '<p class="text-zinc-400 italic">No content</p>' }}
                />
              </div>
            </div>

            {/* Target (editable = merged result) */}
            <div className="flex-1 flex flex-col min-w-0">
              <div className="px-4 py-2 bg-blue-50 border-b border-blue-100">
                <span className="text-xs font-medium text-blue-600">Result: </span>
                <span className="text-xs text-blue-700">{targetNode.content}</span>
              </div>
              <div className="flex-1 overflow-auto">
                <TiptapEditor
                  content={mergedHtml}
                  onChange={setMergedHtml}
                  minimal
                  compact
                  placeholder="Merged content..."
                />
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-zinc-100">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm text-zinc-600 hover:text-zinc-800 hover:bg-zinc-100 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleMerge}
            disabled={loading}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-500 hover:bg-blue-600 rounded-lg transition-colors disabled:opacity-50"
          >
            Merge
          </button>
        </div>
      </div>
    </div>
  );
};
