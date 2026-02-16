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

interface TaskDetailSidebarProps {
  task: TaskDetail | null;
  onClose: () => void;
  onDelete?: (id: string) => void;
  onUpdate?: (id: string, updates: { name?: string; fieldValues?: Record<string, unknown> }) => void;
  workspaces?: Workspace[];
  isOpen: boolean;
}

const STATUSES = ['todo', 'in-progress', 'done'] as const;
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

export function TaskDetailSidebar({ task, onClose, onDelete, onUpdate, workspaces = [], isOpen }: TaskDetailSidebarProps) {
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

  return (
    <div className={`w-[400px] border-l border-zinc-100 bg-white flex flex-col transition-all duration-300 absolute right-0 top-0 bottom-0 z-30 shadow-[-10px_0_40px_rgba(0,0,0,0.03)] ${isOpen ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0 pointer-events-none'
      }`}>
      {task && (
        <>
          <div className="h-16 px-8 flex items-center justify-between border-b border-zinc-50">
            <div className="flex items-center gap-3">
              <h2 className="text-[12px] font-bold text-slate-900 uppercase tracking-widest">Task</h2>
              {isSaving && (
                <span className="text-[9px] text-zinc-300 font-bold uppercase tracking-widest animate-pulse">Saving...</span>
              )}
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-zinc-50 rounded-xl transition-all text-zinc-400"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto no-scrollbar">
            <div className="p-8 space-y-8">
              {/* Title */}
              <div className="space-y-2">
                <div className="text-[9px] font-bold text-zinc-300 uppercase tracking-[0.3em]">Title</div>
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
                    className="w-full text-xl font-extrabold text-slate-900 bg-transparent border-b-2 border-slate-200 outline-none pb-1 tracking-tight"
                  />
                ) : (
                  <h3
                    onClick={() => {
                      if (onUpdate) {
                        setEditTitle(task.title);
                        setIsEditingTitle(true);
                      }
                    }}
                    className={`text-xl font-extrabold text-slate-900 tracking-tight leading-tight ${onUpdate ? 'cursor-text hover:bg-zinc-50 rounded-lg px-1 -mx-1 py-0.5 transition-colors' : ''}`}
                  >
                    {task.title}
                  </h3>
                )}
              </div>

              {/* Status */}
              <div className="space-y-2">
                <div className="text-[9px] font-bold text-zinc-300 uppercase tracking-[0.3em]">Status</div>
                <div className="flex gap-2">
                  {STATUSES.map((s) => {
                    const isActive = task.status === s;
                    const style = STATUS_STYLES[s];
                    return (
                      <button
                        key={s}
                        onClick={() => onUpdate && handleFieldUpdate('status', s)}
                        disabled={!onUpdate}
                        className={`px-3 py-1.5 rounded-lg border text-[10px] font-bold uppercase tracking-wider transition-all ${
                          isActive ? style.active : style.inactive
                        } ${!onUpdate ? 'cursor-default' : ''}`}
                      >
                        {s === 'in-progress' ? 'Active' : s === 'todo' ? 'Todo' : 'Done'}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Priority */}
              <div className="space-y-2">
                <div className="text-[9px] font-bold text-zinc-300 uppercase tracking-[0.3em]">Priority</div>
                <div className="flex gap-2">
                  {PRIORITIES.map((p) => {
                    const isActive = task.priority === p;
                    const style = PRIORITY_STYLES[p];
                    return (
                      <button
                        key={p}
                        onClick={() => onUpdate && handleFieldUpdate('priority', isActive ? '' : p)}
                        disabled={!onUpdate}
                        className={`px-3 py-1.5 rounded-lg border text-[10px] font-bold uppercase tracking-wider transition-all ${
                          isActive ? style.active : style.inactive
                        } ${!onUpdate ? 'cursor-default' : ''}`}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Project */}
              <div className="space-y-2">
                <div className="text-[9px] font-bold text-zinc-300 uppercase tracking-[0.3em]">Project</div>
                <select
                  value={task.origin === 'project' ? task.projectName : ''}
                  onChange={(e) => onUpdate && handleProjectChange(e.target.value)}
                  disabled={!onUpdate}
                  className="w-full px-3 py-2 border border-zinc-200 rounded-lg text-[12px] font-medium text-zinc-700 outline-none focus:border-zinc-400 transition-colors bg-white"
                >
                  <option value="">Global</option>
                  {workspaces.map(ws => (
                    <option key={ws.id} value={ws.name}>
                      {ws.icon ? `${ws.icon} ` : ''}{ws.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Due Date */}
              <div className="space-y-2">
                <div className="text-[9px] font-bold text-zinc-300 uppercase tracking-[0.3em]">Due Date</div>
                <input
                  type="date"
                  value={task.dueDate || ''}
                  onChange={(e) => onUpdate && handleFieldUpdate('dueDate', e.target.value)}
                  disabled={!onUpdate}
                  className="w-full px-3 py-2 border border-zinc-200 rounded-lg text-[12px] font-medium text-zinc-700 outline-none focus:border-zinc-400 transition-colors bg-white"
                />
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <div className="text-[9px] font-bold text-zinc-300 uppercase tracking-[0.3em]">Notes</div>
                {isLoading ? (
                  <div className="h-48 rounded-xl bg-zinc-50 animate-pulse" />
                ) : (
                  <textarea
                    key={task.id}
                    className="w-full h-48 p-4 bg-zinc-50/50 border border-zinc-100 rounded-xl text-[13px] text-zinc-700 focus:outline-none focus:border-zinc-200 transition-all resize-none leading-relaxed"
                    placeholder="Add notes..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                  />
                )}
              </div>

              {/* Delete */}
              {onDelete && (
                <div className="pt-4 border-t border-zinc-50">
                  <button
                    onClick={() => onDelete(task.id)}
                    className="w-full py-3 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl text-[10px] font-bold uppercase tracking-[0.2em] transition-all"
                  >
                    Delete Task
                  </button>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
