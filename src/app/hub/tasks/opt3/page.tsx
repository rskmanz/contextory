'use client';

import React, { useState } from 'react';
import { TasksOptionLayout } from '@/components/hub/tasks/TasksOptionLayout';
import { LinearIcons } from '@/components/hub/LinearIcons';

interface Task {
    id: string;
    identifier: string;
    title: string;
    status: 'Backlog' | 'Todo' | 'In Progress' | 'Done';
    priority: 'No Priority' | 'Medium' | 'High' | 'Urgent';
    assignee?: string;
    created: string;
}

const MOCK_TASKS: Task[] = [
    { id: '1', identifier: 'HUB-124', title: 'Refine Linear-style CSS variables', status: 'In Progress', priority: 'High', assignee: 'Alex', created: '2h' },
    { id: '2', identifier: 'HUB-123', title: 'Implement keyboard navigation shortcuts', status: 'In Progress', priority: 'Medium', assignee: 'Sam', created: '4h' },
    { id: '3', identifier: 'HUB-122', title: 'Design system audit for dark mode', status: 'Todo', priority: 'Urgent', assignee: 'Alex', created: '1d' },
    { id: '4', identifier: 'HUB-121', title: 'Fix hydration error on sidebar', status: 'Backlog', priority: 'No Priority', created: '3d' },
    { id: '5', identifier: 'HUB-119', title: 'Update task sorting logic', status: 'Done', priority: 'Medium', assignee: 'Jordan', created: '5d' },
    { id: '6', identifier: 'HUB-118', title: 'Prepare Q3 roadmap slides', status: 'Done', priority: 'High', assignee: 'Sam', created: '1w' },
    { id: '7', identifier: 'HUB-115', title: 'Research new graph library', status: 'Backlog', priority: 'No Priority', created: '1w' },
    { id: '8', identifier: 'HUB-102', title: 'Initial improved layout draft', status: 'Done', priority: 'Medium', assignee: 'Alex', created: '2w' },
];

export default function TasksOption3Page() {
    const [selectedId, setSelectedId] = useState<string | null>(null);

    // Group by status order
    const groupedTasks = {
        'In Progress': MOCK_TASKS.filter(t => t.status === 'In Progress'),
        'Todo': MOCK_TASKS.filter(t => t.status === 'Todo'),
        'Backlog': MOCK_TASKS.filter(t => t.status === 'Backlog'),
        'Done': MOCK_TASKS.filter(t => t.status === 'Done'),
    };

    return (
        <TasksOptionLayout
            title="Issue Tracking"
            subtitle="Theme 3: Linear-Style (Light)"
        >
            <div className="h-full bg-white text-zinc-900 flex flex-col font-sans selection:bg-[#5E6AD2]/20 selection:text-[#5E6AD2]">

                {/* Linear Toolbar (Light) */}
                <div className="h-12 border-b border-zinc-100 flex items-center justify-between px-5 shrink-0 bg-white">
                    <div className="flex items-center gap-3">
                        <button className="flex items-center gap-2 px-2 py-1 hover:bg-zinc-50 rounded text-xs font-medium text-zinc-500 transition-colors">
                            <LinearIcons.Filter />
                            <span>Filter</span>
                        </button>
                        <div className="w-px h-4 bg-zinc-100" />
                        <button className="flex items-center gap-2 px-2 py-1 hover:bg-zinc-50 rounded text-xs font-medium text-zinc-500 transition-colors">
                            <LinearIcons.View />
                            <span>Display</span>
                        </button>
                    </div>
                    <div>
                        <button className="flex items-center gap-2 px-3 py-1.5 bg-[#5E6AD2] hover:bg-[#4C56B2] text-white rounded-[4px] text-xs font-semibold shadow-sm transition-colors border border-transparent shadow-[#5E6AD2]/20">
                            <span>New Issue</span>
                        </button>
                    </div>
                </div>

                {/* Content Area */}
                <div className="flex-1 overflow-y-auto p-6">
                    <div className="max-w-[1200px] mx-auto pb-20">

                        {Object.entries(groupedTasks).map(([status, tasks]) => {
                            if (tasks.length === 0) return null;
                            return (
                                <div key={status} className="mb-8">
                                    <div className="flex items-center gap-2 mb-2 px-3 group">
                                        {status === 'In Progress' && <LinearIcons.Status status="In Progress" />}
                                        {status === 'Todo' && <LinearIcons.Status status="Todo" />}
                                        {status === 'Backlog' && <LinearIcons.Status status="Backlog" />}
                                        {status === 'Done' && <LinearIcons.Status status="Done" />}
                                        <h3 className="text-sm font-semibold text-zinc-800">{status}</h3>
                                        <span className="text-xs text-zinc-400 font-medium">{tasks.length}</span>
                                        <div className="flex-1 border-b border-zinc-100 ml-2"></div>
                                    </div>

                                    <div className="space-y-[1px]">
                                        {tasks.map(task => (
                                            <div
                                                key={task.id}
                                                onClick={() => setSelectedId(task.id)}
                                                className={`
                                  group relative flex items-center h-[34px] px-3 rounded-[4px] cursor-pointer text-[13px]
                                  transition-colors hover:bg-zinc-50
                                  ${selectedId === task.id ? 'bg-zinc-50' : 'bg-transparent'}
                               `}
                                            >
                                                {/* Checkbox / Identifier */}
                                                <div className="w-24 shrink-0 flex items-center gap-3 text-zinc-400 font-mono text-[11px] opacity-80 group-hover:opacity-100">
                                                    <div className="w-3.5 h-3.5 border border-zinc-300 rounded-[3px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center bg-white">
                                                        {/* Checkmark placeholder */}
                                                    </div>
                                                    <span className="group-hover:translate-x-0 transition-transform">{task.identifier}</span>
                                                </div>

                                                <div className="w-8 flex items-center justify-center">
                                                    <LinearIcons.Priority priority={task.priority} />
                                                </div>

                                                {/* Title */}
                                                <div className="flex-1 font-medium text-zinc-700 truncate pr-4">
                                                    {task.title}
                                                </div>

                                                {/* Assignee & Date */}
                                                <div className="flex items-center gap-6">
                                                    {task.assignee && (
                                                        <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <div className="w-4 h-4 rounded-full bg-[#5E6AD2] text-[9px] flex items-center justify-center text-white font-bold border border-white shadow-sm">
                                                                {task.assignee[0]}
                                                            </div>
                                                            <span className="text-[11px] text-zinc-500">{task.assignee}</span>
                                                        </div>
                                                    )}
                                                    <div className="w-12 text-right text-[11px] text-zinc-400 font-mono">
                                                        {task.created}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}

                    </div>
                </div>
            </div>
        </TasksOptionLayout>
    );
}
