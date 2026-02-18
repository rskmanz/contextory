'use client';

import React from 'react';

interface TaskData {
  id: string;
  title: string;
  status: string;
  category: string;
  origin: string;
  projectName: string;
}

interface ProjectTasksTabProps {
  tasks: TaskData[];
  selectedTaskId: string | null;
  onSelectTask: (id: string) => void;
}

const STATUS_COLORS: Record<string, string> = {
  'todo': 'bg-zinc-300',
  'in-progress': 'bg-blue-500',
  'done': 'bg-emerald-500',
};

export function ProjectTasksTab({ tasks, selectedTaskId, onSelectTask }: ProjectTasksTabProps) {
  if (tasks.length === 0) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-[13px] text-zinc-400">No tasks for this project</p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-5 no-scrollbar">
      <div className="space-y-1">
        {tasks.map((task) => (
          <button
            key={task.id}
            onClick={() => onSelectTask(task.id)}
            className={`w-full text-left px-4 py-3 rounded-md border transition-all ${
              selectedTaskId === task.id
                ? 'border-zinc-200 bg-zinc-50'
                : 'border-transparent hover:bg-zinc-50/50'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className={`w-2 h-2 rounded-full shrink-0 ${STATUS_COLORS[task.status] ?? 'bg-zinc-300'}`} />
              <span className="text-[13px] font-medium text-zinc-800 truncate">{task.title}</span>
              <span className="text-[11px] text-zinc-400 capitalize ml-auto shrink-0">{task.status}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
