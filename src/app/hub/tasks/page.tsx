'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { AIChatPanel } from '@/components/AIChatPanel';
import {
  HubLoadingState,
  HubWorkspaceLayout,
  HubSidebar,
  HubSidebarSection,
  HubSidebarItem,
  TaskBoard,
  TaskTable,
} from '@/components/hub';
import { TaskDetailContent } from '@/components/hub/tasks/TaskDetailContent';
import { STATUS_DOT } from '@/components/hub/tasks/types';
import { useStore } from '@/lib/store';
import { useHubObjects } from '@/lib/use-hub-objects';
import type { ObjectItem } from '@/types';

/* ── Types ────────────────────────────────────────────────── */

type ViewMode = 'overview' | 'workspace';
type OverviewView = 'board' | 'table';

const SCOPE_OPTIONS = ['all', 'global', 'projects'] as const;

const VIEW_OPTIONS: { key: OverviewView; label: string; icon: React.ReactNode }[] = [
  {
    key: 'board',
    label: 'Board',
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
  },
  {
    key: 'table',
    label: 'Table',
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
      </svg>
    ),
  },
];

/* ── Status dot for sidebar ──────────────────────────────── */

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

  const [viewMode, setViewMode] = useState<ViewMode>('overview');
  const [overviewView, setOverviewView] = useState<OverviewView>('board');
  const [scope, setScope] = useState<string>('all');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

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
    setSelectedTaskId(newId);
    if (viewMode === 'overview') {
      setViewMode('workspace');
    }
  }, [tasksObjectId, addItem, viewMode]);

  const handleDeleteTask = useCallback(async (id: string) => {
    await deleteItem(id);
    if (selectedTaskId === id) {
      setSelectedTaskId(null);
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

  const enterWorkspace = useCallback((taskId: string) => {
    setSelectedTaskId(taskId);
    setViewMode('workspace');
  }, []);

  const exitWorkspace = useCallback(() => {
    setSelectedTaskId(null);
    setViewMode('overview');
  }, []);

  /* ── Loading ──────────────────────────────────────────── */

  if (!isReady) {
    return <HubLoadingState message="Loading tasks" />;
  }

  /* ── Overview mode ────────────────────────────────────── */

  if (viewMode === 'overview') {
    return (
      <div className="flex flex-col h-full bg-white selection:bg-[#5E6AD2]/20">
        {/* Header bar */}
        <div className="h-12 px-5 flex items-center justify-between border-b border-zinc-100 bg-white shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-[13px] font-semibold text-zinc-800">Tasks</span>
            <span className="text-[11px] text-zinc-400 tabular-nums">{allTasks.length} tasks</span>
          </div>
          <div className="flex items-center gap-3">
            {/* Scope pills */}
            <div className="flex items-center bg-zinc-100 rounded-md p-0.5">
              {SCOPE_OPTIONS.map(opt => (
                <button
                  key={opt}
                  onClick={() => setScope(opt)}
                  className={`px-2.5 py-1 rounded transition-all text-[11px] font-medium ${
                    scope === opt
                      ? 'bg-white text-zinc-800 shadow-sm'
                      : 'text-zinc-400 hover:text-zinc-600'
                  }`}
                >
                  {opt.charAt(0).toUpperCase() + opt.slice(1)}
                </button>
              ))}
            </div>

            {/* View toggle */}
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

            {/* Action buttons */}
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
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 no-scrollbar">
          {overviewView === 'board' ? (
            <TaskBoard
              tasks={allTasks}
              scope={scope}
              selectedTaskId={selectedTaskId}
              onSelectTask={enterWorkspace}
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
              onSelectTask={enterWorkspace}
              onDeleteTask={handleDeleteTask}
            />
          )}
        </div>
      </div>
    );
  }

  /* ── Workspace mode ───────────────────────────────────── */

  const sidebar = (
    <HubSidebar width="w-56">
      <div className="py-3 px-3 space-y-4">
        {/* Scope filter */}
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

        {/* Task list */}
        <HubSidebarSection label="Tasks" count={filteredTasks.length} onAdd={() => handleAddTask()}>
          {filteredTasks.length === 0 ? (
            <div className="py-4 text-center">
              <p className="text-[11px] text-zinc-300">No tasks</p>
            </div>
          ) : (
            filteredTasks.map(task => (
              <HubSidebarItem
                key={task.id}
                id={task.id}
                name={task.title}
                icon={<StatusDot status={task.status} />}
                isSelected={selectedTaskId === task.id}
                onSelect={() => setSelectedTaskId(task.id)}
                onDelete={(id) => handleDeleteTask(id)}
              />
            ))
          )}
        </HubSidebarSection>
      </div>
    </HubSidebar>
  );

  const content = (
    <>
      <div className="h-11 px-5 flex items-center justify-between border-b border-zinc-100 bg-white shrink-0">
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
      onBack={exitWorkspace}
      backLabel="Overview"
    />
  );
}
