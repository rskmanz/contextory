'use client';

import React, { useState } from 'react';
import { AIChatPanel } from '@/components/AIChatPanel';
import { HubCard, HubScopeSwitcher } from '@/components/hub';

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

const SCOPE_OPTIONS = ['all', 'global', 'projects'] as const;

export default function TasksPage() {
    const [scope, setScope] = useState<string>('all');
    const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

    const filteredTasks = ALL_TASKS.filter(task => {
        if (scope === 'all') return true;
        if (scope === 'global') return task.origin === 'global';
        if (scope === 'projects') return task.origin === 'project';
        return true;
    });

    const selectedTask = ALL_TASKS.find(t => t.id === selectedTaskId);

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
                        <HubScopeSwitcher
                            scope={scope}
                            options={[...SCOPE_OPTIONS]}
                            onScopeChange={(s) => { setScope(s); setSelectedTaskId(null); }}
                        />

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
                                        <HubCard
                                            key={task.id}
                                            title={task.title}
                                            status={task.status}
                                            statusLabel={STATUS_LABELS[task.status] || task.status}
                                            category={task.category}
                                            origin={task.origin}
                                            isSelected={selectedTaskId === task.id}
                                            onClick={() => setSelectedTaskId(task.id)}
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
                                            <HubCard
                                                key={task.id}
                                                title={task.title}
                                                status={task.status}
                                                statusLabel={STATUS_LABELS[task.status] || task.status}
                                                category={task.category}
                                                origin={task.origin}
                                                projectName={(task as any).projectName}
                                                isSelected={selectedTaskId === task.id}
                                                onClick={() => setSelectedTaskId(task.id)}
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
