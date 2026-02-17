'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useMarkdown } from '@/lib/use-markdown';
import type { Workspace } from '@/types';

interface TaskDetail {
  id: string;
  title: string;
  status: string;
  category: string;
  origin: string;
  projectName: string;
  priority: string;
  dueDate: string;
}

interface TaskDetailContentProps {
  task: TaskDetail | null;
  onDelete?: (id: string) => void;
  onUpdate?: (id: string, updates: { name?: string; fieldValues?: Record<string, unknown> }) => void;
  workspaces?: Workspace[];
}

const STATUSES = ['todo', 'in-progress', 'done'] as const;
const STATUS_LABELS: Record<string, string> = {
  'todo': 'Todo',
  'in-progress': 'Active',
  'done': 'Done',
};
const STATUS_STYLES: Record<string, { active: string; inactive: string }> = {
  'todo': {
    active: 'bg-zinc-800 text-white border-zinc-800',
    inactive: 'bg-zinc-50 text-zinc-400 border-zinc-100 hover:border-zinc-300',
  },
  'in-progress': {
    active: 'bg-blue-600 text-white border-blue-600',
    inactive: 'bg-blue-50 text-blue-400 border-blue-100 hover:border-blue-300',
  },
  'done': {
    active: 'bg-emerald-600 text-white border-emerald-600',
    inactive: 'bg-emerald-50 text-emerald-400 border-emerald-100 hover:border-emerald-300',
  },
};

const PRIORITIES = ['high', 'medium', 'low'] as const;
const PRIORITY_STYLES: Record<string, { active: string; inactive: string }> = {
  high: {
    active: 'bg-red-600 text-white border-red-600',
    inactive: 'bg-red-50 text-red-400 border-red-100 hover:border-red-300',
  },
  medium: {
    active: 'bg-amber-500 text-white border-amber-500',
    inactive: 'bg-amber-50 text-amber-400 border-amber-100 hover:border-amber-300',
  },
  low: {
    active: 'bg-zinc-500 text-white border-zinc-500',
    inactive: 'bg-zinc-50 text-zinc-400 border-zinc-100 hover:border-zinc-300',
  },
};

