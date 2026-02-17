'use client';

import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useStore } from '@/lib/store';
import { useHubObjects } from '@/lib/use-hub-objects';
import { useMarkdown } from '@/lib/use-markdown';
import { useIdeasChat } from '@/lib/use-ideas-chat';
import { fetchRoutingRules } from '@/lib/hub-api';
import { IDEAS_DEFAULTS, TASK_DEFAULTS, KNOWLEDGE_DEFAULTS, IDEA_STATUS_STYLES, IDEA_STATUS_DEFAULT_STYLE } from '@/lib/ideas-constants';
import type { ObjectItem, RoutingRule } from '@/types';
import type { StepType, StepResult, KnowledgeDoc, SuggestedTask } from '@/lib/use-ideas-chat';
import {
  HubLoadingState,
  HubTabBar,
  HubEditorView,
  HubChatPanel,
  HubOverviewList,
  HubWorkspaceLayout,
  IdeasList,
  ContentSection,
  ResearchSection,
  ActionsSection,
} from '@/components/hub';
import type { Tab, HubOverviewColumn } from '@/components/hub';

/* ── View modes ────────────────────────────────────── */

type OverviewView = 'list' | 'grid' | 'board';
type ViewMode = 'overview' | 'workspace';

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

/* ── List columns ──────────────────────────────────── */

const columns: HubOverviewColumn<ObjectItem>[] = [
  {
    key: 'name',
    label: 'Name',
    render: (item) => (
      <span className="text-[13px] text-zinc-700 font-medium truncate">{item.name}</span>
    ),
  },
  {
    key: 'type',
    label: 'Type',
    width: 'w-24',
    render: (item) => (
      <span className="text-[10px] text-zinc-400 uppercase tracking-wide">
        {String(item.fieldValues?.type ?? '')}
      </span>
    ),
  },
  {
    key: 'status',
    label: 'Status',
    width: 'w-24',
    align: 'right',
    render: (item) => {
      const status = String(item.fieldValues?.status ?? '');
      return (
        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
          IDEA_STATUS_STYLES[status] ?? IDEA_STATUS_DEFAULT_STYLE
        }`}>
          {status}
        </span>
      );
    },
  },
];

/* ── Grid View ─────────────────────────────────────── */

function OverviewGrid({ items, onClickItem, onDeleteItem }: {
  items: ObjectItem[];
  onClickItem: (item: ObjectItem) => void;
  onDeleteItem?: (id: string) => void;
}) {
  if (items.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <p className="text-[13px] text-zinc-400">No ideas</p>
          <p className="text-[11px] text-zinc-300 mt-1">Create an idea to get started</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-5">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
        {items.map(item => {
          const status = String(item.fieldValues?.status ?? '');
          return (
            <button
              key={item.id}
              onClick={() => onClickItem(item)}
              className="group relative flex flex-col items-start p-4 rounded-lg border border-zinc-100 hover:border-zinc-200 hover:shadow-sm bg-white transition-all text-left"
            >
              <span className="text-[13px] font-medium text-zinc-700 truncate w-full">{item.name}</span>
              <span className="text-[10px] text-zinc-400 uppercase tracking-wide mt-1">
                {String(item.fieldValues?.type ?? '')}
              </span>
              <div className="mt-2">
                <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                  IDEA_STATUS_STYLES[status] ?? IDEA_STATUS_DEFAULT_STYLE
                }`}>
                  {status}
                </span>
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
          );
        })}
      </div>
    </div>
  );
}

/* ── Board View ────────────────────────────────────── */

