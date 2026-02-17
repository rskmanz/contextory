'use client';

import React, { useMemo, useState } from 'react';
import { AIChatPanel } from '@/components/AIChatPanel';
import {
  HubLoadingState,
  HubContextBar,
  HubOverviewList,
  HubWorkspaceLayout,
  KnowledgeContextSidebar,
  KnowledgeTreeSidebar,
  KnowledgeEditor,
  GitHubSyncPanel,
} from '@/components/hub';
import type { FileNode, HubOverviewColumn } from '@/components/hub';
import { KnowledgeOptionLayout } from '@/components/hub/knowledge/KnowledgeOptionLayout';
import { useKnowledgePageState } from '@/lib/use-knowledge-page-state';
import type { ObjectItem } from '@/types';

/* ── View modes ──────────────────────────────────────────── */

type OverviewView = 'list' | 'grid' | 'board';

const VIEW_OPTIONS: { key: OverviewView; label: string; icon: React.ReactNode }[] = [
  {
    key: 'list',
    label: 'List',
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
      </svg>
    ),
  },
  {
    key: 'grid',
    label: 'Grid',
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
  },
  {
    key: 'board',
    label: 'Board',
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="5" height="18" rx="1" /><rect x="10" y="3" width="5" height="12" rx="1" /><rect x="17" y="3" width="5" height="15" rx="1" />
      </svg>
    ),
  },
];

/* ── Icons ───────────────────────────────────────────────── */

const DOC_ICON = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-zinc-400">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
  </svg>
);

const DOC_ICON_LG = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-zinc-300">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="8" y1="13" x2="16" y2="13" /><line x1="8" y1="17" x2="13" y2="17" />
  </svg>
);

/* ── Column definitions for the list view ────────────────── */

const columns: HubOverviewColumn<ObjectItem>[] = [
  {
    key: 'name',
    label: 'Name',
    render: (item) => (
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="shrink-0">{DOC_ICON}</div>
        <span className="text-[13px] text-zinc-700 font-medium truncate">{item.name}</span>
      </div>
    ),
  },
  {
    key: 'folder',
    label: 'Folder',
    width: 'w-32',
    render: (item) => (
      <span className="text-[12px] text-zinc-400 truncate">
        {(item.fieldValues?.folder as string) || 'Unsorted'}
      </span>
    ),
  },
  {
    key: 'status',
    label: 'Status',
    width: 'w-20',
    align: 'right',
    render: () => (
      <span className="flex items-center justify-end gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
        <span className="text-[11px] text-zinc-400">Ready</span>
      </span>
    ),
  },
];

/* ── Grid View ───────────────────────────────────────────── */

