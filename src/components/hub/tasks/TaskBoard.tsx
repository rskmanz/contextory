'use client';

import React, { useState, useRef, useEffect } from 'react';
import type { TaskData } from './types';
import { STATUS_DOT, STATUS_CYCLE } from './types';
import type { Workspace } from '@/types';

interface TaskBoardProps {
  tasks: TaskData[];
  selectedTaskId: string | null;
  onSelectTask: (id: string) => void;
  scope: string;
  onRenameProject?: (projectName: string, newName: string) => void;
  onDeleteProject?: (projectName: string) => void;
  onAddTask?: (projectName: string) => void;
  onDeleteTask?: (id: string) => void;
  onStatusChange?: (id: string, newStatus: string) => void;
  workspaces?: Workspace[];
}

interface ProjectBlock {
  name: string;
  tasks: TaskData[];
}

function getDueDateColor(dueDate: string): string {
  if (!dueDate) return 'text-zinc-300';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);
  const diff = due.getTime() - today.getTime();
  if (diff < 0) return 'text-red-500';
  if (diff === 0) return 'text-amber-500';
  return 'text-zinc-400';
}

function ProgressBar({ tasks }: { tasks: TaskData[] }) {
  if (tasks.length === 0) return null;
  const done = tasks.filter(t => t.status === 'done').length;
  const pct = Math.round((done / tasks.length) * 100);
  return (
    <div className="w-full h-1 bg-zinc-100 rounded-full overflow-hidden">
      <div
        className="h-full bg-emerald-500 rounded-full transition-all duration-300"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function TaskBoard({
  tasks, selectedTaskId, onSelectTask, scope,
  onRenameProject, onDeleteProject, onAddTask, onDeleteTask, onStatusChange,
  workspaces = [],
}: TaskBoardProps) {
  const [editingBlock, setEditingBlock] = useState<string | null>(null);
  const [editBlockName, setEditBlockName] = useState('');
  const blockInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingBlock && blockInputRef.current) {
      blockInputRef.current.focus();
      blockInputRef.current.select();
    }
  }, [editingBlock]);

  const commitBlockRename = () => {
    if (!editingBlock) return;
    const trimmed = editBlockName.trim();
    if (trimmed && trimmed !== editingBlock && onRenameProject) {
      onRenameProject(editingBlock, trimmed);
    }
    setEditingBlock(null);
  };
  const filteredTasks = tasks.filter(task => {
    if (scope === 'all') return true;
    if (scope === 'global') return task.origin === 'global';
    if (scope === 'projects') return task.origin === 'project';
    return true;
  });

  const globalTasks = filteredTasks.filter(t => t.origin === 'global');

  // Build project blocks — include ALL workspaces even if 0 tasks
  const projectBlocks: ProjectBlock[] = [];
  const projectNamesWithTasks = new Set(
    filteredTasks.filter(t => t.origin === 'project' && t.projectName).map(t => t.projectName)
  );

  // Add all workspaces as blocks
  for (const ws of workspaces) {
    const projTasks = filteredTasks.filter(t => t.projectName === ws.name);
    projectBlocks.push({ name: ws.name, tasks: projTasks });
  }

  // Add any project names from tasks that don't match a workspace
  for (const projName of projectNamesWithTasks) {
    if (!workspaces.some(w => w.name === projName)) {
      const projTasks = filteredTasks.filter(t => t.projectName === projName);
      projectBlocks.push({ name: projName, tasks: projTasks });
    }
  }

  const handleCycleStatus = (e: React.MouseEvent, task: TaskData) => {
    e.stopPropagation();
    if (!onStatusChange) return;
    const idx = STATUS_CYCLE.indexOf(task.status);
    const next = STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length];
    onStatusChange(task.id, next);
  };

  if (globalTasks.length === 0 && projectBlocks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full opacity-40 gap-4">
        <div className="w-1.5 h-1.5 rounded-full bg-slate-900" />
        <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-[0.2em]">No tasks yet</span>
      </div>
    );
  }

  const renderBlock = (block: ProjectBlock, isGlobal: boolean) => (
    <div
      key={block.name}
      className="bg-zinc-50 rounded-2xl border border-zinc-200 overflow-hidden flex flex-col"
    >
      {/* Block header */}
      <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between group/header">
        <div className="flex items-center gap-3">
          <div className={`w-1.5 h-5 rounded-full ${isGlobal ? 'bg-zinc-400' : 'bg-slate-900'}`} />
          {editingBlock === block.name ? (
            <input
              ref={blockInputRef}
              value={editBlockName}
              onChange={(e) => setEditBlockName(e.target.value)}
              onBlur={commitBlockRename}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitBlockRename();
                if (e.key === 'Escape') setEditingBlock(null);
              }}
              className="text-[14px] font-semibold text-zinc-700 tracking-tight bg-white border border-zinc-200 rounded-md px-2 py-0.5 outline-none focus:border-zinc-400"
            />
          ) : (
            <h3
              className={`text-[14px] font-semibold text-zinc-700 tracking-tight ${
                !isGlobal && onRenameProject ? 'cursor-text hover:bg-zinc-100 rounded-md px-2 py-0.5 -mx-2 transition-colors' : ''
              }`}
              onDoubleClick={() => {
                if (!isGlobal && onRenameProject) {
                  setEditBlockName(block.name);
                  setEditingBlock(block.name);
                }
              }}
            >
              {block.name}
            </h3>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-zinc-300 bg-zinc-100 px-2 py-0.5 rounded-full">
            {block.tasks.length}
          </span>
          {onAddTask && (
            <button
              onClick={() => onAddTask(isGlobal ? '' : block.name)}
              className="w-6 h-6 rounded-md flex items-center justify-center text-zinc-300 hover:text-zinc-600 hover:bg-zinc-100 transition-all"
              title="Add task"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </button>
          )}
          {!isGlobal && onDeleteProject && (
            <button
              onClick={() => {
                if (window.confirm(`Delete project "${block.name}"? This cannot be undone.`)) {
                  onDeleteProject(block.name);
                }
              }}
              className="w-6 h-6 rounded-md flex items-center justify-center text-zinc-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover/header:opacity-100 transition-all"
              title="Delete project"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6l-1 14H6L5 6" />
                <path d="M10 11v6" />
                <path d="M14 11v6" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Progress bar */}
      {block.tasks.length > 0 && (
        <div className="px-5 pt-2">
          <ProgressBar tasks={block.tasks} />
        </div>
      )}

      {/* Task list */}
      <div className="divide-y divide-zinc-100/60 flex-1">
        {block.tasks.length === 0 ? (
          <div className="px-5 py-6 flex items-center justify-center">
            <span className="text-[11px] text-zinc-300">No tasks yet</span>
          </div>
        ) : (
          block.tasks.map((task) => (
            <div
              key={task.id}
              className={`w-full flex items-center gap-3 px-5 py-3 transition-colors group/task ${
                selectedTaskId === task.id
                  ? 'bg-zinc-100/80'
                  : 'hover:bg-zinc-100/40'
              }`}
            >
              {/* Status dot — clickable to cycle */}
              <button
                onClick={(e) => handleCycleStatus(e, task)}
                className={`w-3 h-3 rounded-full shrink-0 border-2 transition-all hover:scale-125 ${
                  task.status === 'done'
                    ? 'bg-emerald-500 border-emerald-500'
                    : task.status === 'in-progress'
                    ? 'bg-blue-500 border-blue-500'
                    : 'bg-transparent border-zinc-300 hover:border-zinc-500'
                }`}
                title={`Status: ${task.status} (click to cycle)`}
              />

              {/* Title (clickable) */}
              <button
                onClick={() => onSelectTask(task.id)}
                className={`flex-1 text-left text-[13px] font-medium truncate ${
                  task.status === 'done' ? 'text-zinc-400 line-through' : 'text-zinc-800'
                }`}
              >
                {task.title}
              </button>

              {/* Due date indicator */}
              {task.dueDate && (
                <span className={`text-[10px] shrink-0 font-medium ${getDueDateColor(task.dueDate)}`}>
                  {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
              )}

              {/* Delete */}
              {onDeleteTask && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteTask(task.id);
                  }}
                  className="w-5 h-5 rounded flex items-center justify-center text-zinc-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover/task:opacity-100 transition-all shrink-0"
                  title="Delete task"
                >
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-10">
      {/* Global Section */}
      {(scope === 'all' || scope === 'global') && (
        <div>
          <h2 className="text-[11px] font-bold text-zinc-400 uppercase tracking-[0.2em] mb-4">Global</h2>
          {renderBlock({ name: 'Inbox', tasks: globalTasks }, true)}
        </div>
      )}

      {/* Projects Section */}
      {(scope === 'all' || scope === 'projects') && projectBlocks.length > 0 && (
        <div>
          <h2 className="text-[11px] font-bold text-zinc-400 uppercase tracking-[0.2em] mb-4">Projects</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 auto-rows-fr">
            {projectBlocks.map((block) => renderBlock(block, false))}
          </div>
        </div>
      )}
    </div>
  );
}
