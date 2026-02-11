'use client';

import React, { useState } from 'react';
import { AIChatPanel } from '@/components/AIChatPanel';
import { HubSidebar, HubTreeView } from '@/components/hub';
import type { FileNode } from '@/components/hub';

interface KnowledgeFileNode extends FileNode {
    origin: 'global' | 'project';
    projectName?: string;
}

const DATA_TREES: Record<string, KnowledgeFileNode[]> = {
    'global': [
        {
            id: 'g1', name: 'General Ideas', type: 'folder', origin: 'global', children: [
                { id: 'f1-1', name: 'App_Concepts.md', type: 'file', origin: 'global' },
                { id: 'f1-2', name: 'Market_Trends.md', type: 'file', origin: 'global' },
            ] as KnowledgeFileNode[]
        },
        {
            id: 'g2', name: 'Personal Memos', type: 'folder', origin: 'global', children: [
                { id: 'f2-1', name: 'Morning_Reflection.md', type: 'file', origin: 'global' },
            ] as KnowledgeFileNode[]
        },
    ],
    'ap': [
        {
            id: 'ap-root', name: 'Architecture', type: 'folder', origin: 'project', projectName: 'AI Platform Strategy', children: [
                { id: 'pf1-1', name: 'Architecture_Phase_1.md', type: 'file', origin: 'project', projectName: 'AI Platform Strategy' },
                { id: 'pf1-2', name: 'Vector_DB_Schema.md', type: 'file', origin: 'project', projectName: 'AI Platform Strategy' },
            ] as KnowledgeFileNode[]
        },
    ],
    'id': [
        {
            id: 'id-root', name: 'Design Specs', type: 'folder', origin: 'project', projectName: 'Info Dashboard Refactor', children: [
                { id: 'pf2-1', name: 'Design_System_Monochrome.md', type: 'file', origin: 'project', projectName: 'Info Dashboard Refactor' },
            ] as KnowledgeFileNode[]
        },
    ],
};

const PROJECTS = [
    { id: 'ap', name: 'AI Platform Strategy' },
    { id: 'id', name: 'Info Dashboard Refactor' },
];

export default function KnowledgePage() {
    const [selectedContext, setSelectedContext] = useState<string>('global');
    const [selectedFile, setSelectedFile] = useState<KnowledgeFileNode | null>(null);

    const activeTree = DATA_TREES[selectedContext] || [];

    return (
        <div className="flex h-full bg-white overflow-hidden">
            {/* Column 1: Primary Context SIDEBAR (Minimal labels only) */}
            <HubSidebar width="w-64" className="z-20">
                <div className="pt-8 px-4 space-y-1">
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
            </HubSidebar>

            {/* Column 2: Secondary Explorer (The File Tree) */}
            <HubSidebar width="w-64" className="z-10">
                <div className="py-8 px-4">
                    <HubTreeView
                        nodes={activeTree}
                        selectedId={selectedFile?.id ?? null}
                        onSelect={(node) => setSelectedFile(node as KnowledgeFileNode)}
                    />
                </div>
            </HubSidebar>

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
