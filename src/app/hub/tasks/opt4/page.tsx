'use client';

import React, { useState, useMemo } from 'react';
import { TasksOptionLayout } from '@/components/hub/tasks/TasksOptionLayout';
import { LinearIcons } from '@/components/hub/LinearIcons';
import { useStore } from '@/lib/store';
import { useHubObjects } from '@/lib/use-hub-objects';
import type { ObjectItem } from '@/types';

export default function TasksOption4Page() {
    const { tasksObjectId, isReady } = useHubObjects();
    const items = useStore((s) => s.items);
    const addItem = useStore((s) => s.addItem);
    const updateItem = useStore((s) => s.updateItem);
    const deleteItem = useStore((s) => s.deleteItem);

    const [view, setView] = useState<'board' | 'list'>('board');

    // Real Data
    const tasks = useMemo(
        () => items.filter((i: ObjectItem) => i.objectId === tasksObjectId),
        [items, tasksObjectId]
    );

    const handleAddTask = async (status = 'Todo') => {
        if (!tasksObjectId) return;
        await addItem({
            objectId: tasksObjectId,
            name: 'New Task',
            projectId: null,
            fieldValues: { status, priority: 'Medium' },
        });
    };

    const handeMoveTask = async (taskId: string, newStatus: string) => {
        await updateItem(taskId, { fieldValues: { ...tasks.find(t => t.id === taskId)?.fieldValues, status: newStatus } });
    };

    if (!isReady) return <div>Loading...</div>;

    return (
        <TasksOptionLayout
            title="Tasks (Refined)"
            subtitle="Theme 4: Connected (Real Data)"
        >
            <div className="h-full bg-zinc-50 flex flex-col font-sans">
                {/* Toolbar */}
                <div className="px-8 py-5 flex items-center justify-between">
                    <div className="flex items-center gap-4 bg-white p-1 rounded-lg border border-zinc-200 shadow-sm">
                        <button
                            onClick={() => setView('board')}
                            className={`px-3 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-colors ${view === 'board' ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-500 hover:text-zinc-700'}`}
                        >
                            Board
                        </button>
                        <button
                            onClick={() => setView('list')}
                            className={`px-3 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-colors ${view === 'list' ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-500 hover:text-zinc-700'}`}
                        >
                            List
                        </button>
                    </div>

                    <div className="flex gap-3">
                        <span className="text-xs font-medium text-zinc-400 self-center mr-2">{tasks.length} tasks</span>
                        <button
                            onClick={() => handleAddTask('Todo')}
                            className="px-4 py-2 bg-zinc-900 text-white border border-black rounded-lg text-xs font-bold uppercase tracking-wide shadow-sm hover:bg-zinc-800 transition-all shadow-zinc-900/10"
                        >
                            + New Task
                        </button>
                    </div>
                </div>

                {/* Content Area */}
                <div className="flex-1 overflow-x-auto px-8 pb-8">
                    {view === 'board' ? (
                        <div className="flex h-full gap-6">
                            {['Todo', 'In Progress', 'Done'].map(status => (
                                <div key={status} className="w-80 flex flex-col h-full bg-white/50 rounded-xl border border-zinc-200/60 p-3">
                                    <div className="flex items-center justify-between px-2 mb-3">
                                        <div className="flex items-center gap-2">
                                            <span className={`w-2 h-2 rounded-full ${status === 'In Progress' ? 'bg-amber-400' : status === 'Done' ? 'bg-emerald-400' : 'bg-zinc-300'}`} />
                                            <span className="text-sm font-bold text-zinc-700">{status}</span>
                                        </div>
                                        <span className="text-xs font-medium text-zinc-400 bg-zinc-100 px-2 py-0.5 rounded-full">
                                            {tasks.filter(t => t.fieldValues?.status === status).length}
                                        </span>
                                    </div>

                                    <div className="space-y-3 overflow-y-auto pr-1">
                                        {tasks.filter(t => t.fieldValues?.status === status).map(task => (
                                            <div
                                                key={task.id}
                                                className="bg-white p-4 rounded-xl border border-zinc-100 shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.04)] hover:border-zinc-200 transition-all cursor-pointer group"
                                            >
                                                <div className="flex justify-between items-start mb-2">
                                                    <span className="text-[10px] font-bold text-zinc-400 bg-zinc-50 px-1.5 py-0.5 rounded border border-zinc-100 uppercase tracking-wider">Task</span>
                                                    <div className='flex gap-1'>
                                                        {/* Simple Status Mover for Demo */}
                                                        {status !== 'Todo' && <button onClick={(e) => { e.stopPropagation(); handeMoveTask(task.id, 'Todo'); }} className="text-[10px] text-zinc-300 hover:text-zinc-500">←</button>}
                                                        {status !== 'Done' && <button onClick={(e) => { e.stopPropagation(); handeMoveTask(task.id, status === 'Todo' ? 'In Progress' : 'Done'); }} className="text-[10px] text-zinc-300 hover:text-zinc-500">→</button>}
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); deleteItem(task.id); }}
                                                            className="text-[10px] text-zinc-300 hover:text-red-500 ml-1"
                                                        >
                                                            ✕
                                                        </button>
                                                    </div>
                                                </div>
                                                <h4
                                                    className="text-sm font-semibold text-zinc-800 mb-3 leading-snug outline-none focus:bg-zinc-50 rounded px-1 -ml-1 transition-colors"
                                                    contentEditable
                                                    suppressContentEditableWarning
                                                    onBlur={(e) => updateItem(task.id, { name: e.currentTarget.textContent || 'Untitled' })}
                                                >
                                                    {task.name}
                                                </h4>
                                                <div className="flex items-center justify-between border-t border-zinc-50 pt-3 mt-1">
                                                    <div className="flex items-center gap-2">
                                                        <LinearIcons.Priority priority={task.fieldValues?.priority as string || 'Medium'} />
                                                        <span className="text-[10px] font-medium text-zinc-400">{task.fieldValues?.priority || 'Medium'}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}

                                        <button
                                            onClick={() => handleAddTask(status)}
                                            className="w-full py-2 text-xs font-bold text-zinc-400 border border-dashed border-zinc-200 rounded-lg hover:border-zinc-300 hover:text-zinc-600 transition-colors"
                                        >
                                            + Add
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
                            {tasks.map((task) => (
                                <div key={task.id} className="flex items-center p-4 border-b border-zinc-50 hover:bg-zinc-50/50 transition-colors group">
                                    <div className="w-8">
                                        <div className={`w-4 h-4 border rounded-md ${task.fieldValues?.status === 'Done' ? 'bg-emerald-400 border-emerald-500' : 'border-zinc-300'}`} />
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="text-sm font-semibold text-zinc-800">{task.name}</h4>
                                        <span className="text-[11px] text-zinc-400">{(task.fieldValues?.status as string)}</span>
                                    </div>
                                    <div className="flex items-center gap-6 pr-4">
                                        <LinearIcons.Priority priority={task.fieldValues?.priority as string || 'Medium'} />
                                        <button onClick={() => deleteItem(task.id)} className="text-zinc-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all">✕</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </TasksOptionLayout>
    );
}
