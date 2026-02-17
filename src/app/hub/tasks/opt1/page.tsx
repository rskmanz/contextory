'use client';

import React from 'react';
import { TasksOptionLayout } from '@/components/hub/tasks/TasksOptionLayout';

// Mock Tasks
const TASKS = [
  { id: 't1', title: 'Design System Update', status: 'In Progress', start: 1, duration: 4, team: 'Design' },
  { id: 't2', title: 'API Integration', status: 'Todo', start: 3, duration: 3, team: 'Dev' },
  { id: 't3', title: 'User Testing', status: 'Todo', start: 5, duration: 2, team: 'Product' },
  { id: 't4', title: 'Marketing Launch', status: 'Blocked', start: 6, duration: 4, team: 'Marketing' },
];

export default function TasksOption1Page() {
  return (
    <TasksOptionLayout 
      title="Visual Board" 
      subtitle="Theme 1: Visual & Engineering-Focused"
    >
      <div className="h-full bg-zinc-50 p-8 flex flex-col">
         {/* Visual Timeline / Gantt Concept */}
         <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-zinc-800">Product Roadmap</h2>
            <div className="flex gap-2">
                <button className="px-3 py-1.5 bg-white border border-zinc-200 rounded-md text-xs font-bold text-zinc-600 shadow-sm">Filter</button>
                <button className="px-3 py-1.5 bg-zinc-900 rounded-md text-xs font-bold text-white shadow-sm">+ New Task</button>
            </div>
         </div>

         <div className="flex-1 bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden flex flex-col">
            {/* Timeline Header */}
            <div className="h-10 border-b border-zinc-100 flex items-center bg-zinc-50/50">
               <div className="w-48 px-4 text-xs font-bold text-zinc-400 uppercase tracking-wider border-r border-zinc-100 h-full flex items-center">Task Name</div>
               <div className="flex-1 flex h-full">
                  {[...Array(10)].map((_, i) => (
                      <div key={i} className="flex-1 border-r border-zinc-100 flex items-center justify-center text-[10px] text-zinc-400 font-medium">
                         Week {i+1}
                      </div>
                  ))}
               </div>
            </div>

            {/* Timeline Body */}
            <div className="flex-1 overflow-y-auto">
               {TASKS.map(task => (
                   <div key={task.id} className="h-12 border-b border-zinc-50 flex items-center hover:bg-zinc-50 transition-colors group">
                       <div className="w-48 px-4 border-r border-zinc-50 h-full flex items-center justify-between">
                          <span className="text-xs font-semibold text-zinc-700">{task.title}</span>
                          <span className={`w-2 h-2 rounded-full ${task.status === 'In Progress' ? 'bg-indigo-400' : task.status === 'Blocked' ? 'bg-red-400' : 'bg-zinc-200'}`} />
                       </div>
                       <div className="flex-1 h-full relative">
                          {/* Grid Lines */}
                          <div className="absolute inset-0 flex">
                             {[...Array(10)].map((_, i) => (
                                <div key={i} className="flex-1 border-r border-zinc-50/50" />
                             ))}
                          </div>
                          {/* Task Bar */}
                          <div 
                             className={`absolute top-2.5 bottom-2.5 rounded-md shadow-sm flex items-center px-3 text-[10px] font-bold text-white transition-all hover:scale-[1.02] cursor-pointer ${
                                task.team === 'Design' ? 'bg-purple-500' :
                                task.team === 'Dev' ? 'bg-blue-500' :
                                task.team === 'Marketing' ? 'bg-pink-500' : 'bg-emerald-500' 
                             }`}
                             style={{
                                left: `${(task.start - 0.5) * 10}%`,
                                width: `${task.duration * 10}%`
                             }}
                          >
                             {task.title}
                          </div>
                       </div>
                   </div>
               ))}
               
               {/* New Task Ghost */}
                <div className="h-12 border-b border-zinc-50 flex items-center opacity-40 hover:opacity-100 transition-opacity cursor-pointer group">
                   <div className="w-48 px-4 border-r border-zinc-50 h-full flex items-center">
                      <span className="text-xs font-medium text-zinc-400 group-hover:text-zinc-600">+ Add Task</span>
                   </div>
                   <div className="flex-1 h-full bg-zinc-50/30" />
                </div>
            </div>
         </div>
      </div>
    </TasksOptionLayout>
  );
}
