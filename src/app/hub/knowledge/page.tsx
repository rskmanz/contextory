'use client';

import React, { useState } from 'react';
import { AIChatPanel } from '@/components/AIChatPanel';

interface FileNode {
    id: string;
    name: string;
    type: 'folder' | 'file';
    origin: 'global' | 'project';
    projectName?: string;
    children?: FileNode[];
}

const DATA_TREES: Record<string, FileNode[]> = {
    'global': [
        {
            id: 'g1', name: 'General Ideas', type: 'folder', origin: 'global', children: [
                { id: 'f1-1', name: 'App_Concepts.md', type: 'file', origin: 'global' },
                { id: 'f1-2', name: 'Market_Trends.md', type: 'file', origin: 'global' },
            ]
        },
        {
            id: 'g2', name: 'Personal Memos', type: 'folder', origin: 'global', children: [
                { id: 'f2-1', name: 'Morning_Reflection.md', type: 'file', origin: 'global' },
            ]
        },
    ],
    'ap': [
        {
            id: 'ap-root', name: 'Architecture', type: 'folder', origin: 'project', projectName: 'AI Platform Strategy', children: [
                { id: 'pf1-1', name: 'Architecture_Phase_1.md', type: 'file', origin: 'project', projectName: 'AI Platform Strategy' },
                { id: 'pf1-2', name: 'Vector_DB_Schema.md', type: 'file', origin: 'project', projectName: 'AI Platform Strategy' },
            ]
        },
    ],
    'id': [
        {
            id: 'id-root', name: 'Design Specs', type: 'folder', origin: 'project', projectName: 'Info Dashboard Refactor', children: [
                { id: 'pf2-1', name: 'Design_System_Monochrome.md', type: 'file', origin: 'project', projectName: 'Info Dashboard Refactor' },
            ]
        },
    ],
};

const PROJECTS = [
    { id: 'ap', name: 'AI Platform Strategy' },
    { id: 'id', name: 'Info Dashboard Refactor' },
];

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
                    <span className="text-[10px] uppercase tracking-[0.2em]">{node.name}</span>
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
            className={`w-full text-left flex items-center gap-2 py-2.5 rounded transition-all group ${selectedId === node.id ? 'bg-slate-100 text-slate-900 border border-zinc-100 shadow-sm' : 'text-zinc-500 hover:bg-zinc-50'
                }`}
            style={{ paddingLeft: `${depth * 14 + 28}px` }}
        >
            <div className="w-1 h-1 rounded-full bg-slate-300 group-hover:bg-slate-900 shrink-0" />
            <span className="text-[12px] font-medium truncate flex-1 min-w-0">{node.name}</span>
        </button>
    );
}

export default function KnowledgePage() {
    const [selectedContext, setSelectedContext] = useState<string>('global');
    const [selectedFile, setSelectedFile] = useState<FileNode | null>(null);

    const activeTree = DATA_TREES[selectedContext] || [];

    return (
        <div className="flex h-full bg-white overflow-hidden">
            {/* Column 1: Primary Context SIDEBAR (Minimal labels only) */}
            <div className="w-64 border-r border-zinc-100 flex flex-col bg-white z-20">
                <div className="h-16 px-8 flex items-center border-b border-zinc-50" />

                <div className="flex-1 overflow-y-auto pt-8 px-4 no-scrollbar space-y-1">
                    <button
                        onClick={() => { setSelectedContext('global'); setSelectedFile(null); }}
                        className={`w-full text-left px-4 py-3.5 rounded-xl transition-all ${selectedContext === 'global' ? 'bg-slate-900 text-white shadow-lg' : 'text-zinc-400 hover:text-zinc-900 hover:bg-zinc-50'
                            }`}
                    >
                        <span className="text-[11px] font-black uppercase tracking-[0.3em]">Global</span>
                    </button>

                    <div className="h-px bg-zinc-50 my-6 mx-4" />

                    <div className="px-4 mb-4">
                        <span className="text-[9px] font-black text-zinc-300 uppercase tracking-[0.2em]">Projects</span>
                    </div>

                    {/* Project Triggers */}
                    {PROJECTS.map(p => (
                        <button
                            key={p.id}
                            onClick={() => { setSelectedContext(p.id); setSelectedFile(null); }}
                            className={`w-full text-left px-4 py-3.5 rounded-xl transition-all ${selectedContext === p.id ? 'bg-slate-900 text-white shadow-lg' : 'text-zinc-400 hover:text-zinc-900 hover:bg-zinc-50'
                                }`}
                        >
                            <span className="text-[11px] font-black uppercase tracking-[0.3em] truncate block">{p.name}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Column 2: Secondary Explorer (The File Tree) */}
            <div className="w-64 border-r border-zinc-100 flex flex-col bg-white z-10">
                <div className="h-16 px-8 flex items-center border-b border-zinc-50" />
                <div className="flex-1 overflow-y-auto py-8 px-4 no-scrollbar">
                    {activeTree.map((node) => (
                        <TreeItem
                            key={node.id}
                            node={node}
                            depth={0}
                            selectedId={selectedFile?.id || null}
                            onSelect={(node) => setSelectedFile(node)}
                        />
                    ))}
                    {activeTree.length === 0 && (
                        <div className="py-10 text-center text-[10px] text-zinc-300 font-bold uppercase tracking-widest opacity-50 px-4">
                            Empty Context
                        </div>
                    )}
                </div>
            </div>

            {/* Column 3: Main Workspace Content */}
            <div className="flex-1 flex flex-col bg-white overflow-hidden relative min-w-0">
                <div className="h-16 px-10 flex items-center justify-between border-b border-zinc-50 bg-white sticky top-0 z-10 shrink-0">
                    {selectedFile && (
                        <div className="flex items-center gap-6">
                            <span className="text-[10px] text-zinc-300 uppercase font-black tracking-[0.3em]">
                                {selectedFile.projectName || 'Global'}
                            </span>
                        </div>
                    )}
                    <div className="flex-1" />
                    {selectedFile && (
                        <button className="px-5 py-2 bg-slate-900 text-white text-[10px] font-bold rounded-xl hover:bg-slate-800 transition-all uppercase tracking-[0.2em] shadow-lg active:scale-95">
                            Commit
                        </button>
                    )}
                </div>

                <div className="flex-1 overflow-hidden relative">
                    {selectedFile ? (
                        <div className="h-full flex flex-col bg-white p-16 overflow-y-auto no-scrollbar">
                            <div className="max-w-2xl mx-auto w-full space-y-12">
                                <input
                                    className="w-full text-4xl font-extrabold text-slate-900 focus:outline-none placeholder-zinc-100 tracking-tighter"
                                    defaultValue={selectedFile.name.replace('.md', '')}
                                />
                                <div className="border-t border-zinc-50 pt-12">
                                    <textarea
                                        className="w-full h-[600px] text-[16px] text-slate-600 focus:outline-none resize-none bg-transparent font-sans leading-relaxed placeholder-zinc-200"
                                        defaultValue={`# ${selectedFile.name}\n\nStrategic intelligence asset for ${selectedFile.projectName || 'Global Archive'}. Documenting execution parameters and architectural constraints.`}
                                    />
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="h-full flex items-center justify-center opacity-10">
                            <div className="w-1.5 h-1.5 rounded-full bg-slate-900 animate-pulse" />
                        </div>
                    )}
                </div>
            </div>

            {/* Column 4: Unified AI Chat */}
            <AIChatPanel />
        </div>
    );
}
