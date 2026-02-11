'use client';

import React, { useState } from 'react';
import { AIChatPanel } from '@/components/AIChatPanel';

interface ProjectNode {
    id: string;
    name: string;
    type: 'project' | 'task';
    status: 'on-track' | 'at-risk' | 'completed' | 'pending';
    progress: number;
    children?: ProjectNode[];
}

interface FileNode {
    id: string;
    name: string;
    type: 'folder' | 'file';
    origin: 'project';
    projectName?: string;
    children?: FileNode[];
}

const MOCK_PROJECTS: ProjectNode[] = [
    {
        id: 'p1', name: 'AI Platform Strategy', type: 'project', status: 'on-track', progress: 65, children: [
            { id: 't1-1', name: 'Define state schema', type: 'task', status: 'completed', progress: 100 },
            { id: 't1-2', name: 'Implement ReAct loop', type: 'task', status: 'on-track', progress: 45 },
        ],
    },
    {
        id: 'p2', name: 'Info Dashboard Refactor', type: 'project', status: 'on-track', progress: 85, children: [
            { id: 't2-1', name: 'Unified monochrome theme', type: 'task', status: 'completed', progress: 100 },
        ],
    },
];

const PROJECT_TASKS_DATABASE: Record<string, any[]> = {
    'p1': [
        { id: 'db-t1', title: 'API Authentication Layer', status: 'todo', category: 'Security', origin: 'project', projectName: 'AI Platform Strategy' },
        { id: 'db-t2', title: 'Websocket connection test', status: 'in-progress', category: 'Network', origin: 'project', projectName: 'AI Platform Strategy' },
    ],
    'p2': [
        { id: 'db-t4', title: 'Sidebar layout transition', status: 'done', category: 'UI/UX', origin: 'project', projectName: 'Info Dashboard Refactor' },
    ]
};

const PROJECT_KNOWLEDGE_TREES: Record<string, FileNode[]> = {
    'p1': [
        {
            id: 'ap-root', name: 'Architecture', type: 'folder', origin: 'project', projectName: 'AI Platform Strategy', children: [
                { id: 'pf1-1', name: 'Architecture_Phase_1.md', type: 'file', origin: 'project', projectName: 'AI Platform Strategy' },
            ]
        },
    ],
    'p2': [
        {
            id: 'id-root', name: 'Design Specs', type: 'folder', origin: 'project', projectName: 'Info Dashboard Refactor', children: [
                { id: 'pf2-1', name: 'Design_System_Monochrome.md', type: 'file', origin: 'project', projectName: 'Info Dashboard Refactor' },
            ]
        },
    ]
};

function TaskCard({ task, isSelected, onSelect }: { task: any, isSelected: boolean, onSelect: () => void }) {
    return (
        <button
            onClick={onSelect}
            className={`text-left p-6 rounded-[2rem] border transition-all h-[180px] flex flex-col justify-between ${isSelected
                ? 'bg-white border-slate-900 shadow-xl'
                : 'bg-white border-zinc-100 hover:border-slate-200'
                }`}
        >
            <div className="space-y-4">
                <div className="px-2 py-0.5 rounded bg-slate-50 text-[8px] font-black text-slate-400 uppercase tracking-widest w-fit">
                    {task.category}
                </div>
                <div className={`text-[15px] font-bold leading-tight line-clamp-2 ${task.status === 'done' ? 'text-zinc-300' : 'text-slate-900'}`}>
                    {task.title}
                </div>
            </div>
            <div className={`w-1.5 h-1.5 rounded-full ${task.status === 'done' ? 'bg-zinc-200' : 'bg-slate-900'}`} />
        </button>
    );
}

