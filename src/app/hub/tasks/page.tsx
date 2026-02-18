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
  VIEW_BOARD_TABLE,
  TaskBoard,
  TaskTable,
} from '@/components/hub';
import { TaskDetailContent } from '@/components/hub/tasks/TaskDetailContent';
import { STATUS_DOT } from '@/components/hub/tasks/types';
import { useStore } from '@/lib/store';
import { useHubObjects } from '@/lib/use-hub-objects';
import type { ObjectItem } from '@/types';

/* ── Types ────────────────────────────────────────────────── */

const SCOPE_OPTIONS = ['all', 'global', 'projects'] as const;

function StatusDot({ status }: { status: string }) {
  const color = STATUS_DOT[status] ?? 'bg-zinc-300';
  return <span className={`w-2 h-2 rounded-full ${color}`} />;
}

/* ── Page ─────────────────────────────────────────────────── */

export default function TasksPage() {
  const { tasksObjectId, isReady } = useHubObjects();
  const items = useStore(s => s.items);
  const addItem = useStore(s => s.addItem);
  const updateItem = useStore(s => s.updateItem);
  const deleteItem = useStore(s => s.deleteItem);
  const addWorkspace = useStore(s => s.addWorkspace);
  const updateWorkspace = useStore(s => s.updateWorkspace);
  const deleteWorkspace = useStore(s => s.deleteWorkspace);
  const workspaces = useStore(s => s.workspaces);

  // 'overview' = show board/table, otherwise task ID = show detail
  const [selectedView, setSelectedView] = useState<string>('overview');
  const [overviewView, setOverviewView] = useState('board');
  const [scope, setScope] = useState<string>('all');

  const isOverview = selectedView === 'overview';
  const selectedTaskId = isOverview ? null : selectedView;

  const allTasks = useMemo(() => {
    if (!tasksObjectId) return [];
    return items
      .filter(i => i.objectId === tasksObjectId)
      .map(item => ({
        id: item.id,
        title: item.name,
        status: (item.fieldValues?.status as string) || 'todo',
        category: (item.fieldValues?.category as string) || '',
        origin: (item.fieldValues?.origin as string) || 'global',
        projectName: (item.fieldValues?.projectName as string) || '',
        priority: (item.fieldValues?.priority as string) || '',
        dueDate: (item.fieldValues?.dueDate as string) || '',
      }));
  }, [items, tasksObjectId]);

  const filteredTasks = useMemo(() => {
    return allTasks.filter(task => {
      if (scope === 'all') return true;
      if (scope === 'global') return task.origin === 'global';
      if (scope === 'projects') return task.origin === 'project';
      return true;
    });
  }, [allTasks, scope]);

  const selectedTask = allTasks.find(t => t.id === selectedTaskId) ?? null;

  /* ── Actions ──────────────────────────────────────────── */

  const handleAddTask = useCallback(async (projectName?: string) => {
    if (!tasksObjectId) return;
    const isProject = !!projectName;
    const newId = await addItem({
      objectId: tasksObjectId,
      name: 'New Task',
      projectId: null,
      fieldValues: {
        status: 'todo',
        origin: isProject ? 'project' : 'global',
        ...(isProject ? { projectName } : {}),
      },
    });
    setSelectedView(newId);
  }, [tasksObjectId, addItem]);

  const handleDeleteTask = useCallback(async (id: string) => {
    await deleteItem(id);
    if (selectedTaskId === id) {
      setSelectedView('overview');
    }
  }, [deleteItem, selectedTaskId]);

  const handleStatusChange = useCallback(async (id: string, newStatus: string) => {
    const item = items.find(i => i.id === id);
    if (!item) return;
    await updateItem(id, {
      fieldValues: {
        ...((item.fieldValues as Record<string, unknown>) || {}),
        status: newStatus,
      },
    });
  }, [items, updateItem]);

  const handleCreateProject = useCallback(async () => {
    await addWorkspace({ name: 'New Project', icon: '', gradient: '', category: '' });
  }, [addWorkspace]);

  const handleRenameProject = useCallback(async (projectName: string, newName: string) => {
    const ws = workspaces.find(w => w.name === projectName);
    if (ws) {
      await updateWorkspace(ws.id, { name: newName });
    }
  }, [updateWorkspace, workspaces]);

  const handleDeleteProject = useCallback(async (projectName: string) => {
    const ws = workspaces.find(w => w.name === projectName);
    if (ws) {
      await deleteWorkspace(ws.id);
    }
  }, [deleteWorkspace, workspaces]);

  /* ── Loading ──────────────────────────────────────────── */

  if (!isReady) {
    return <HubLoadingState message="Loading tasks" />;
  }

  /* ── Sidebar ──────────────────────────────────────────── */

  const sidebar = (
    <HubSidebar width="w-48">
      <HubOverviewButton isActive={isOverview} onClick={() => setSelectedView('overview')} />

      <div className="py-3 px-3 space-y-4">
        {/* Scope */}
        <HubSidebarSection label="Scope">
          {SCOPE_OPTIONS.map(s => (
            <HubSidebarItem
              key={s}
              id={s}
              name={s.charAt(0).toUpperCase() + s.slice(1)}
              isSelected={scope === s}
              onSelect={() => setScope(s)}
            />
          ))}
        </HubSidebarSection>

        {/* Projects */}
        <HubSidebarSection label="Projects" count={workspaces.length} onAdd={handleCreateProject}>
          {workspaces.map(ws => (
            <HubSidebarItem
              key={ws.id}
              id={ws.id}
              name={ws.name}
              icon={ws.icon ? <span className="text-[12px]">{ws.icon}</span> : undefined}
              isSelected={false}
              onSelect={() => setScope('projects')}
              onRename={(id, name) => updateWorkspace(id, { name })}
              onDelete={(id) => deleteWorkspace(id)}
            />
          ))}
        </HubSidebarSection>

      </div>
    </HubSidebar>
  );

  /* ── Content ──────────────────────────────────────────── */

  const content = isOverview ? (
    <>
      <HubOverviewToolbar
        title="Tasks"
        count={allTasks.length}
        countLabel="tasks"
        viewOptions={VIEW_BOARD_TABLE}
        activeView={overviewView}
        onViewChange={setOverviewView}
      >
        <button
          onClick={handleCreateProject}
          className="h-7 px-3 bg-zinc-100 text-zinc-600 text-[11px] font-medium rounded-md hover:bg-zinc-200 transition-colors flex items-center gap-1.5"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14"/></svg>
          Project
        </button>
        <button
          onClick={() => handleAddTask()}
          className="h-7 px-3 bg-[#5E6AD2] text-white text-[11px] font-medium rounded-md hover:bg-[#4F5BC0] transition-colors flex items-center gap-1.5"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14"/></svg>
          Task
        </button>
      </HubOverviewToolbar>
      <div className="flex-1 overflow-y-auto px-5 py-5 no-scrollbar">
        {overviewView === 'board' ? (
          <TaskBoard
            tasks={allTasks}
            scope={scope}
            selectedTaskId={selectedTaskId}
            onSelectTask={(id) => setSelectedView(id)}
            onRenameProject={handleRenameProject}
            onDeleteProject={handleDeleteProject}
            onAddTask={(projName) => handleAddTask(projName || undefined)}
            onDeleteTask={handleDeleteTask}
            onStatusChange={handleStatusChange}
            workspaces={workspaces}
          />
        ) : (
          <TaskTable
            tasks={allTasks}
            scope={scope}
            selectedTaskId={selectedTaskId}
            onSelectTask={(id) => setSelectedView(id)}
            onDeleteTask={handleDeleteTask}
          />
        )}
      </div>
    </>
  ) : (
    <>
      <div className="h-11 px-5 flex items-center border-b border-zinc-100 bg-white shrink-0">
        <div className="flex items-center gap-2 text-[13px] min-w-0">
          <span className="text-zinc-400">Tasks</span>
          {selectedTask && (
            <>
              <span className="text-zinc-300">/</span>
              <span className="text-zinc-700 font-medium truncate">{selectedTask.title}</span>
            </>
          )}
        </div>
      </div>
      <TaskDetailContent
        task={selectedTask}
        onDelete={handleDeleteTask}
        onUpdate={(id, updates) => updateItem(id, updates as Partial<ObjectItem>)}
        workspaces={workspaces}
      />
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
