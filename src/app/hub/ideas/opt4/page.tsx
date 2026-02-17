'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { IdeasOptionLayout } from '@/components/hub/ideas/IdeasOptionLayout';
import { useStore } from '@/lib/store';
import { useHubObjects } from '@/lib/use-hub-objects';
import { useMarkdown } from '@/lib/use-markdown';
import { useIdeasChat } from '@/lib/use-ideas-chat';
import { fetchRoutingRules } from '@/lib/hub-api';
import { IDEAS_DEFAULTS } from '@/lib/ideas-constants';
import { HubChatPanel } from '@/components/hub';
import type { ObjectItem, RoutingRule } from '@/types';

export default function IdeasOption4Page() {
    const { ideasObjectId, isReady } = useHubObjects();
    const items = useStore((s) => s.items);
    const addItem = useStore((s) => s.addItem);
    const updateItem = useStore((s) => s.updateItem);
    const deleteItem = useStore((s) => s.deleteItem);

    const [routingRules, setRoutingRules] = useState<RoutingRule[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);

    // Real Data
    const ideas = useMemo(
        () => items.filter((i: ObjectItem) => i.objectId === ideasObjectId),
        [items, ideasObjectId]
    );

    const selectedIdea = ideas.find(i => i.id === selectedId) || null;

    // AI & Data Hooks
    useEffect(() => {
        fetchRoutingRules().then(setRoutingRules).catch(() => setRoutingRules([]));
    }, []);

    const { content: markdownContent } = useMarkdown(selectedIdea?.id ?? null);
    const chat = useIdeasChat(selectedIdea, markdownContent, routingRules);

    const handleAddIdea = async () => {
        if (!ideasObjectId) return;
        const newId = await addItem({
            objectId: ideasObjectId,
            name: 'New Idea',
            projectId: null,
            fieldValues: { type: 'Note', status: 'Draft' },
        });
        setSelectedId(newId);
    };

    if (!isReady) return <div className="p-8 text-zinc-400">Loading...</div>;

    return (
        <IdeasOptionLayout
            title="Idea Board"
            subtitle="Theme 4: Refined Connected (Real Data)"
        >
            <div className="h-full bg-zinc-50 p-8 overflow-y-auto relative">
                <div className="max-w-6xl mx-auto">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h1 className="text-2xl font-bold text-zinc-900">New Ideas</h1>
                            <p className="text-zinc-500 mt-1">{ideas.length} ideas tracked.</p>
                        </div>
                        <button
                            onClick={handleAddIdea}
                            className="bg-zinc-900 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-zinc-900/10 hover:shadow-xl hover:scale-105 transition-all active:scale-95"
                        >
                            + Create Idea
                        </button>
                    </div>

                    {/* Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 transition-all duration-300">
                        {/* Create Card */}
                        <div
                            onClick={handleAddIdea}
                            className="aspect-[1.5] rounded-2xl border-2 border-dashed border-zinc-200 bg-white/50 flex flex-col items-center justify-center text-zinc-400 hover:border-indigo-300 hover:text-indigo-500 hover:bg-indigo-50/10 cursor-pointer transition-all"
                        >
                            <span className="text-4xl mb-2 font-light">+</span>
                            <span className="text-xs font-bold uppercase tracking-widest">New Entry</span>
                        </div>

                        {ideas.map(idea => (
                            <div
                                key={idea.id}
                                onClick={() => setSelectedId(idea.id)}
                                className={`aspect-[1.5] bg-white rounded-2xl border transition-all p-6 flex flex-col cursor-pointer group shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] hover:border-zinc-200
                        ${selectedId === idea.id ? 'ring-2 ring-indigo-500 border-transparent shadow-lg transform scale-[1.02]' : 'border-zinc-100'}
                    `}
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <span className="px-2 py-1 bg-zinc-50 rounded-md text-[10px] font-bold uppercase tracking-wider text-zinc-500 border border-zinc-100 group-hover:border-zinc-200">
                                        {(idea.fieldValues?.type as string) || 'Note'}
                                    </span>
                                    <span className="text-zinc-300 group-hover:text-zinc-400">•••</span>
                                </div>
                                <h3 className="text-lg font-bold text-zinc-800 mb-2 group-hover:text-indigo-600 transition-colors line-clamp-2">
                                    {idea.name}
                                </h3>
                                <p className="text-sm text-zinc-500 leading-relaxed line-clamp-3">
                                    {/* We don't have descriptions in list view easily, so we use a placeholder or partial content if available */}
                                    {(idea.fieldValues?.status as string) || 'Draft'}
                                </p>
                                <div className="mt-auto pt-4 flex items-center gap-2">
                                    <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 text-[10px] font-bold flex items-center justify-center">
                                        U
                                    </div>
                                    <span className="text-xs text-zinc-400">Updated recently</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Detail Slide-Over Overlay (Functional) */}
                {selectedId && selectedIdea && (
                    <>
                        <div
                            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 transition-opacity"
                            onClick={() => setSelectedId(null)}
                        />
                        <div className="fixed inset-y-0 right-0 w-[600px] bg-white shadow-2xl z-50 border-l border-zinc-200 flex flex-col transform transition-transform animate-in slide-in-from-right duration-300">
                            {/* Header */}
                            <div className="h-16 px-6 border-b border-zinc-100 flex items-center justify-between shrink-0">
                                <div className="flex items-center gap-3">
                                    <span className="px-2 py-1 bg-zinc-100 rounded text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                                        {(selectedIdea.fieldValues?.type as string) || 'Note'}
                                    </span>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => deleteItem(selectedIdea.id).then(() => setSelectedId(null))}
                                        className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-50 text-zinc-400 hover:text-red-600 transition-colors"
                                    >
                                        🗑️
                                    </button>
                                    <button
                                        className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-zinc-100 text-zinc-400 hover:text-zinc-600 transition-colors"
                                        onClick={() => setSelectedId(null)}
                                    >
                                        ✕
                                    </button>
                                </div>
                            </div>

                            {/* Functional Chat Panel embedded in Slide-Over */}
                            <div className="flex-1 overflow-hidden relative flex flex-col">
                                {/* We reuse the generic chat panel but wrap it cleanly */}
                                <HubChatPanel
                                    messages={chat.messages}
                                    onSend={chat.sendMessage}
                                    isStreaming={chat.isStreaming}
                                    streamingContent={chat.streamingContent}
                                />
                            </div>
                        </div>
                    </>
                )}
            </div>
        </IdeasOptionLayout>
    );
}
