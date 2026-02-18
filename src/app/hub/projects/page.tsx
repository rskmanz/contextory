'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { AIChatPanel } from '@/components/AIChatPanel';
import {
  HubLoadingState,
  HubWorkspaceLayout,
  HubSidebar,
  HubSidebarSection,
  HubSidebarItem,
  HubOverviewButton,
  HubOverviewToolbar,
  HubOverviewGrid,
  ProjectOverviewTab,
  ProjectTasksTab,
  ProjectKnowledgeTab,
} from '@/components/hub';
import type { FileNode } from '@/components/hub';
import { useStore } from '@/lib/store';
import { useHubObjects } from '@/lib/use-hub-objects';
import type { Workspace } from '@/types';

/* ── Page ─────────────────────────────────────────────────── */

export default function ProjectsPage() {
  const { tasksObjectId, knowledgeObjectId, isReady } = useHubObjects();
  const workspaces = useStore(s => s.workspaces);
  const items = useStore(s => s.items);
  const addWorkspace = useStore(s => s.addWorkspace);
  const updateWorkspace = useStore(s => s.updateWorkspace);
  const deleteWorkspace = useStore(s => s.deleteWorkspace);

  // 'overview' = projects grid, otherwise workspace ID = project detail
  const [selectedView, setSelectedView] = useState<string>('overview');
  const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'knowledge'>('overview');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<FileNode | null>(null);

  const isOverview = selectedView === 'overview';
  const activeWorkspace = isOverview ? null : workspaces.find(w => w.id === selectedView) ?? null;

  /* ── Derived data ──────────────────────────────────────── */

  const getProjectTasks = useCallback((ws: Workspace) => {
    if (!tasksObjectId) return [];
    return items
      .filter(i => i.objectId === tasksObjectId)
      .filter(i => {
        const projName = (i.fieldValues?.projectName as string) || '';
        const origin = (i.fieldValues?.origin as string) || 'global';
        return origin === 'project' && projName === ws.name;
      })
      .map(item => ({
        id: item.id,
        title: item.name,
        status: (item.fieldValues?.status as string) || 'todo',
        category: (item.fieldValues?.category as string) || '',
        origin: 'project',
        projectName: ws.name,
      }));
  }, [items, tasksObjectId]);

  const getKnowledgeTree = useCallback((ws: Workspace): FileNode[] => {
    if (!knowledgeObjectId) return [];
    const knowledgeItems = items.filter(i => i.objectId === knowledgeObjectId);
    const projectItems = knowledgeItems.filter(i => {
      const projName = (i.fieldValues?.projectName as string) || '';
      const origin = (i.fieldValues?.origin as string) || 'global';
      return origin === 'project' && projName === ws.name;
    });

    const folders: Record<string, FileNode> = {};
    for (const item of projectItems) {
      const folder = (item.fieldValues?.folder as string) || 'Unsorted';
      if (!folders[folder]) {
        folders[folder] = {
          id: `folder-${ws.id}-${folder}`,
          name: folder,
          type: 'folder',
          children: [],
        };
      }
      folders[folder].children = folders[folder].children || [];
      folders[folder].children.push({ id: item.id, name: item.name, type: 'file' });
    }
    return Object.values(folders);
  }, [items, knowledgeObjectId]);

  const projectTasks = useMemo(() => {
    if (!activeWorkspace) return [];
    return getProjectTasks(activeWorkspace);
  }, [activeWorkspace, getProjectTasks]);

  const knowledgeTree = useMemo(() => {
    if (!activeWorkspace) return [] as FileNode[];
    return getKnowledgeTree(activeWorkspace);
  }, [activeWorkspace, getKnowledgeTree]);

  const selectedItem = useMemo(() => {
    if (!selectedFile || selectedFile.type === 'folder') return null;
    return items.find(i => i.id === selectedFile.id) ?? null;
  }, [selectedFile, items]);

  /* ── Actions ──────────────────────────────────────────── */

  const handleCreateProject = useCallback(async () => {
    const id = await addWorkspace({ name: 'New Project', icon: '', gradient: '', category: '' });
    setSelectedView(id);
    setActiveTab('overview');
  }, [addWorkspace]);

  const handleDeleteProject = useCallback(async (id: string) => {
    await deleteWorkspace(id);
    if (selectedView === id) {
      setSelectedView('overview');
    }
  }, [deleteWorkspace, selectedView]);

  const handleSelectProject = useCallback((wsId: string) => {
    setSelectedView(wsId);
    setActiveTab('overview');
    setSelectedTaskId(null);
    setSelectedFile(null);
  }, []);

  /* ── Loading ──────────────────────────────────────────── */

  if (!isReady) {
    return <HubLoadingState message="Loading projects" />;
  }

  /* ── Sidebar ──────────────────────────────────────────── */

  const sidebar = (
    <HubSidebar width="w-56">
      <HubOverviewButton isActive={isOverview} onClick={() => setSelectedView('overview')} />

      <div className="py-3 px-3">
        <HubSidebarSection label="Projects" count={workspaces.length} onAdd={handleCreateProject}>
          {workspaces.length === 0 ? (
            <div className="py-4 text-center">
              <p className="text-[11px] text-zinc-300">No projects</p>
            </div>
          ) : (
            workspaces.map(ws => (
              <HubSidebarItem
                key={ws.id}
                id={ws.id}
                name={ws.name}
                icon={ws.icon ? <span className="text-[12px]">{ws.icon}</span> : undefined}
                isSelected={selectedView === ws.id}
                onSelect={() => handleSelectProject(ws.id)}
                onRename={(id, name) => updateWorkspace(id, { name })}
                onDelete={(id) => handleDeleteProject(id)}
              />
            ))
          )}
        </HubSidebarSection>
      </div>
    </HubSidebar>
  );

  /* ── Content ──────────────────────────────────────────── */

  const TABS = ['overview', 'tasks', 'knowledge'] as const;

  const content = isOverview ? (
    <>
      <HubOverviewToolbar
        title="Projects"
        count={workspaces.length}
        countLabel="projects"
      >
        <button
          onClick={handleCreateProject}
          className="h-7 px-3 bg-[#5E6AD2] text-white text-[11px] font-medium rounded-md hover:bg-[#4F5BC0] transition-colors flex items-center gap-1.5"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14"/></svg>
          Project
        </button>
      </HubOverviewToolbar>
      <div className="flex-1 overflow-y-auto px-5 py-5 no-scrollbar">
        <HubOverviewGrid
          items={workspaces}
          renderCard={(ws) => {
            const tasks = getProjectTasks(ws);
            const tree = getKnowledgeTree(ws);
            const docCount = tree.reduce((acc, f) => acc + (f.children?.length || 0), 0);
            return (
              <>
                <div className="flex items-center gap-2 mb-3">
                  {ws.icon && <span className="text-sm">{ws.icon}</span>}
                  <span className="text-[13px] font-semibold text-zinc-800 truncate">{ws.name}</span>
                </div>
                <div className="flex items-center gap-4 text-[11px] text-zinc-400">
                  <span>{tasks.length} tasks</span>
                  <span>{docCount} docs</span>
                  {ws.category && (
                    <span className="text-zinc-300">{ws.category}</span>
                  )}
                </div>
              </>
            );
          }}
          onClickItem={(ws) => handleSelectProject(ws.id)}
          emptyTitle="No projects yet"
          emptyAction={{ label: 'Create your first project', onClick: handleCreateProject }}
        />
      </div>
    </>
  ) : activeWorkspace ? (
    <>
      {/* Header with breadcrumb + tabs */}
      <div className="h-11 px-5 flex items-center justify-between border-b border-zinc-100 bg-white shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-[13px] min-w-0">
            <button
              onClick={() => setSelectedView('overview')}
              className="text-zinc-400 hover:text-zinc-600 transition-colors"
            >
              Projects
            </button>
            <span className="text-zinc-300">/</span>
            <span className="text-zinc-700 font-medium truncate">
              {activeWorkspace.icon ? `${activeWorkspace.icon} ` : ''}{activeWorkspace.name}
            </span>
          </div>
          <div className="flex items-center gap-1 ml-4 bg-zinc-100 rounded-md p-0.5">
            {TABS.map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium capitalize transition-all ${
                  activeTab === tab
                    ? 'bg-white text-zinc-800 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-600'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab content */}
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
  ) : (
    <div className="flex-1 flex items-center justify-center">
      <p className="text-[13px] text-zinc-400">Select a project</p>
    </div>
  );

  return (
    <HubWorkspaceLayout
      sidebar={sidebar}
      content={content}
      chat={<AIChatPanel />}
    />
  );
}
