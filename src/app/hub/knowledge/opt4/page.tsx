'use client';

import React, { useMemo } from 'react';
import { KnowledgeOptionLayout } from '@/components/hub/knowledge/KnowledgeOptionLayout';
import { useStore } from '@/lib/store';
import { useHubObjects } from '@/lib/use-hub-objects';
import type { ObjectItem } from '@/types';

export default function KnowledgeOption4Page() {
    const { knowledgeObjectId, isReady } = useHubObjects();
    const items = useStore((s) => s.items);
    const addItem = useStore((s) => s.addItem);
    const deleteItem = useStore((s) => s.deleteItem);
    const updateItem = useStore((s) => s.updateItem);

    // Real Data
    const docs = useMemo(
        () => items.filter((i: ObjectItem) => i.objectId === knowledgeObjectId),
        [items, knowledgeObjectId]
    );

    const handleAddDoc = async () => {
        if (!knowledgeObjectId) return;
        await addItem({
            objectId: knowledgeObjectId,
            name: 'Untitled Document',
            projectId: null,
            fieldValues: { folder: 'General' },
        });
    };

    if (!isReady) return <div>Loading...</div>;

    return (
        <KnowledgeOptionLayout
            title="Knowledge (Refined)"
            subtitle="Theme 4: Connected (Real Data)"
        >
            <div className="flex h-full bg-zinc-50">
                {/* Sidebar Tree - Simple Folder grouping from 'folder' field */}
                <div className="w-72 bg-white border-r border-zinc-200 flex flex-col pt-4">
                    <div className="px-4 mb-4">
                        <h2 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-3 px-2">Folders</h2>
                        <div className="space-y-1">
                            {['General', 'Product', 'Engineering', 'Marketing'].map((folder, i) => (
                                <div key={folder} className="flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer text-zinc-600 hover:bg-zinc-50 transition-colors">
                                    <span className="text-base">📁</span>
                                    <span className="text-sm">{folder}</span>
                                    <span className="text-[10px] text-zinc-400 ml-auto bg-zinc-100 px-1.5 rounded-full">
                                        {docs.filter(d => (d.fieldValues?.folder as string) === folder).length}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Main Content - Refined Card Grid */}
                <div className="flex-1 p-8 overflow-y-auto">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h1 className="text-xl font-bold text-zinc-900">Knowledge Base</h1>
                            <p className="text-sm text-zinc-500 mt-1">{docs.length} documents</p>
                        </div>
                        <div className="flex gap-2">
                            <input type="text" placeholder="Search..." className="px-4 py-2 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-800 placeholder-zinc-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/10 w-64" />
                        </div>
                    </div>

                    <div className="grid grid-cols-4 gap-4">
                        {/* New Doc Button */}
                        <button
                            onClick={handleAddDoc}
                            className="aspect-[4/3] rounded-xl border-2 border-dashed border-zinc-200 flex flex-col items-center justify-center gap-2 text-zinc-400 hover:border-indigo-200 hover:text-indigo-500 hover:bg-indigo-50/50 transition-all group"
                        >
                            <span className="text-2xl group-hover:scale-110 transition-transform">+</span>
                            <span className="text-xs font-bold uppercase tracking-wide">New Doc</span>
                        </button>

                        {/* Document Cards */}
                        {docs.map(doc => (
                            <div key={doc.id} className="aspect-[4/3] bg-white rounded-xl border border-zinc-200 shadow-sm p-5 flex flex-col hover:shadow-md hover:border-zinc-300 transition-all cursor-pointer group relative overflow-hidden">
                                <div className="flex justify-between items-start mb-auto">
                                    <div className="w-8 h-8 rounded-lg bg-zinc-50 border border-zinc-100 flex items-center justify-center text-lg">
                                        📄
                                    </div>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); deleteItem(doc.id); }}
                                        className="text-zinc-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        ✕
                                    </button>
                                </div>

                                <div>
                                    <h3
                                        className="text-sm font-bold text-zinc-800 mb-1 leading-tight group-hover:text-indigo-600 transition-colors outline-none focus:bg-zinc-50 rounded px-1 -ml-1"
                                        contentEditable
                                        suppressContentEditableWarning
                                        onBlur={(e) => updateItem(doc.id, { name: e.currentTarget.textContent || 'Untitled' })}
                                    >
                                        {doc.name}
                                    </h3>
                                    <p className="text-[11px] text-zinc-400">{(doc.fieldValues?.folder as string) || 'General'}</p>
                                </div>
                                <div className="absolute inset-0 bg-gradient-to-t from-white/10 to-transparent opacity-0 group-hover:opacity-100 pointer-events-none" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </KnowledgeOptionLayout>
    );
}
