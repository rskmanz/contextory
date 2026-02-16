'use client';

import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { AIChatPanel } from '@/components/AIChatPanel';
import {
  HubLoadingState,
  HubSidebar,
  HubTreeView,
  ProjectExplorer,
  ProjectOverviewTab,
  ProjectTasksTab,
  ProjectKnowledgeTab,
} from '@/components/hub';
import type { FileNode } from '@/components/hub';
import { useStore } from '@/lib/store';
import { useHubObjects } from '@/lib/use-hub-objects';
import type { Workspace } from '@/types';

export default function ProjectsPage() {
  const { tasksObjectId, knowledgeObjectId, isReady } = useHubObjects();
  const workspaces = useStore(s => s.workspaces);
  const items = useStore(s => s.items);
  const addWorkspace = useStore(s => s.addWorkspace);
  const updateWorkspace = useStore(s => s.updateWorkspace);
  const deleteWorkspace = useStore(s => s.deleteWorkspace);

  const [selectedWorkspace, setSelectedWorkspace] = useState<Workspace | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'knowledge'>('overview');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<FileNode | null>(null);

  const activeWorkspace = selectedWorkspace ?? (workspaces.length > 0 ? workspaces[0] : null);

  const handleCreateProject = useCallback(async () => {
    const id = await addWorkspace({ name: 'New Project', icon: '', gradient: '', category: '' });
    const created = { id, name: 'New Project', icon: '', gradient: '', category: '' } as Workspace;
    setSelectedWorkspace(created);
  }, [addWorkspace]);

  const handleRenameProject = useCallback(async (id: string, name: string) => {
    await updateWorkspace(id, { name });
  }, [updateWorkspace]);

  const handleDeleteProject = useCallback(async (id: string) => {
    await deleteWorkspace(id);
    if (selectedWorkspace?.id === id) {
      setSelectedWorkspace(null);
    }
  }, [deleteWorkspace, selectedWorkspace]);

  const projectTasks = useMemo(() => {
    if (!activeWorkspace || !tasksObjectId) return [];
    return items
      .filter(i => i.objectId === tasksObjectId)
      .filter(i => {
        const projName = (i.fieldValues?.projectName as string) || '';
        const origin = (i.fieldValues?.origin as string) || 'global';
        return origin === 'project' && projName === activeWorkspace.name;
      })
      .map(item => ({
        id: item.id,
        title: item.name,
        status: (item.fieldValues?.status as string) || 'todo',
        category: (item.fieldValues?.category as string) || '',
        origin: 'project',
        projectName: activeWorkspace.name,
      }));
  }, [items, tasksObjectId, activeWorkspace]);

  const knowledgeTree = useMemo(() => {
    if (!activeWorkspace || !knowledgeObjectId) return [] as FileNode[];

    const knowledgeItems = items.filter(i => i.objectId === knowledgeObjectId);
    const projectItems = knowledgeItems.filter(i => {
      const projName = (i.fieldValues?.projectName as string) || '';
      const origin = (i.fieldValues?.origin as string) || 'global';
      return origin === 'project' && projName === activeWorkspace.name;
    });

    const folders: Record<string, FileNode> = {};
    for (const item of projectItems) {
      const folder = (item.fieldValues?.folder as string) || 'Unsorted';
      if (!folders[folder]) {
        folders[folder] = {
          id: `folder-${activeWorkspace.id}-${folder}`,
          name: folder,
          type: 'folder',
          children: [],
        };
      }
      folders[folder].children = folders[folder].children || [];
      folders[folder].children.push({
        id: item.id,
        name: item.name,
        type: 'file',
      });
    }

    return Object.values(folders);
  }, [items, knowledgeObjectId, activeWorkspace]);

  const selectedItem = useMemo(() => {
    if (!selectedFile || selectedFile.type === 'folder') return null;
    return items.find(i => i.id === selectedFile.id) ?? null;
  }, [selectedFile, items]);

  // Editable header state
  const [isEditingHeader, setIsEditingHeader] = useState(false);
  const [editHeaderName, setEditHeaderName] = useState('');
  const headerInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditingHeader && headerInputRef.current) {
      headerInputRef.current.focus();
      headerInputRef.current.select();
    }
  }, [isEditingHeader]);

  const commitHeaderRename = () => {
    const trimmed = editHeaderName.trim();
    if (trimmed && activeWorkspace && trimmed !== activeWorkspace.name) {
      handleRenameProject(activeWorkspace.id, trimmed);
    }
    setIsEditingHeader(false);
  };

  const handleSelectWorkspace = (ws: Workspace) => {
    setSelectedWorkspace(ws);
    setSelectedTaskId(null);
    setSelectedFile(null);
    setIsEditingHeader(false);
  };

  if (!isReady) {
    return <HubLoadingState message="Loading projects" />;
  }

  return (
    <div className="flex h-full bg-white overflow-hidden">
      <ProjectExplorer
        workspaces={workspaces}
        activeWorkspaceId={activeWorkspace?.id}
        onSelectWorkspace={handleSelectWorkspace}
        onCreateProject={handleCreateProject}
        onRenameProject={handleRenameProject}
        onDeleteProject={handleDeleteProject}
      />

      {/* Knowledge sub-explorer sidebar */}
      {activeTab === 'knowledge' && (
        <HubSidebar width="w-64" className="z-20">
          <div className="py-8 px-4">
            {knowledgeTree.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 opacity-40 gap-3">
                <div className="w-1 h-1 rounded-full bg-slate-900" />
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em]">No documents</span>
              </div>
            ) : (
              <HubTreeView
                nodes={knowledgeTree}
                selectedId={selectedFile?.id ?? null}
                onSelect={(n) => setSelectedFile(n)}
              />
            )}
          </div>
        </HubSidebar>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col bg-white overflow-hidden relative min-w-0">
        {activeWorkspace && (
          <>
            <div className="h-16 px-10 flex items-center justify-between border-b border-zinc-50 bg-white sticky top-0 z-10 shrink-0">
              <div className="flex items-center gap-12">
                {isEditingHeader ? (
                  <input
                    ref={headerInputRef}
                    value={editHeaderName}
                    onChange={(e) => setEditHeaderName(e.target.value)}
                    onBlur={commitHeaderRename}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitHeaderRename();
                      if (e.key === 'Escape') setIsEditingHeader(false);
                    }}
                    className="text-[10px] font-black text-slate-900 uppercase tracking-[0.4em] bg-white border border-zinc-200 rounded-md px-2 py-0.5 outline-none focus:border-zinc-400"
                  />
                ) : (
                  <span
                    className="text-[10px] font-black text-slate-900 uppercase tracking-[0.4em] cursor-text hover:bg-zinc-50 rounded-md px-2 py-0.5 -mx-2 transition-colors"
                    onClick={() => {
                      setEditHeaderName(activeWorkspace.name);
                      setIsEditingHeader(true);
                    }}
                  >
                    {activeWorkspace.icon ? `${activeWorkspace.icon} ` : ''}{activeWorkspace.name}
                  </span>
                )}
                <div className="flex items-center gap-8 border-l border-zinc-50 pl-10">
                  {['overview', 'tasks', 'knowledge'].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab as 'overview' | 'tasks' | 'knowledge')}
                      className={`text-[10px] font-black uppercase tracking-[0.3em] pb-1 transition-all border-b-2 ${activeTab === tab ? 'text-slate-900 border-slate-900' : 'text-zinc-300 border-transparent hover:text-zinc-500'}`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-hidden relative">
              {activeTab === 'overview' && (
                <ProjectOverviewTab
                  workspace={activeWorkspace}
                  taskCount={projectTasks.length}
                  knowledgeTree={knowledgeTree}
                />
              )}
              {activeTab === 'tasks' && (
                <ProjectTasksTab
                  tasks={projectTasks}
                  selectedTaskId={selectedTaskId}
                  onSelectTask={setSelectedTaskId}
                />
              )}
              {activeTab === 'knowledge' && (
                <ProjectKnowledgeTab
                  selectedItem={selectedItem}
                  workspaceName={activeWorkspace.name}
                />
              )}
            </div>
          </>
        )}

        {!activeWorkspace && (
          <div className="flex-1 flex items-center justify-center opacity-10">
            <div className="w-1.5 h-1.5 rounded-full bg-slate-900 animate-pulse" />
          </div>
        )}
      </div>

      <AIChatPanel />
    </div>
  );
}
