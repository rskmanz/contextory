'use client';

import React, { useState } from 'react';
import { AIChatPanel } from '@/components/AIChatPanel';

const MOCK_INBOX_TASKS = [
    { id: 't1', title: 'Brainstorm marketing slogans', status: 'todo', category: 'Creative', origin: 'global' },
    { id: 't2', title: 'Research competitors', status: 'in-progress', category: 'Research', origin: 'global' },
    { id: 't5', title: 'Draft investor deck', status: 'todo', category: 'Finance', origin: 'global' },
];

const MOCK_PROJECT_TASKS_FLAT = [
    // AI Platform Strategy
    { id: 'ap-1', title: 'Auth Service Implementation', status: 'todo', category: 'Development', origin: 'project', projectName: 'AI Platform Strategy' },
    { id: 'ap-2', title: 'Vector indexing benchmark', status: 'in-progress', category: 'Research', origin: 'project', projectName: 'AI Platform Strategy' },

    // Info Dashboard Refactor
    { id: 'id-1', title: 'Bento Grid Board UI', status: 'done', category: 'UI/UX', origin: 'project', projectName: 'Info Dashboard Refactor' },
    { id: 'id-2', title: 'Modular Sidebar Logic', status: 'in-progress', category: 'Architecture', origin: 'project', projectName: 'Info Dashboard Refactor' },

    // Personal Portfolio
    { id: 'pp-1', title: 'Finalize gallery layout', status: 'todo', category: 'Design', origin: 'project', projectName: 'Personal Portfolio' },
    { id: 'pp-2', title: 'Three.js interaction test', status: 'todo', category: 'Frontend', origin: 'project', projectName: 'Personal Portfolio' },

    // Marketing Campaign
    { id: 'mc-1', title: 'Social media asset audit', status: 'in-progress', category: 'Content', origin: 'project', projectName: 'Marketing Campaign' },
];

const ALL_TASKS = [...MOCK_INBOX_TASKS, ...MOCK_PROJECT_TASKS_FLAT];

const STATUS_LABELS: Record<string, string> = { 'todo': 'Todo', 'in-progress': 'Active', 'done': 'Done' };