function OverviewBoard({ items, onClickItem, onDeleteItem }: {
  items: ObjectItem[];
  onClickItem: (item: ObjectItem) => void;
  onDeleteItem?: (id: string) => void;
}) {
  const groups = useMemo(() => {
    const map: Record<string, ObjectItem[]> = {};
    for (const item of items) {
      const status = String(item.fieldValues?.status ?? 'new');
      if (!map[status]) map[status] = [];
      map[status].push(item);
    }
    return Object.entries(map);
  }, [items]);

  if (items.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <p className="text-[13px] text-zinc-400">No ideas</p>
          <p className="text-[11px] text-zinc-300 mt-1">Create an idea to get started</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-x-auto overflow-y-hidden p-5">
      <div className="flex gap-4 h-full min-w-min">
        {groups.map(([status, statusItems]) => (
          <div key={status} className="w-64 shrink-0 flex flex-col bg-zinc-50/50 rounded-lg border border-zinc-100">
            <div className="h-10 px-3 flex items-center justify-between border-b border-zinc-100 shrink-0">
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                  IDEA_STATUS_STYLES[status] ?? IDEA_STATUS_DEFAULT_STYLE
                }`}>
                  {status}
                </span>
                <span className="text-[10px] text-zinc-400 tabular-nums">{statusItems.length}</span>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
              {statusItems.map(item => (
                <button
                  key={item.id}
                  onClick={() => onClickItem(item)}
                  className="group relative w-full p-3 rounded-md bg-white border border-zinc-100 hover:border-zinc-200 hover:shadow-sm transition-all text-left"
                >
                  <span className="text-[13px] font-medium text-zinc-700 truncate block">{item.name}</span>
                  <span className="text-[10px] text-zinc-400 uppercase tracking-wide mt-1 block">
                    {String(item.fieldValues?.type ?? '')}
                  </span>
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

/* ── Page ──────────────────────────────────────────── */

export default function IdeasPage() {
  const { ideasObjectId, tasksObjectId, knowledgeObjectId, isReady } = useHubObjects();
  const items = useStore((s) => s.items);
  const addItem = useStore((s) => s.addItem);
  const updateItem = useStore((s) => s.updateItem);
  const deleteItem = useStore((s) => s.deleteItem);

  const ideas = useMemo(
    () => items.filter((i: ObjectItem) => i.objectId === ideasObjectId),
    [items, ideasObjectId]
  );

  const [viewMode, setViewMode] = useState<ViewMode>('overview');
  const [overviewView, setOverviewView] = useState<OverviewView>('list');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [routingRules, setRoutingRules] = useState<RoutingRule[]>([]);

  const [tabs, setTabs] = useState<Tab[]>([
    { id: 'dashboard', label: 'Intelligence', type: 'dashboard' }
  ]);
  const [activeTabId, setActiveTabId] = useState('dashboard');

  const selected = ideas.find((i) => i.id === selectedId);

  useEffect(() => {
    fetchRoutingRules()
      .then(rules => setRoutingRules(rules))
      .catch(() => setRoutingRules([]));
  }, []);

  const { content: markdownContent } = useMarkdown(selected?.id ?? null);
  const chat = useIdeasChat(selected ?? null, markdownContent, routingRules);

  const handleAddIdea = async () => {
    if (!ideasObjectId) return;
    const newId = await addItem({
      objectId: ideasObjectId,
      name: IDEAS_DEFAULTS.name,
      projectId: null,
      fieldValues: { type: IDEAS_DEFAULTS.type, status: IDEAS_DEFAULTS.status },
    });
    setSelectedId(newId);
    setTabs([{ id: 'dashboard', label: 'Intelligence', type: 'dashboard' }]);
    setActiveTabId('dashboard');
    setViewMode('workspace');
  };

  const enterWorkspace = useCallback((item: ObjectItem) => {
    setSelectedId(item.id);
    setTabs([{ id: 'dashboard', label: 'Intelligence', type: 'dashboard' }]);
    setActiveTabId('dashboard');
    setIsEditingName(false);
    setViewMode('workspace');
  }, []);

  const exitWorkspace = useCallback(() => {
    setSelectedId(null);
    setViewMode('overview');
  }, []);

  const handleSelectIdea = (id: string) => {
    setSelectedId(id);
    setTabs([{ id: 'dashboard', label: 'Intelligence', type: 'dashboard' }]);
    setActiveTabId('dashboard');
    setIsEditingName(false);
  };

  const handleRenameIdea = useCallback(async (id: string, name: string) => {
    await updateItem(id, { name });
  }, [updateItem]);

  const handleDeleteIdea = useCallback(async (id: string) => {
    await deleteItem(id);
    if (selectedId === id) {
      setSelectedId(null);
    }
  }, [deleteItem, selectedId]);

  // Editable header state
  const [isEditingName, setIsEditingName] = useState(false);
  const [editName, setEditName] = useState('');
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditingName && nameInputRef.current) {
      nameInputRef.current.focus();
      nameInputRef.current.select();
    }
  }, [isEditingName]);

  const commitNameEdit = () => {
    const trimmed = editName.trim();
    if (trimmed && selected && trimmed !== selected.name) {
      handleRenameIdea(selected.id, trimmed);
    }
    setIsEditingName(false);
  };

  const handleRunStep = useCallback(async (stepType: StepType, content: string): Promise<StepResult> => {
    return chat.runStep(stepType, content);
  }, [chat]);

  const handleSaveKnowledge = useCallback(async (docs: KnowledgeDoc[]) => {
    if (!knowledgeObjectId) return;
    for (const doc of docs) {
      await addItem({
        objectId: knowledgeObjectId,
        name: doc.name,
        projectId: null,
        fieldValues: {
          folder: KNOWLEDGE_DEFAULTS.folder,
          origin: KNOWLEDGE_DEFAULTS.origin,
        },
      });
    }
  }, [knowledgeObjectId, addItem]);

  const handleCreateTasks = useCallback(async (tasks: SuggestedTask[]) => {
    if (!tasksObjectId) return;
    for (const task of tasks) {
      await addItem({
        objectId: tasksObjectId,
        name: task.title,
        projectId: null,
        fieldValues: {
          status: TASK_DEFAULTS.status,
          priority: task.priority || TASK_DEFAULTS.priority,
          origin: TASK_DEFAULTS.origin,
        },
      });
    }
  }, [tasksObjectId, addItem]);

  const openTab = (tab: Tab) => {
    if (!tabs.find(t => t.id === tab.id)) {
      setTabs([...tabs, tab]);
    }
    setActiveTabId(tab.id);
  };

  const closeTab = (id: string) => {
    if (id === 'dashboard') return;
    const newTabs = tabs.filter(t => t.id !== id);
    setTabs(newTabs);
    if (activeTabId === id) {
      setActiveTabId(newTabs[newTabs.length - 1].id);
    }
  };

  if (!isReady) {
    return <HubLoadingState message="Loading ideas" />;
  }

  const activeTab = tabs.find(t => t.id === activeTabId);

  /* ── Overview ── */
  if (viewMode === 'overview') {
    return (
      <div className="flex flex-col h-full bg-white selection:bg-[#5E6AD2]/20">
        <div className="h-12 px-5 flex items-center justify-between border-b border-zinc-100 bg-white shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-[13px] font-semibold text-zinc-800">Ideas</span>
            <span className="text-[11px] text-zinc-400 tabular-nums">{ideas.length} ideas</span>
          </div>
          <div className="flex items-center gap-3">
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
            <button
              onClick={handleAddIdea}
              className="h-7 px-3 bg-[#5E6AD2] text-white text-[11px] font-medium rounded-md hover:bg-[#4F5BC0] transition-colors flex items-center gap-1.5"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14"/></svg>
              New
            </button>
          </div>
        </div>

        {overviewView === 'list' && (
          <>
            <div className="h-1 shrink-0" />
            <HubOverviewList
              items={ideas}
              columns={columns}
              onClickItem={enterWorkspace}
              onDeleteItem={handleDeleteIdea}
              emptyTitle="No ideas"
              emptySubtitle="Create an idea to get started"
            />
          </>
        )}

        {overviewView === 'grid' && (
          <OverviewGrid
            items={ideas}
            onClickItem={enterWorkspace}
            onDeleteItem={handleDeleteIdea}
          />
        )}

        {overviewView === 'board' && (
          <OverviewBoard
            items={ideas}
            onClickItem={enterWorkspace}
            onDeleteItem={handleDeleteIdea}
          />
        )}
      </div>
    );
  }

  /* ── Workspace (three zones) ── */
  const sidebar = (
    <IdeasList
      ideas={ideas}
      selectedId={selectedId}
      onSelect={handleSelectIdea}
      onAdd={handleAddIdea}
      onRename={handleRenameIdea}
      onDelete={handleDeleteIdea}
    />
  );

  const content = selected ? (
    <>
      <HubTabBar tabs={tabs} activeTabId={activeTabId} onSelect={setActiveTabId} onClose={closeTab} />

      <div className="h-11 px-5 flex items-center justify-between border-b border-zinc-100 shrink-0 bg-white">
        <div className="flex items-center gap-3">
          {isEditingName ? (
            <input
              ref={nameInputRef}
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onBlur={commitNameEdit}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitNameEdit();
                if (e.key === 'Escape') setIsEditingName(false);
              }}
              className="text-[13px] font-semibold text-zinc-800 bg-white border border-zinc-200 rounded-md px-2 py-0.5 outline-none focus:border-zinc-400"
            />
          ) : (
            <h2
              className="text-[13px] font-semibold text-zinc-800 cursor-text hover:bg-zinc-50 rounded-md px-2 py-0.5 -mx-2 transition-colors"
              onClick={() => {
                setEditName(selected.name);
                setIsEditingName(true);
              }}
            >
              {selected.name}
            </h2>
          )}
          <span className="text-[10px] text-zinc-300 uppercase tracking-wide px-2 py-0.5 rounded bg-zinc-50 border border-zinc-100/50">
            {String(selected.fieldValues?.type ?? '')}
          </span>
        </div>
        <button
          onClick={() => handleDeleteIdea(selected.id)}
          className="text-zinc-300 hover:text-red-500 transition-colors p-1.5 rounded-md hover:bg-red-50"
          title="Delete idea"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto relative scroll-smooth">
        {activeTabId === 'dashboard' ? (
          <>
            <div className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-zinc-100 px-6 py-3 flex items-center justify-start overflow-x-auto no-scrollbar gap-8">
              {[
                { id: 'content', label: 'Content', step: '01' },
                { id: 'research', label: 'Research', step: '02' },
                { id: 'actions', label: 'Actions', step: '03' }
              ].map((item, i) => (
                <div key={item.id} className="flex items-center gap-8 shrink-0">
                  <button
                    onClick={() => {
                      const el = document.getElementById(item.id);
                      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className="flex items-center gap-2 group transition-all"
                  >
                    <span className="text-[11px] font-bold text-zinc-300 group-hover:text-zinc-600 tabular-nums">
                      {item.step}
                    </span>
                    <span className="text-[11px] font-semibold text-zinc-400 group-hover:text-zinc-800 uppercase tracking-wider">
                      {item.label}
                    </span>
                  </button>
                  {i < 2 && <span className="text-zinc-200 text-[10px]">/</span>}
                </div>
              ))}
            </div>

            <ContentSection item={selected} onOpenTab={openTab} />
            <ResearchSection
              item={selected}
              onOpenTab={openTab}
              onRunStep={handleRunStep}
              markdownContent={markdownContent}
              isStreaming={chat.isStreaming}
            />
            <ActionsSection
              item={selected}
              onOpenTab={openTab}
              onRunStep={handleRunStep}
              markdownContent={markdownContent}
              isStreaming={chat.isStreaming}
              onSaveKnowledge={handleSaveKnowledge}
              onCreateTasks={handleCreateTasks}
            />
          </>
        ) : activeTab ? (
          <HubEditorView tab={activeTab} />
        ) : null}
      </div>
    </>
  ) : (
    <div className="flex-1 flex items-center justify-center">
      <p className="text-[13px] text-zinc-400">Select an idea to start research</p>
    </div>
  );

  const chatPanel = (
    <HubChatPanel
      messages={chat.messages}
      onSend={chat.sendMessage}
      isStreaming={chat.isStreaming}
      streamingContent={chat.streamingContent}
    />
  );

  return (
    <HubWorkspaceLayout
      sidebar={sidebar}
      content={content}
      chat={chatPanel}
      onBack={exitWorkspace}
      backLabel="Overview"
    />
  );
}
