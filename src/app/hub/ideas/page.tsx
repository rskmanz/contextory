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
  HubOverviewButton,
  HubOverviewToolbar,
  HubOverviewGrid,
  HubOverviewBoard,
  VIEW_LIST_GRID_BOARD,
  HubWorkspaceLayout,
  HubSidebar,
  HubSidebarSection,
  HubSidebarItem,
  ContentSection,
  ResearchSection,
  ActionsSection,
} from '@/components/hub';
import type { Tab, HubOverviewColumn } from '@/components/hub';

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

  // 'overview' = show list/grid/board, otherwise idea ID = show detail
  const [selectedView, setSelectedView] = useState<string>('overview');
  const [overviewView, setOverviewView] = useState('list');
  const [routingRules, setRoutingRules] = useState<RoutingRule[]>([]);

  const [tabs, setTabs] = useState<Tab[]>([
    { id: 'dashboard', label: 'Intelligence', type: 'dashboard' }
  ]);
  const [activeTabId, setActiveTabId] = useState('dashboard');

  const isOverview = selectedView === 'overview';
  const selectedId = isOverview ? null : selectedView;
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
    setSelectedView(newId);
    setTabs([{ id: 'dashboard', label: 'Intelligence', type: 'dashboard' }]);
    setActiveTabId('dashboard');
  };

  const enterWorkspace = useCallback((item: ObjectItem) => {
    setSelectedView(item.id);
    setTabs([{ id: 'dashboard', label: 'Intelligence', type: 'dashboard' }]);
    setActiveTabId('dashboard');
    setIsEditingName(false);
  }, []);

  const handleSelectIdea = (id: string) => {
    setSelectedView(id);
    setTabs([{ id: 'dashboard', label: 'Intelligence', type: 'dashboard' }]);
    setActiveTabId('dashboard');
    setIsEditingName(false);
  };

  const handleRenameIdea = useCallback(async (id: string, name: string) => {
    await updateItem(id, { name });
  }, [updateItem]);

  const handleDeleteIdea = useCallback(async (id: string) => {
    await deleteItem(id);
    if (selectedView === id) {
      setSelectedView('overview');
    }
  }, [deleteItem, selectedView]);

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

  /* ── Sidebar ──────────────────────────────────────── */

  const sidebar = (
    <HubSidebar width="w-48">
      <HubOverviewButton isActive={isOverview} onClick={() => setSelectedView('overview')} />
      <div className="py-3 px-3 space-y-4">
        <HubSidebarSection label="Ideas" count={ideas.length} onAdd={handleAddIdea}>
          {ideas.map((idea) => (
            <HubSidebarItem
              key={idea.id}
              id={idea.id}
              name={idea.name}
              isSelected={selectedId === idea.id}
              onSelect={() => handleSelectIdea(idea.id)}
              onRename={handleRenameIdea}
              onDelete={handleDeleteIdea}
            />
          ))}
        </HubSidebarSection>
      </div>
    </HubSidebar>
  );

  /* ── Content ──────────────────────────────────────── */

  const content = isOverview ? (
    <>
      <HubOverviewToolbar
        title="Ideas"
        count={ideas.length}
        countLabel="ideas"
        viewOptions={VIEW_LIST_GRID_BOARD}
        activeView={overviewView}
        onViewChange={setOverviewView}
      >
        <button
          onClick={handleAddIdea}
          className="h-7 px-3 bg-[#5E6AD2] text-white text-[11px] font-medium rounded-md hover:bg-[#4F5BC0] transition-colors flex items-center gap-1.5"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14"/></svg>
          New
        </button>
      </HubOverviewToolbar>
      <div className="flex-1 overflow-y-auto px-5 py-5 no-scrollbar">
        {overviewView === 'list' && (
          <HubOverviewList
            items={ideas}
            columns={columns}
            onClickItem={enterWorkspace}
            onDeleteItem={handleDeleteIdea}
            emptyTitle="No ideas"
            emptySubtitle="Create an idea to get started"
          />
        )}

        {overviewView === 'grid' && (
          <HubOverviewGrid
            items={ideas}
            renderCard={(item) => {
              const status = String(item.fieldValues?.status ?? '');
              return (
                <>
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
                </>
              );
            }}
            onClickItem={enterWorkspace}
            onDeleteItem={handleDeleteIdea}
            cols="grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
          />
        )}

        {overviewView === 'board' && (
          <HubOverviewBoard
            items={ideas}
            groupBy={(item) => String(item.fieldValues?.status ?? 'new')}
            groupLabel={(group) => (
              <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                IDEA_STATUS_STYLES[group] ?? IDEA_STATUS_DEFAULT_STYLE
              }`}>
                {group}
              </span>
            )}
            renderCard={(item) => (
              <>
                <span className="text-[13px] font-medium text-zinc-700 truncate block">{item.name}</span>
                <span className="text-[10px] text-zinc-400 uppercase tracking-wide mt-1 block">
                  {String(item.fieldValues?.type ?? '')}
                </span>
              </>
            )}
            onClickItem={enterWorkspace}
            onDeleteItem={handleDeleteIdea}
            emptyTitle="No ideas"
          />
        )}
      </div>
    </>
  ) : selected ? (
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
    />
  );
}
