'use client';

import React from 'react';
import type { TaskData } from './types';

const STATUS_STYLES: Record<string, string> = {
  'todo': 'bg-zinc-100 text-zinc-500',
  'in-progress': 'bg-blue-50 text-blue-600',
  'done': 'bg-emerald-50 text-emerald-600',
};

const PRIORITY_STYLES: Record<string, string> = {
  high: 'bg-red-50 text-red-600',
  medium: 'bg-amber-50 text-amber-600',
  low: 'bg-zinc-50 text-zinc-400',
};

function getDueDateColor(dueDate: string): string {
  if (!dueDate) return '';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);
  const diff = due.getTime() - today.getTime();
  if (diff < 0) return 'text-red-500';
  if (diff === 0) return 'text-amber-500';
  return 'text-zinc-400';
}

interface TaskTableProps {
  tasks: TaskData[];
  selectedTaskId: string | null;
  onSelectTask: (id: string) => void;
  onDeleteTask?: (id: string) => void;
  scope: string;
}

function TaskTableRows({
  tasks, selectedTaskId, onSelectTask, onDeleteTask,
}: {
  tasks: TaskData[];
  selectedTaskId: string | null;
  onSelectTask: (id: string) => void;
  onDeleteTask?: (id: string) => void;
}) {
  return (
    <>
      {tasks.map((task) => (
        <tr
          key={task.id}
          onClick={() => onSelectTask(task.id)}
          className={`border-b border-zinc-50 cursor-pointer transition-colors group/row ${
            selectedTaskId === task.id
              ? 'bg-zinc-50'
              : 'hover:bg-zinc-50/50'
          }`}
        >
          <td className="px-5 py-3.5">
            <span className={`text-[13px] font-medium ${task.status === 'done' ? 'text-zinc-400 line-through' : 'text-zinc-800'}`}>
              {task.title}
            </span>
          </td>
          <td className="px-5 py-3.5">
            <span className={`px-2 py-1 rounded-md text-[9px] font-bold uppercase tracking-wider ${STATUS_STYLES[task.status] ?? STATUS_STYLES.todo}`}>
              {task.status}
            </span>
          </td>
          <td className="px-5 py-3.5">
            {task.priority ? (
              <span className={`px-2 py-1 rounded-md text-[9px] font-bold uppercase tracking-wider ${PRIORITY_STYLES[task.priority] ?? PRIORITY_STYLES.low}`}>
                {task.priority}
              </span>
            ) : (
              <span className="text-[10px] text-zinc-300">&mdash;</span>
            )}
          </td>
          <td className="px-5 py-3.5">
            <span className="text-[11px] text-zinc-500">
              {task.origin === 'project' ? task.projectName : 'Global'}
            </span>
          </td>
          <td className="px-5 py-3.5">
            {task.dueDate ? (
              <span className={`text-[11px] font-medium ${getDueDateColor(task.dueDate)}`}>
                {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
            ) : (
              <span className="text-[11px] text-zinc-300">&mdash;</span>
            )}
          </td>
          <td className="px-3 py-3.5 w-10">
            {onDeleteTask && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteTask(task.id);
                }}
                className="w-5 h-5 rounded flex items-center justify-center text-zinc-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover/row:opacity-100 transition-all"
                title="Delete task"
              >
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            )}
          </td>
        </tr>
      ))}
    </>
  );
}

export function TaskTable({ tasks, selectedTaskId, onSelectTask, onDeleteTask, scope }: TaskTableProps) {
  const filteredTasks = tasks.filter(task => {
    if (scope === 'all') return true;
    if (scope === 'global') return task.origin === 'global';
    if (scope === 'projects') return task.origin === 'project';
    return true;
  });

  const globalTasks = filteredTasks.filter(t => t.origin === 'global');
  const projectTasks = filteredTasks.filter(t => t.origin === 'project');

  if (filteredTasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full opacity-40 gap-4">
        <div className="w-1.5 h-1.5 rounded-full bg-slate-900" />
        <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-[0.2em]">No tasks yet</span>
      </div>
    );
  }

  const tableHead = (
    <thead>
      <tr className="border-b border-zinc-100">
        <th className="text-left px-5 py-3 text-[9px] font-bold text-zinc-400 uppercase tracking-[0.15em]">Title</th>
        <th className="text-left px-5 py-3 text-[9px] font-bold text-zinc-400 uppercase tracking-[0.15em]">Status</th>
        <th className="text-left px-5 py-3 text-[9px] font-bold text-zinc-400 uppercase tracking-[0.15em]">Priority</th>
        <th className="text-left px-5 py-3 text-[9px] font-bold text-zinc-400 uppercase tracking-[0.15em]">Origin</th>
        <th className="text-left px-5 py-3 text-[9px] font-bold text-zinc-400 uppercase tracking-[0.15em]">Due</th>
        <th className="w-10" />
      </tr>
    </thead>
  );

  return (
    <div className="space-y-8">
      {/* Global */}
      {globalTasks.length > 0 && (scope === 'all' || scope === 'global') && (
        <div>
          <h2 className="text-[11px] font-bold text-zinc-400 uppercase tracking-[0.2em] mb-3">Global</h2>
          <div className="bg-white rounded-2xl border border-zinc-100 overflow-hidden">
            <table className="w-full">
              {tableHead}
              <tbody>
                <TaskTableRows
                  tasks={globalTasks}
                  selectedTaskId={selectedTaskId}
                  onSelectTask={onSelectTask}
                  onDeleteTask={onDeleteTask}
                />
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Projects */}
      {projectTasks.length > 0 && (scope === 'all' || scope === 'projects') && (
        <div>
          <h2 className="text-[11px] font-bold text-zinc-400 uppercase tracking-[0.2em] mb-3">Projects</h2>
          <div className="bg-white rounded-2xl border border-zinc-100 overflow-hidden">
            <table className="w-full">
              {tableHead}
              <tbody>
                <TaskTableRows
                  tasks={projectTasks}
                  selectedTaskId={selectedTaskId}
                  onSelectTask={onSelectTask}
                  onDeleteTask={onDeleteTask}
                />
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
