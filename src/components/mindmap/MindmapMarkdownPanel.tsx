'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { ContextNode } from '@/types';
import { useStore } from '@/lib/store';
import { SmartEditor } from '@/components/editor';

interface MindmapMarkdownPanelProps {
  contextNode: ContextNode;
  contextId: string;
  workspaceId: string;
  projectId?: string;
  allNodes: ContextNode[];
  onClose: () => void;
  onEnsureItem: (nodeId: string) => Promise<string | undefined>;
  onEditContent: (nodeId: string, content: string) => void;
}

export const MindmapMarkdownPanel: React.FC<MindmapMarkdownPanelProps> = ({
  contextNode,
  contextId,
  workspaceId,
  projectId,
  allNodes,
  onClose,
  onEnsureItem,
  onEditContent,
}) => {
  // Bookmark detection: if this node is a bookmark, show parent's editor instead
  const bookmarkOf = contextNode.metadata?.bookmarkOf as string | undefined;
  const sectionHeading = contextNode.metadata?.sectionHeading as string | undefined;
  const effectiveNode = bookmarkOf
    ? allNodes.find((n) => n.id === bookmarkOf) || contextNode
    : contextNode;

  const sourceItemId = effectiveNode.metadata?.sourceItemId as string | undefined;
  const [creatingItem, setCreatingItem] = useState(false);
  const [itemId, setItemId] = useState<string | undefined>(sourceItemId);
  const ensuredRef = useRef<string | null>(null);

  const updateItem = useStore((state) => state.updateItem);
  const liveItem = useStore((state) =>
    itemId ? state.items.find((i) => i.id === itemId) : null
  );

  const [name, setName] = useState(contextNode.content);
  const nameInputRef = useRef<HTMLInputElement>(null);

  // Sync when node changes
  useEffect(() => {
    setName(contextNode.content);
    const sid = effectiveNode.metadata?.sourceItemId as string | undefined;
    setItemId(sid);
    ensuredRef.current = null;
  }, [contextNode.id, contextNode.content, effectiveNode.metadata?.sourceItemId]);

  // Auto-create item if node doesn't have one (for actual nodes, not bookmarks)
  useEffect(() => {
    if (itemId || creatingItem || ensuredRef.current === effectiveNode.id) return;
    ensuredRef.current = effectiveNode.id;
    setCreatingItem(true);
    onEnsureItem(effectiveNode.id).then((newId) => {
      if (newId) setItemId(newId);
      setCreatingItem(false);
    });
  }, [effectiveNode.id, itemId, creatingItem, onEnsureItem]);

  // Save name on blur (syncs to both node content and item name)
  const handleNameBlur = useCallback(() => {
    const trimmed = name.trim();
    if (!trimmed || trimmed === contextNode.content) return;
    onEditContent(contextNode.id, trimmed);
    if (itemId) {
      updateItem(itemId, { name: trimmed });
    }
  }, [name, contextNode.id, contextNode.content, itemId, onEditContent, updateItem]);

  const handleNameKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        nameInputRef.current?.blur();
      }
      if (e.key === 'Escape') {
        setName(contextNode.content);
        nameInputRef.current?.blur();
      }
    },
    [contextNode.content]
  );

  const handleMarkdownIdCreated = useCallback(
    (markdownId: string) => {
      if (itemId && liveItem && !liveItem.markdownId) {
        updateItem(itemId, { markdownId });
      }
    },
    [itemId, liveItem, updateItem]
  );

  // Ensure item has markdownId persisted (fallback: use itemId as markdownId)
  useEffect(() => {
    if (itemId && liveItem && !liveItem.markdownId) {
      updateItem(itemId, { markdownId: itemId });
    }
  }, [itemId, liveItem, updateItem]);

  return (
    <div className="w-96 border-l border-zinc-200 bg-white flex flex-col h-full shrink-0">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-zinc-100">
        {bookmarkOf && (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="flex-shrink-0 text-amber-500">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
          </svg>
        )}
        <input
          ref={nameInputRef}
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={handleNameBlur}
          onKeyDown={handleNameKeyDown}
          className="flex-1 text-sm font-semibold text-zinc-800 outline-none bg-transparent hover:bg-zinc-50 focus:bg-zinc-50 rounded px-1.5 py-1 -mx-1 transition-colors"
          placeholder="Untitled"
        />
        <button
          onClick={onClose}
          className="shrink-0 w-7 h-7 flex items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 transition-colors"
          title="Close panel"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* Editor body */}
      <div className="flex-1 overflow-auto min-h-0">
        {creatingItem ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-xs text-zinc-400 animate-pulse">Preparing editor...</p>
          </div>
        ) : itemId ? (
          <SmartEditor
            key={`${itemId}-${sectionHeading || ''}`}
            markdownId={liveItem?.markdownId || itemId}
            entityId={itemId}
            markdownType="items"
            onMarkdownIdCreated={handleMarkdownIdCreated}
            workspaceId={workspaceId}
            projectId={projectId}
            minimal
            compact
            placeholder="Write your notes..."
            highlightHeading={bookmarkOf ? sectionHeading : undefined}
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-xs text-zinc-400">No content available</p>
          </div>
        )}
      </div>
    </div>
  );
};
