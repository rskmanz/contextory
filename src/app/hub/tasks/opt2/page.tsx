'use client';

import React, { useState } from 'react';
import { TasksOptionLayout } from '@/components/hub/tasks/TasksOptionLayout';

export default function TasksOption2Page() {
  const [tasks, setTasks] = useState([
      { id: '1', text: 'Review Q3 Design System Updates', done: false },
      { id: '2', text: 'Sync with Engineering on API contract', done: true },
      { id: '3', text: 'Draft customer feedback survey', done: false },
  ]);

  const toggle = (id: string) => {
      setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  return (
    <TasksOptionLayout 
      title="Text List" 
      subtitle="Theme 2: Document & Reading-Focused"
    >
      <div className="h-full bg-[#FAFAFA] flex justify-center overflow-y-auto">
         <div className="w-full max-w-3xl bg-white min-h-full shadow-[0_0_40px_rgba(0,0,0,0.03)] border-x border-zinc-100 p-16">
             <h1 className="text-3xl font-serif font-bold text-zinc-900 mb-2">Product Tasks</h1>
             <p className="text-zinc-400 font-serif italic mb-12">Things we need to ship this week.</p>

             <div className="space-y-1">
                 {/* Todo Items */}
                 {tasks.map(task => (
                    <div key={task.id} className="group flex items-start gap-4 py-2 hover:bg-zinc-50 -mx-4 px-4 rounded-lg transition-colors">
                        <button 
                            onClick={() => toggle(task.id)}
                            className={`mt-1 w-5 h-5 rounded border flex items-center justify-center transition-all ${task.done ? 'bg-zinc-800 border-zinc-800 text-white' : 'bg-transparent border-zinc-300 hover:border-zinc-400 text-transparent'}`}
                        >
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M20 6L9 17l-5-5"/></svg>
                        </button>
                        <div className="flex-1">
                            <p className={`text-lg font-serif leading-relaxed transition-all ${task.done ? 'text-zinc-300 line-through decoration-zinc-200' : 'text-zinc-800'}`}>
                                {task.text}
                            </p>
                            {/* Hidden Details */}
                             {!task.done && (
                                <div className="hidden group-hover:block mt-2 pl-1">
                                    <span className="text-xs font-sans font-bold text-zinc-400 uppercase tracking-wider bg-zinc-100 px-1.5 py-0.5 rounded mr-2">High Priority</span>
                                    <span className="text-xs font-sans text-zinc-400">Due Tomorrow</span>
                                </div>
                             )}
                        </div>
                    </div>
                 ))}

                 {/* New Item Input */}
                 <div className="flex items-start gap-4 py-2 -mx-4 px-4 opacity-60 hover:opacity-100 transition-opacity">
                      <div className="mt-1 w-5 h-5 rounded border border-dashed border-zinc-300 flex items-center justify-center">
                          <span className="text-zinc-400 text-sm mb-0.5">+</span>
                      </div>
                      <input 
                        type="text" 
                        placeholder="Type a new task..." 
                        className="flex-1 text-lg font-serif bg-transparent border-none outline-none placeholder-zinc-300 text-zinc-800"
                      />
                 </div>
             </div>
         </div>
      </div>
    </TasksOptionLayout>
  );
}
