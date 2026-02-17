'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { AIChatPanel } from '@/components/AIChatPanel';
import { HubLoadingState, HubScopeSwitcher, TaskBoard, TaskTable, TaskDetailSidebar } from '@/components/hub';
import { useStore } from '@/lib/store';
import { useHubObjects } from '@/lib/use-hub-objects';

const SCOPE_OPTIONS = ['all', 'global', 'projects'] as const;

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

  const [scope, setScope] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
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

  const selectedTask = allTasks.find(t => t.id === selectedTaskId) ?? null;

  const handleAddTask = async (projectName?: string) => {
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
    // Auto-select the new task so sidebar opens for editing
    setSelectedTaskId(newId);
  };

  const handleDeleteTask = async (id: string) => {
    await deleteItem(id);
    if (selectedTaskId === id) {
      setSelectedTaskId(null);
    }
  };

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

  if (!isReady) {
    return <HubLoadingState message="Loading tasks" />;
  }

  return (
    <div className="flex h-full bg-white relative overflow-hidden">
      <div className={`flex-1 flex flex-col min-w-0 bg-white transition-all duration-300 ${selectedTaskId ? 'pr-[400px]' : ''}`}>
        {/* Scope Switcher Header */}
        <div className="px-10 py-6 border-b border-zinc-50 bg-white z-10 sticky top-0">
          <div className="mb-4 p-2 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg border border-indigo-100 flex items-center justify-between">
             <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400">Theme Check</span>
                <span className="text-[11px] text-indigo-900 font-medium">See how tasks look in:</span>
             </div>
             <div className="flex items-center gap-2">
                <a href="/hub/tasks/opt1" className="px-2 py-1 rounded bg-white text-[9px] font-bold text-indigo-600 uppercase border border-indigo-100 hover:shadow-sm">Visual</a>
                <a href="/hub/tasks/opt2" className="px-2 py-1 rounded bg-white text-[9px] font-bold text-indigo-600 uppercase border border-indigo-100 hover:shadow-sm">Text</a>
                <a href="/hub/tasks/opt3" className="px-2 py-1 rounded bg-white text-[9px] font-bold text-indigo-600 uppercase border border-indigo-100 hover:shadow-sm">Data</a>
             </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <HubScopeSwitcher
                scope={scope}
                options={[...SCOPE_OPTIONS]}
                onScopeChange={(s) => { setScope(s); setSelectedTaskId(null); }}
              />
              <div className="flex items-center bg-zinc-100 rounded-lg p-0.5">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`px-2.5 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all ${viewMode === 'grid' ? 'bg-white text-zinc-800 shadow-sm' : 'text-zinc-400 hover:text-zinc-600'}`}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /></svg>
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-2.5 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all ${viewMode === 'table' ? 'bg-white text-zinc-800 shadow-sm' : 'text-zinc-400 hover:text-zinc-600'}`}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></svg>
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCreateProject}
                className="px-5 py-2 bg-zinc-50 text-zinc-500 border border-zinc-200 rounded-xl text-[10px] font-bold uppercase tracking-[0.15em] hover:bg-zinc-100 transition-all active:scale-95"
              >
                + Project
              </button>
              <button
                onClick={() => handleAddTask()}
                className="px-5 py-2 bg-zinc-100 text-zinc-700 border border-zinc-200 rounded-xl text-[10px] font-bold uppercase tracking-[0.15em] hover:bg-zinc-200 transition-all active:scale-95"
              >
                + Task
              </button>
            </div>
          </div>
        </div>

        {/* Task Board / Table */}
        <div className="flex-1 overflow-y-auto px-10 py-10 bg-zinc-50/20 no-scrollbar">
          {viewMode === 'grid' ? (
            <TaskBoard
              tasks={allTasks}
              scope={scope}
              selectedTaskId={selectedTaskId}
              onSelectTask={setSelectedTaskId}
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
              onSelectTask={setSelectedTaskId}
              onDeleteTask={handleDeleteTask}
            />
          )}
        </div>
      </div>

      <TaskDetailSidebar
        task={selectedTask}
        isOpen={!!selectedTaskId}
        onClose={() => setSelectedTaskId(null)}
        onDelete={handleDeleteTask}
        onUpdate={(id, updates) => updateItem(id, updates as Partial<import('@/types').ObjectItem>)}
        workspaces={workspaces}
      />

      <AIChatPanel />
    </div>
  );
}
