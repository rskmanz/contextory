'use client';

import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useStore } from '@/lib/store';
import { useHubObjects } from '@/lib/use-hub-objects';
import { useMarkdown } from '@/lib/use-markdown';
import { useIdeasChat } from '@/lib/use-ideas-chat';
import { fetchRoutingRules } from '@/lib/hub-api';
import { IDEAS_DEFAULTS, TASK_DEFAULTS, KNOWLEDGE_DEFAULTS } from '@/lib/ideas-constants';
import type { ObjectItem, RoutingRule } from '@/types';
import type { StepType, StepResult, KnowledgeDoc, SuggestedTask } from '@/lib/use-ideas-chat';
import {
  HubLoadingState,
  HubEmptyState,
  HubTabBar,
  HubEditorView,
  HubChatPanel,
  IdeasList,
  ContentSection,
  ResearchSection,
  ActionsSection,
} from '@/components/hub';
import type { Tab } from '@/components/hub';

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

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [routingRules, setRoutingRules] = useState<RoutingRule[]>([]);

  const [tabs, setTabs] = useState<Tab[]>([
    { id: 'dashboard', label: 'Intelligence', type: 'dashboard' }
  ]);
  const [activeTabId, setActiveTabId] = useState('dashboard');

  const selected = ideas.find((i) => i.id === selectedId);

  // Load routing rules
  useEffect(() => {
    fetchRoutingRules()
      .then(rules => setRoutingRules(rules))
      .catch(() => setRoutingRules([]));
  }, []);

  // Load markdown content for selected idea
  const { content: markdownContent } = useMarkdown(selected?.id ?? null);

  // AI Chat hook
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
  };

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

  // Pipeline step runner passed to Research/Actions sections
  const handleRunStep = useCallback(async (stepType: StepType, content: string): Promise<StepResult> => {
    return chat.runStep(stepType, content);
  }, [chat]);

  // Save knowledge docs to Hub Knowledge object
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

  // Create tasks in Hub Tasks object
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

  return (
    <div className="flex h-full bg-white relative overflow-hidden">
      <IdeasList
        ideas={ideas}
        selectedId={selectedId}
        onSelect={handleSelectIdea}
        onAdd={handleAddIdea}
        onRename={handleRenameIdea}
        onDelete={handleDeleteIdea}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        {selected ? (
          <>
            <HubTabBar tabs={tabs} activeTabId={activeTabId} onSelect={setActiveTabId} onClose={closeTab} />

            {/* Detail Header */}
            <div className="h-14 px-6 flex items-center justify-between border-b border-zinc-50 shrink-0 bg-white">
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
                <span className="text-[10px] text-zinc-300 uppercase tracking-widest px-2 py-0.5 rounded bg-zinc-50 border border-zinc-100/50">
                  {String(selected.fieldValues?.type ?? '')}
                </span>
              </div>
              <button
                onClick={() => handleDeleteIdea(selected.id)}
                className="text-zinc-300 hover:text-red-500 transition-colors p-1.5 rounded-md hover:bg-red-50"
                title="Delete idea"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
              </button>
            </div>

            <div className="flex-1 flex overflow-hidden bg-white">
              <div className="flex-1 overflow-y-auto border-r border-zinc-50 relative scroll-smooth">
                {activeTabId === 'dashboard' ? (
                  <>
                    {/* Sticky Sub-navigation */}
                    <div className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-zinc-100 px-8 py-3.5 flex items-center justify-start overflow-x-auto no-scrollbar gap-10">
                      {[
                        { id: 'content', label: 'Content', step: '01' },
                        { id: 'research', label: 'Research', step: '02' },
                        { id: 'actions', label: 'Actions', step: '03' }
                      ].map((item, i) => (
                        <div key={item.id} className="flex items-center gap-10 shrink-0">
                          <button
                            onClick={() => {
                              const el = document.getElementById(item.id);
                              el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            }}
                            className="flex items-center gap-3 group transition-all"
                          >
                            <span className="text-[11px] font-black text-slate-300 group-hover:text-slate-600 tracking-tighter">
                              {item.step}
                            </span>
                            <span className="text-[11px] font-extrabold text-zinc-400 group-hover:text-zinc-900 uppercase tracking-[0.25em]">
                              {item.label}
                            </span>
                          </button>
                          {i < 2 && <span className="text-zinc-200 text-[10px] font-light">/</span>}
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

              <HubChatPanel
                messages={chat.messages}
                onSend={chat.sendMessage}
                isStreaming={chat.isStreaming}
                streamingContent={chat.streamingContent}
              />
            </div>
          </>
        ) : (
          <HubEmptyState message="Select an idea to start research" />
        )}
      </div>
    </div>
  );
}