function TreeItem({ node, depth, selectedId, onSelect }: {
    node: FileNode; depth: number; selectedId: string | null;
    onSelect: (node: FileNode) => void;
}) {
    const [expanded, setExpanded] = useState(depth === 0);

    if (node.type === 'folder') {
        return (
            <div className="mb-1">
                <button
                    onClick={() => setExpanded(!expanded)}
                    className="w-full text-left flex items-center gap-2 py-2 hover:bg-zinc-50 rounded transition-colors group text-zinc-500 font-bold"
                    style={{ paddingLeft: `${depth * 14 + 12}px` }}
                >
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className={`text-zinc-300 transition-transform ${expanded ? 'rotate-90' : ''}`}>
                        <polyline points="9 18 15 12 9 6" />
                    </svg>
                    <span className="text-[10px] uppercase tracking-widest">{node.name}</span>
                </button>
                {expanded && node.children?.map((child) => (
                    <TreeItem key={child.id} node={child} depth={depth + 1} selectedId={selectedId} onSelect={onSelect} />
                ))}
            </div>
        );
    }

    return (
        <button
            onClick={() => onSelect(node)}
            className={`w-full text-left flex items-center gap-2 py-2 rounded transition-all group ${selectedId === node.id ? 'bg-slate-100 text-slate-900 shadow-sm border border-zinc-100' : 'text-zinc-500 hover:bg-zinc-50'
                }`}
            style={{ paddingLeft: `${depth * 14 + 28}px` }}
        >
            <span className="text-[12px] truncate">{node.name}</span>
        </button>
    );
}

function ProjectSidebarItem({ node, depth, selectedId, onSelect }: {
    node: ProjectNode; depth: number; selectedId: string | null;
    onSelect: (node: ProjectNode) => void;
}) {
    const [expanded, setExpanded] = useState(true);
    const isSelected = selectedId === node.id;

    return (
        <div className="flex flex-col">
            <button
                onClick={() => {
                    if (node.children) setExpanded(!expanded);
                    onSelect(node);
                }}
                className={`w-full text-left flex items-center gap-3 py-3.5 rounded-xl transition-all ${isSelected ? 'bg-slate-900 text-white shadow-lg' : 'hover:bg-zinc-50 text-zinc-400'
                    }`}
                style={{ paddingLeft: `${depth * 16 + 12}px` }}
            >
                {node.children && (
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className={`${isSelected ? 'text-slate-400' : 'text-zinc-300'} transition-transform ${expanded ? 'rotate-90' : ''}`}>
                        <polyline points="9 18 15 12 9 6" />
                    </svg>
                )}
                <span className="text-[11px] font-black uppercase tracking-[0.3em] truncate">{node.name}</span>
            </button>
            {expanded && node.children?.map((child) => (
                <ProjectSidebarItem key={child.id} node={child} depth={depth + 1} selectedId={selectedId} onSelect={onSelect} />
            ))}
        </div>
    );
}

