'use client';

import React, { useMemo, useState } from 'react';
import { AIChatPanel } from '@/components/AIChatPanel';
import {
  HubLoadingState,
  HubOverviewList,
  HubOverviewButton,
  HubOverviewToolbar,
  HubOverviewGrid,
  HubOverviewBoard,
  VIEW_LIST_GRID_BOARD,
  HubWorkspaceLayout,
  HubSidebar,
  HubSidebarItem,
  HubSidebarSection,
  KnowledgeEditor,
  GitHubSyncPanel,
} from '@/components/hub';
import type { FileNode, HubOverviewColumn } from '@/components/hub';
import { useKnowledgePageState } from '@/lib/use-knowledge-page-state';
import type { ObjectItem } from '@/types';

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

/* ── Column definitions ──────────────────────────────────── */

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

/* ── Page ──────────────────────────────────────────────────── */

export default function KnowledgePage() {
  const state = useKnowledgePageState();
  const [overviewView, setOverviewView] = useState('list');

  const isOverview = !state.selectedFile;

  const handleClickDoc = useMemo(() => (doc: ObjectItem) => {
    const fileNode: FileNode = { id: doc.id, name: doc.name, type: 'file' };
    state.setSelectedFile(fileNode);
  }, [state.setSelectedFile]);

  if (!state.isReady) {
    return <HubLoadingState message="Loading knowledge" />;
  }

  /* ── Sidebar ── */

  const sidebar = (
    <HubSidebar width="w-48">
      <HubOverviewButton isActive={isOverview} onClick={() => state.setSelectedFile(null)} />

      <div className="py-3 px-3 space-y-4">
        <HubSidebarItem
          id="global"
          name="Global"
          isSelected={state.selectedContext === 'global'}
          onSelect={() => state.handleSelectContext('global')}
        />

        <HubSidebarSection
          label="Projects"
          count={state.workspaces.length}
          onAdd={state.handleCreateProject}
        >
          {state.workspaces.map(ws => (
            <HubSidebarItem
              key={ws.id}
              id={ws.id}
              name={ws.icon ? `${ws.icon} ${ws.name}` : ws.name}
              isSelected={state.selectedContext === ws.id}
              onSelect={() => state.handleSelectContext(ws.id)}
              onRename={state.handleRenameProject}
              onDelete={state.handleDeleteProject}
            />
          ))}
        </HubSidebarSection>
      </div>
    </HubSidebar>
  );

  /* ── Content ── */

  const content = isOverview ? (
    <>
      <HubOverviewToolbar
        title="Knowledge"
        count={state.contextDocs.length}
        countLabel="docs"
        viewOptions={VIEW_LIST_GRID_BOARD}
        activeView={overviewView}
        onViewChange={setOverviewView}
      >
        <GitHubSyncPanel workspaceId={state.selectedContext} contextLabel={state.contextLabel} />
        <button
          onClick={state.handleAddDocument}
          className="h-7 px-3 bg-[#5E6AD2] text-white text-[11px] font-medium rounded-md hover:bg-[#4F5BC0] transition-colors flex items-center gap-1.5"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14"/></svg>
          New
        </button>
      </HubOverviewToolbar>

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
        <HubOverviewGrid
          items={state.contextDocs}
          renderCard={(item) => (
            <>
              <div className="mb-3">{DOC_ICON_LG}</div>
              <span className="text-[13px] font-medium text-zinc-700 truncate w-full">{item.name}</span>
              <span className="text-[11px] text-zinc-400 mt-1">
                {(item.fieldValues?.folder as string) || 'Unsorted'}
              </span>
              <div className="flex items-center gap-1.5 mt-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span className="text-[10px] text-zinc-400">Ready</span>
              </div>
            </>
          )}
          onClickItem={handleClickDoc}
          onDeleteItem={state.deleteItem}
          cols="grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
        />
      )}

      {overviewView === 'board' && (
        <HubOverviewBoard
          items={state.contextDocs}
          groupBy={(item) => (item.fieldValues?.folder as string) || 'Unsorted'}
          renderCard={(item) => (
            <>
              <div className="flex items-center gap-2 min-w-0">
                <div className="shrink-0">{DOC_ICON}</div>
                <span className="text-[13px] font-medium text-zinc-700 truncate">{item.name}</span>
              </div>
              <div className="flex items-center gap-1.5 mt-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span className="text-[10px] text-zinc-400">Ready</span>
              </div>
            </>
          )}
          onClickItem={handleClickDoc}
          onDeleteItem={state.deleteItem}
          emptyTitle="No documents"
        />
      )}
    </>
  ) : (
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
    <HubWorkspaceLayout
      sidebar={sidebar}
      content={content}
      chat={<AIChatPanel />}
    />
  );
}