function TaskCard({ task, isSelected, onSelect }: { task: any, isSelected: boolean, onSelect: () => void }) {
    return (
        <button
            onClick={onSelect}
            className={`text-left p-6 rounded-[2rem] border transition-all relative group flex flex-col justify-between h-[180px] ${isSelected
                ? 'bg-white border-slate-900 shadow-xl -translate-y-1'
                : 'bg-white border-zinc-100 hover:border-slate-200 hover:shadow-md'
                }`}
        >
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <div className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-widest ${task.origin === 'project' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-400'
                        }`}>
                        {task.origin === 'project' ? task.projectName : task.origin}
                    </div>
                    <div className={`w-2 h-2 rounded-full ${task.status === 'done' ? 'bg-zinc-200' : task.status === 'in-progress' ? 'bg-slate-900 animate-pulse' : 'bg-zinc-100'
                        }`} />
                </div>
                <div className={`text-[15px] font-bold leading-tight line-clamp-2 ${task.status === 'done' ? 'text-zinc-300 line-through' : 'text-slate-900'}`}>
                    {task.title}
                </div>
            </div>

            <div className="mt-auto">
                <div className="border-t border-zinc-50 pt-3 flex items-center justify-between">
                    <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-widest truncate max-w-[120px]">{task.category}</span>
                    <span className="text-[9px] text-zinc-300 font-bold uppercase tracking-widest">{STATUS_LABELS[task.status] || task.status}</span>
                </div>
            </div>

            {isSelected && (
                <div className="absolute -right-2 -top-2 w-6 h-6 bg-slate-900 text-white rounded-full flex items-center justify-center shadow-lg transform rotate-12">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 13l4 4L19 7" /></svg>
                </div>
            )}
        </button>
    );
}

export default function TasksPage() {
    const [scope, setScope] = useState<'all' | 'global' | 'projects'>('all');
    const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

    const filteredTasks = ALL_TASKS.filter(task => {
        if (scope === 'all') return true;
        if (scope === 'global') return task.origin === 'global';
        if (scope === 'projects') return task.origin === 'project';
        return true;
    });

    const selectedTask = ALL_TASKS.find(t => t.id === selectedTaskId);

    const totalCount = ALL_TASKS.length;
    const completedCount = ALL_TASKS.filter(t => t.status === 'done').length;
    const activeCount = totalCount - completedCount;
    const globalCount = MOCK_INBOX_TASKS.length;
    const progress = Math.round((completedCount / totalCount) * 100);

    // Grouping logic for the display
    const globalTasks = filteredTasks.filter(t => t.origin === 'global');
    const projectNames = Array.from(new Set(filteredTasks.filter(t => t.origin === 'project').map(t => (t as any).projectName)));

    return (
        <div className="flex h-full bg-white relative overflow-hidden">
            {/* Main Content Area */}
            <div className={`flex-1 flex flex-col min-w-0 bg-white transition-all duration-300 ${selectedTaskId ? 'pr-[400px]' : ''}`}>

                {/* Simple Scope Switcher Header */}
                <div className="px-10 py-6 border-b border-zinc-50 bg-white z-10 sticky top-0">
                    <div className="flex items-center justify-between">
                        <div className="flex bg-slate-50 p-0.5 rounded-xl border border-zinc-100">
                            {(['all', 'global', 'projects'] as const).map((s) => (
                                <button
                                    key={s}
                                    onClick={() => { setScope(s); setSelectedTaskId(null); }}
                                    className={`px-3 py-1 text-[9px] font-bold uppercase tracking-widest rounded-lg transition-all ${scope === s ? 'bg-white text-slate-900 shadow-sm' : 'text-zinc-400 hover:text-zinc-700'
                                        }`}
                                >
                                    {s}
                                </button>
                            ))}
                        </div>

                        <button className="px-5 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-bold uppercase tracking-[0.2em] shadow-lg hover:bg-slate-800 transition-all active:scale-95">
                            + Entry
                        </button>
                    </div>
                </div>

                {/* Categorized Bento Grid Task Board */}
                <div className="flex-1 overflow-y-auto px-10 py-10 bg-zinc-50/20 no-scrollbar">
                    <div className="space-y-16">
                        {/* Global Section */}
                        {globalTasks.length > 0 && (
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 px-2">
                                    <div className="w-1.5 h-6 bg-slate-900 rounded-full" />
                                    <h2 className="text-[13px] font-extrabold text-slate-900 uppercase tracking-[0.2em]">Global Inbox</h2>
                                    <span className="text-[10px] font-bold text-zinc-300 ml-1">{globalTasks.length}</span>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {globalTasks.map((task) => (
                                        <TaskCard
                                            key={task.id}
                                            task={task}
                                            isSelected={selectedTaskId === task.id}
                                            onSelect={() => setSelectedTaskId(task.id)}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Project Sections */}
                        {projectNames.map((projName) => {
                            const projectTasks = filteredTasks.filter(t => (t as any).projectName === projName);
                            if (projectTasks.length === 0) return null;
                            return (
                                <div key={projName as string} className="space-y-6">
                                    <div className="flex items-center gap-3 px-2">
                                        <div className="w-1.5 h-6 bg-slate-900 rounded-full" />
                                        <h2 className="text-[13px] font-extrabold text-slate-900 uppercase tracking-[0.2em]">{projName as string}</h2>
                                        <span className="text-[10px] font-bold text-zinc-300 ml-1">{projectTasks.length}</span>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {projectTasks.map((task) => (
                                            <TaskCard
                                                key={task.id}
                                                task={task}
                                                isSelected={selectedTaskId === task.id}
                                                onSelect={() => setSelectedTaskId(task.id)}
                                            />
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Task Detail Sidebar */}
            <div className={`w-[400px] border-l border-zinc-100 bg-white flex flex-col transition-all duration-300 absolute right-0 top-0 bottom-0 z-30 shadow-[-10px_0_40px_rgba(0,0,0,0.03)] ${selectedTaskId ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0 pointer-events-none'
                }`}>
                {selectedTask && (
                    <>
                        <div className="h-20 px-8 flex items-center justify-between border-b border-zinc-50">
                            <h2 className="text-[12px] font-bold text-slate-900 uppercase tracking-widest">Task Definition</h2>
                            <button
                                onClick={() => setSelectedTaskId(null)}
                                className="p-2 hover:bg-zinc-50 rounded-xl transition-all text-zinc-400"
                            >
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto no-scrollbar">
                            <div className="p-10 space-y-12">
                                <div className="space-y-4">
                                    <div className="text-[9px] font-bold text-zinc-300 uppercase tracking-[0.3em]">Title</div>
                                    <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight leading-close">{selectedTask.title}</h3>
                                </div>

                                <div className="grid grid-cols-2 gap-8">
                                    <div className="space-y-2">
                                        <div className="text-[9px] font-bold text-zinc-300 uppercase tracking-[0.3em]">Origin</div>
                                        <div className={`px-4 py-2 rounded-xl border text-[10px] font-bold uppercase tracking-widest text-center ${selectedTask.origin === 'project' ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-400 border-zinc-100'
                                            }`}>
                                            {(selectedTask as any).projectName || selectedTask.origin}
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="text-[9px] font-bold text-zinc-300 uppercase tracking-[0.3em]">Status</div>
                                        <div className="px-4 py-2 rounded-xl border border-zinc-100 bg-white text-[10px] font-bold uppercase tracking-widest text-zinc-500 text-center">
                                            {selectedTask.status}
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <div className="text-[9px] font-bold text-zinc-300 uppercase tracking-[0.3em]">Workspace Context</div>
                                    <div className="p-6 rounded-3xl bg-zinc-50/50 border border-zinc-50 space-y-4">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[11px] text-zinc-400 font-bold uppercase tracking-tight">Parent Group</span>
                                            <span className="text-[11px] text-slate-900 font-bold">{selectedTask.category}</span>
                                        </div>
                                        <div className="flex items-center justify-between border-t border-zinc-100 pt-4">
                                            <span className="text-[11px] text-zinc-400 font-bold uppercase tracking-tight">Technical ID</span>
                                            <span className="text-[11px] text-zinc-400">REF: {selectedTask.id}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <div className="text-[9px] font-bold text-zinc-300 uppercase tracking-[0.3em]">Implementation Notes</div>
                                    <textarea
                                        className="w-full h-80 p-8 bg-zinc-50/30 border border-zinc-100 rounded-[2.5rem] text-[15px] text-zinc-700 focus:outline-none focus:border-slate-200 transition-all resize-none leading-relaxed"
                                        placeholder="Start describing the execution path..."
                                        defaultValue={`### Execution Path for ${selectedTask.title}\n\n1. Define core requirements\n2. Establish constraints\n3. Execute within ${selectedTask.origin} context.`}
                                    />
                                </div>

                                <div className="pt-6">
                                    <button className="w-full py-5 bg-slate-900 text-white rounded-[2rem] text-[12px] font-bold uppercase tracking-[0.2em] shadow-xl hover:bg-slate-800 transition-all active:scale-[0.98]">
                                        Finalize & Sync
                                    </button>
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Unified AI Chat Panel */}
            <AIChatPanel />
        </div>
    );
}