export default function ProjectsPage() {
    const [selectedNode, setSelectedNode] = useState<ProjectNode | null>(MOCK_PROJECTS[0]);
    const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'knowledge'>('overview');
    const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
    const [selectedFile, setSelectedFile] = useState<FileNode | null>(null);

    const projectTasks = selectedNode ? (PROJECT_TASKS_DATABASE[selectedNode.id] || []) : [];
    const knowledgeTree = selectedNode ? (PROJECT_KNOWLEDGE_TREES[selectedNode.id] || []) : [];
    const selectedTask = projectTasks.find(t => t.id === selectedTaskId);

    return (
        <div className="flex h-full bg-white overflow-hidden">
            {/* Column 1: Project Explorer (Minimal labels only) */}
            <div className="w-64 border-r border-zinc-100 bg-white flex flex-col z-30">
                <div className="h-16 border-b border-zinc-50 bg-white shrink-0" />
                <div className="flex-1 overflow-y-auto py-8 px-4 no-scrollbar space-y-1">
                    <div className="px-4 mb-4">
                        <span className="text-[9px] font-black text-zinc-300 uppercase tracking-[0.2em]">Projects</span>
                    </div>
                    {MOCK_PROJECTS.map((project) => (
                        <ProjectSidebarItem
                            key={project.id}
                            node={project}
                            depth={0}
                            selectedId={selectedNode?.id || null}
                            onSelect={(node) => { setSelectedNode(node); setSelectedTaskId(null); setSelectedFile(null); }}
                        />
                    ))}
                </div>
            </div>

            {/* Column 2 (Dynamic): Sub-Explorer */}
            {activeTab === 'knowledge' && (
                <div className="w-64 border-r border-zinc-100 flex flex-col bg-white z-20">
                    <div className="h-16 border-b border-zinc-50" />
                    <div className="flex-1 overflow-y-auto py-8 px-4 no-scrollbar underline-none">
                        {knowledgeTree.map((node) => (
                            <TreeItem
                                key={node.id}
                                node={node}
                                depth={0}
                                selectedId={selectedFile?.id || null}
                                onSelect={(n) => setSelectedFile(n)}
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* Column 3: Main Content Workspace */}
            <div className="flex-1 flex flex-col bg-white overflow-hidden relative min-w-0">
                {selectedNode && (
                    <>
                        <div className="h-16 px-10 flex items-center justify-between border-b border-zinc-50 bg-white sticky top-0 z-10 shrink-0">
                            <div className="flex items-center gap-12">
                                <span className="text-[10px] font-black text-slate-900 uppercase tracking-[0.4em]">{selectedNode.name}</span>
                                <div className="flex items-center gap-8 border-l border-zinc-50 pl-10">
                                    {['overview', 'tasks', 'knowledge'].map((tab) => (
                                        <button
                                            key={tab}
                                            onClick={() => setActiveTab(tab as any)}
                                            className={`text-[10px] font-black uppercase tracking-[0.3em] pb-1 transition-all border-b-2 ${activeTab === tab ? 'text-slate-900 border-slate-900' : 'text-zinc-300 border-transparent hover:text-zinc-500'}`}
                                        >
                                            {tab}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="flex-1 overflow-hidden relative">
                            {activeTab === 'overview' && (
                                <div className="h-full overflow-y-auto p-16 space-y-24 no-scrollbar">
                                    <div className="grid grid-cols-2 gap-10 max-w-2xl">
                                        {[
                                            { label: 'Health', val: selectedNode.status.toUpperCase() },
                                            { label: 'Milestones', val: selectedNode.children?.length || 0 }
                                        ].map((stat, i) => (
                                            <div key={i} className="bg-white border-b border-zinc-50 pb-6">
                                                <div className="text-[9px] text-zinc-300 font-black uppercase tracking-[0.3em] mb-2">{stat.label}</div>
                                                <div className="text-xl font-bold text-slate-900 tracking-tighter">{stat.val}</div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="w-1 h-1 rounded-full bg-slate-900" />
                                </div>
                            )}

                            {activeTab === 'tasks' && (
                                <div className="h-full overflow-y-auto p-16 bg-white no-scrollbar">
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-8">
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
                            )}

                            {activeTab === 'knowledge' && (
                                <div className="h-full flex flex-col bg-white overflow-y-auto no-scrollbar">
                                    {selectedFile ? (
                                        <div className="p-16 space-y-12 max-w-2xl mx-auto w-full">
                                            <input className="w-full text-4xl font-extrabold text-slate-900 focus:outline-none" defaultValue={selectedFile.name.replace('.md', '')} />
                                            <div className="border-t border-zinc-50 pt-12">
                                                <textarea className="w-full h-96 text-[16px] text-slate-600 focus:outline-none resize-none bg-transparent" defaultValue={`# ${selectedFile.name}\n\nProject documentation for ${selectedNode.name}.`} />
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex-1 flex items-center justify-center opacity-10">
                                            <div className="w-1 h-1 rounded-full bg-slate-900 animate-pulse" />
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>

            {/* Column 4: Unified AI Chat */}
            <AIChatPanel />
        </div>
    );
}