function OverviewGrid({ items, onClickItem, onDeleteItem }: {
  items: ObjectItem[];
  onClickItem: (item: ObjectItem) => void;
  onDeleteItem?: (id: string) => void;
}) {
  if (items.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <p className="text-[13px] text-zinc-400">No documents</p>
          <p className="text-[11px] text-zinc-300 mt-1">Create a document to get started</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-5">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
        {items.map(item => (
          <button
            key={item.id}
            onClick={() => onClickItem(item)}
            className="group relative flex flex-col items-start p-4 rounded-lg border border-zinc-100 hover:border-zinc-200 hover:shadow-sm bg-white transition-all text-left"
          >
            <div className="mb-3">{DOC_ICON_LG}</div>
            <span className="text-[13px] font-medium text-zinc-700 truncate w-full">{item.name}</span>
            <span className="text-[11px] text-zinc-400 mt-1">
              {(item.fieldValues?.folder as string) || 'Unsorted'}
            </span>
            <div className="flex items-center gap-1.5 mt-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span className="text-[10px] text-zinc-400">Ready</span>
            </div>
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
    </div>
  );
}

/* ── Board View ──────────────────────────────────────────── */

function OverviewBoard({ items, onClickItem, onDeleteItem }: {
  items: ObjectItem[];
  onClickItem: (item: ObjectItem) => void;
  onDeleteItem?: (id: string) => void;
}) {
  const groups = useMemo(() => {
    const map: Record<string, ObjectItem[]> = {};
    for (const item of items) {
      const folder = (item.fieldValues?.folder as string) || 'Unsorted';
      if (!map[folder]) map[folder] = [];
      map[folder].push(item);
    }
    return Object.entries(map);
  }, [items]);

  if (items.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <p className="text-[13px] text-zinc-400">No documents</p>
          <p className="text-[11px] text-zinc-300 mt-1">Create a document to get started</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-x-auto overflow-y-hidden p-5">
      <div className="flex gap-4 h-full min-w-min">
        {groups.map(([folder, folderItems]) => (
          <div key={folder} className="w-64 shrink-0 flex flex-col bg-zinc-50/50 rounded-lg border border-zinc-100">
            <div className="h-10 px-3 flex items-center justify-between border-b border-zinc-100 shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-[12px] font-semibold text-zinc-700">{folder}</span>
                <span className="text-[10px] text-zinc-400 tabular-nums">{folderItems.length}</span>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
              {folderItems.map(item => (
                <button
                  key={item.id}
                  onClick={() => onClickItem(item)}
                  className="group relative w-full p-3 rounded-md bg-white border border-zinc-100 hover:border-zinc-200 hover:shadow-sm transition-all text-left"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="shrink-0">{DOC_ICON}</div>
                    <span className="text-[13px] font-medium text-zinc-700 truncate">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span className="text-[10px] text-zinc-400">Ready</span>
                  </div>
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

/* ── Page ──────────────────────────────────────────────────── */

export default function KnowledgeOpt5Page() {
  const state = useKnowledgePageState();
  const [overviewView, setOverviewView] = useState<OverviewView>('list');

  const handleClickDoc = useMemo(() => (doc: ObjectItem) => {
    const fileNode: FileNode = { id: doc.id, name: doc.name, type: 'file' };
    state.enterWorkspace(fileNode);
  }, [state.enterWorkspace]);

  if (!state.isReady) {
    return <HubLoadingState message="Loading knowledge" />;
  }

  /* ── Overview ── */
  if (state.viewMode === 'overview') {
    return (
      <KnowledgeOptionLayout title="Knowledge" subtitle="Two-View">
        <div className="flex flex-col h-full bg-white selection:bg-[#5E6AD2]/20">
          <HubContextBar
            workspaces={state.workspaces}
            selectedContext={state.selectedContext}
            onSelect={state.handleSelectContext}
          />

          {/* Header */}
          <div className="h-12 px-5 flex items-center justify-between border-b border-zinc-100 bg-white shrink-0">
            <div className="flex items-center gap-3">
              <span className="text-[13px] font-semibold text-zinc-800">Knowledge</span>
              <span className="text-[11px] text-zinc-400 tabular-nums">{state.contextDocs.length} docs</span>
            </div>
            <div className="flex items-center gap-3">
              {/* View Toggle */}
              <div className="flex items-center bg-zinc-100 rounded-md p-0.5">
                {VIEW_OPTIONS.map(opt => (
                  <button
                    key={opt.key}
                    onClick={() => setOverviewView(opt.key)}
                    className={`p-1.5 rounded transition-all ${
                      overviewView === opt.key
                        ? 'bg-white text-zinc-800 shadow-sm'
                        : 'text-zinc-400 hover:text-zinc-600'
                    }`}
                    title={opt.label}
                  >
                    {opt.icon}
                  </button>
                ))}
              </div>

              <GitHubSyncPanel workspaceId={state.selectedContext} contextLabel={state.contextLabel} />
              <button
                onClick={state.handleAddDocument}
                className="h-7 px-3 bg-[#5E6AD2] text-white text-[11px] font-medium rounded-md hover:bg-[#4F5BC0] transition-colors flex items-center gap-1.5"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14"/></svg>
                New
              </button>
            </div>
          </div>

          {/* View content */}
          {overviewView === 'list' && (
            <>
              <div className="h-1 shrink-0" />
              <HubOverviewList
                items={state.contextDocs}
                columns={columns}
                onClickItem={handleClickDoc}
                onDeleteItem={state.deleteItem}
                emptyTitle="No documents"
                emptySubtitle="Create a document to get started"
              />
            </>
          )}

          {overviewView === 'grid' && (
            <OverviewGrid
              items={state.contextDocs}
              onClickItem={handleClickDoc}
              onDeleteItem={state.deleteItem}
            />
          )}

          {overviewView === 'board' && (
            <OverviewBoard
              items={state.contextDocs}
              onClickItem={handleClickDoc}
              onDeleteItem={state.deleteItem}
            />
          )}
        </div>
      </KnowledgeOptionLayout>
    );
  }

  /* ── Workspace (three zones) ── */
  const sidebar = (
    <div className="flex h-full">
      <KnowledgeContextSidebar
        workspaces={state.workspaces}
        selectedContext={state.selectedContext}
        onSelectContext={state.handleSelectContext}
        onCreateProject={state.handleCreateProject}
        onRenameProject={state.handleRenameProject}
        onDeleteProject={state.handleDeleteProject}
      />
      <KnowledgeTreeSidebar
        tree={state.activeTree}
        selectedFileId={state.selectedFile?.id ?? null}
        onSelectFile={state.setSelectedFile}
        onAddDocument={state.handleAddDocument}
      />
    </div>
  );

  const content = (
    <>
      <div className="h-11 px-5 flex items-center justify-between border-b border-zinc-100 bg-white shrink-0">
        <div className="flex items-center gap-2 text-[13px] min-w-0">
          <span className="text-zinc-400">{state.contextLabel}</span>
          {state.selectedItem && (
            <>
              <span className="text-zinc-300">/</span>
              <span className="text-zinc-700 font-medium truncate">{state.selectedItem.name}</span>
            </>
          )}
        </div>
        <GitHubSyncPanel workspaceId={state.selectedContext} contextLabel={state.contextLabel} />
      </div>
      <div className="flex-1 min-h-0">
        <KnowledgeEditor
          selectedItem={state.selectedItem}
          contextLabel={state.contextLabel}
          showCommitButton={true}
        />
      </div>
    </>
  );

  return (
    <KnowledgeOptionLayout title="Knowledge" subtitle="Two-View">
      <HubWorkspaceLayout
        sidebar={sidebar}
        content={content}
        chat={<AIChatPanel />}
        onBack={state.exitWorkspace}
        backLabel="Overview"
      />
    </KnowledgeOptionLayout>
  );
}