export function TaskDetailContent({ task, onDelete, onUpdate, workspaces = [] }: TaskDetailContentProps) {
  const { content, setContent, isSaving, isLoading } = useMarkdown(task?.id ?? null);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditingTitle && titleRef.current) {
      titleRef.current.focus();
      titleRef.current.select();
    }
  }, [isEditingTitle]);

  useEffect(() => {
    setIsEditingTitle(false);
  }, [task?.id]);

  const handleSaveTitle = () => {
    const trimmed = editTitle.trim();
    if (trimmed && trimmed !== task?.title && onUpdate && task) {
      onUpdate(task.id, { name: trimmed });
    }
    setIsEditingTitle(false);
  };

  const handleFieldUpdate = (field: string, value: string) => {
    if (!task || !onUpdate) return;
    const currentValues = {
      status: task.status,
      category: task.category,
      origin: task.origin,
      projectName: task.projectName,
      priority: task.priority,
      dueDate: task.dueDate,
    };
    onUpdate(task.id, {
      fieldValues: { ...currentValues, [field]: value },
    });
  };

  const handleProjectChange = (projectName: string) => {
    if (!task || !onUpdate) return;
    const isGlobal = projectName === '';
    onUpdate(task.id, {
      fieldValues: {
        status: task.status,
        category: task.category,
        priority: task.priority,
        dueDate: task.dueDate,
        origin: isGlobal ? 'global' : 'project',
        projectName: isGlobal ? '' : projectName,
      },
    });
  };

  if (!task) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <p className="text-[13px] text-zinc-400">Select a task</p>
          <p className="text-[11px] text-zinc-300 mt-1">Choose a task from the sidebar</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto no-scrollbar">
      <div className="max-w-2xl mx-auto p-8 space-y-6">
        {/* Title */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Title</span>
            {isSaving && (
              <span className="text-[10px] text-zinc-300 animate-pulse">Saving...</span>
            )}
          </div>
          {isEditingTitle ? (
            <input
              ref={titleRef}
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onBlur={handleSaveTitle}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveTitle();
                if (e.key === 'Escape') setIsEditingTitle(false);
              }}
              className="w-full text-xl font-bold text-zinc-900 bg-transparent border-b-2 border-zinc-200 outline-none pb-1"
            />
          ) : (
            <h3
              onClick={() => {
                if (onUpdate) {
                  setEditTitle(task.title);
                  setIsEditingTitle(true);
                }
              }}
              className={`text-xl font-bold text-zinc-900 leading-tight ${onUpdate ? 'cursor-text hover:bg-zinc-50 rounded-md px-1 -mx-1 py-0.5 transition-colors' : ''}`}
            >
              {task.title}
            </h3>
          )}
        </div>

        {/* Status */}
        <div className="space-y-1.5">
          <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Status</span>
          <div className="flex gap-2">
            {STATUSES.map((s) => {
              const isActive = task.status === s;
              const style = STATUS_STYLES[s];
              return (
                <button
                  key={s}
                  onClick={() => onUpdate && handleFieldUpdate('status', s)}
                  disabled={!onUpdate}
                  className={`px-3 py-1.5 rounded-md border text-[11px] font-medium transition-all ${
                    isActive ? style.active : style.inactive
                  } ${!onUpdate ? 'cursor-default' : ''}`}
                >
                  {STATUS_LABELS[s]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Priority */}
        <div className="space-y-1.5">
          <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Priority</span>
          <div className="flex gap-2">
            {PRIORITIES.map((p) => {
              const isActive = task.priority === p;
              const style = PRIORITY_STYLES[p];
              return (
                <button
                  key={p}
                  onClick={() => onUpdate && handleFieldUpdate('priority', isActive ? '' : p)}
                  disabled={!onUpdate}
                  className={`px-3 py-1.5 rounded-md border text-[11px] font-medium capitalize transition-all ${
                    isActive ? style.active : style.inactive
                  } ${!onUpdate ? 'cursor-default' : ''}`}
                >
                  {p}
                </button>
              );
            })}
          </div>
        </div>

        {/* Project + Due Date row */}
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-1.5">
            <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Project</span>
            <select
              value={task.origin === 'project' ? task.projectName : ''}
              onChange={(e) => onUpdate && handleProjectChange(e.target.value)}
              disabled={!onUpdate}
              className="w-full px-3 py-2 border border-zinc-200 rounded-md text-[13px] text-zinc-700 outline-none focus:border-zinc-400 transition-colors bg-white"
            >
              <option value="">Global</option>
              {workspaces.map(ws => (
                <option key={ws.id} value={ws.name}>
                  {ws.icon ? `${ws.icon} ` : ''}{ws.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Due Date</span>
            <input
              type="date"
              value={task.dueDate || ''}
              onChange={(e) => onUpdate && handleFieldUpdate('dueDate', e.target.value)}
              disabled={!onUpdate}
              className="w-full px-3 py-2 border border-zinc-200 rounded-md text-[13px] text-zinc-700 outline-none focus:border-zinc-400 transition-colors bg-white"
            />
          </div>
        </div>

        {/* Notes */}
        <div className="space-y-1.5">
          <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Notes</span>
          {isLoading ? (
            <div className="h-48 rounded-md bg-zinc-50 animate-pulse" />
          ) : (
            <textarea
              key={task.id}
              className="w-full h-48 p-4 bg-zinc-50 border border-zinc-100 rounded-md text-[13px] text-zinc-700 focus:outline-none focus:border-zinc-200 transition-all resize-none leading-relaxed"
              placeholder="Add notes..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          )}
        </div>

        {/* Delete */}
        {onDelete && (
          <div className="pt-4 border-t border-zinc-100">
            <button
              onClick={() => onDelete(task.id)}
              className="px-4 py-2 text-red-500 hover:text-red-600 hover:bg-red-50 rounded-md text-[12px] font-medium transition-all"
            >
              Delete task
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
