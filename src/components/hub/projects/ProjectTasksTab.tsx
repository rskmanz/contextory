'use client';

import React from 'react';
import { HubCard } from '../HubCard';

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

export function ProjectTasksTab({ tasks, selectedTaskId, onSelectTask }: ProjectTasksTabProps) {
  if (tasks.length === 0) {
    return (
      <div className="h-full overflow-y-auto p-16 bg-white no-scrollbar">
        <div className="flex flex-col items-center justify-center h-full opacity-40 gap-4">
          <div className="w-1.5 h-1.5 rounded-full bg-slate-900" />
          <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-[0.2em]">No tasks for this project</span>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-16 bg-white no-scrollbar">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-8">
        {tasks.map((task) => (
          <HubCard
            key={task.id}
            title={task.title}
            status={task.status}
            category={task.category}
            origin={task.origin}
            projectName={task.projectName}
            isSelected={selectedTaskId === task.id}
            onClick={() => onSelectTask(task.id)}
          />
        ))}
      </div>
    </div>
  );
}
