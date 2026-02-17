'use client';

import React, { useState, useMemo } from 'react';
import { IdeasOptionLayout } from '@/components/hub/ideas/IdeasOptionLayout';
import { LinearIcons } from '@/components/hub/LinearIcons';
import { useStore } from '@/lib/store';
import { useHubObjects } from '@/lib/use-hub-objects';
import { useMarkdown } from '@/lib/use-markdown';
import { useIdeasChat } from '@/lib/use-ideas-chat';
import { HubChatPanel } from '@/components/hub';
import type { ObjectItem } from '@/types';

export default function IdeasOption3Page() {
    const { ideasObjectId, isReady } = useHubObjects();
    const items = useStore((s) => s.items);
    const addItem = useStore((s) => s.addItem);
    const updateItem = useStore((s) => s.updateItem);
    const deleteItem = useStore((s) => s.deleteItem);

    const [selectedId, setSelectedId] = useState<string | null>(null);

    // Real Data
    const ideas = useMemo(
        () => items.filter((i: ObjectItem) => i.objectId === ideasObjectId),
        [items, ideasObjectId]
    );

    const selectedIdea = ideas.find(i => i.id === selectedId) || null;

    // Hooks for the selected item
    const { content: markdownContent } = useMarkdown(selectedIdea?.id ?? null);
    const chat = useIdeasChat(selectedIdea, markdownContent, []); // No generic routing rules for inbox view atm

    const handleAddIdea = async () => {
        if (!ideasObjectId) return;
        const newId = await addItem({
            objectId: ideasObjectId,
            name: 'New Inbox Item',
            projectId: null,
            fieldValues: { type: 'Note', status: 'Inbox' },
        });
        setSelectedId(newId);
    };

    if (!isReady) return <div>Loading...</div>;

    return (
        <IdeasOptionLayout
            title="Inbox Triage"
            subtitle="Theme 3: Connected (Real Data)"
        >
            <div className="h-full bg-white text-zinc-900 flex flex-col font-sans">
                {/* Toolbar */}
                <div className="h-10 border-b border-zinc-100 flex items-center justify-between px-4 bg-white shrink-0">
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Inbox</span>
                        <span className="w-5 h-5 rounded-full bg-zinc-100 text-zinc-500 text-[10px] font-bold flex items-center justify-center">{ideas.length}</span>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={handleAddIdea} className="text-xs text-indigo-600 hover:text-indigo-800 font-bold">+ New Item</button>
                    </div>
                </div>

                <div className="flex-1 flex overflow-hidden">
                    {/* Inbox List */}
                    <div className="flex-1 overflow-y-auto">
                        {ideas.map(item => (
                            <div
                                key={item.id}
                                onClick={() => setSelectedId(item.id)}
                                className={`
                         flex items-center h-[40px] px-4 border-b border-zinc-50 cursor-pointer group transition-colors
                         ${selectedId === item.id ? 'bg-zinc-50' : 'hover:bg-zinc-50/50'}
                      `}
                            >
                                <div className="w-6 shrink-0 text-zinc-300 group-hover:text-zinc-400">
                                    <div className={`w-3 h-3 border rounded-sm ${selectedId === item.id ? 'border-indigo-500 bg-indigo-500' : 'border-zinc-300'}`} />
                                </div>
                                <div className="flex-1 font-medium text-[13px] text-zinc-800 truncate pr-4">{item.name}</div>

                                <div className="w-24 text-[11px] text-zinc-400">{(item.fieldValues?.type as string) || 'Note'}</div>
                            </div>
                        ))}

                        {ideas.length === 0 && (
                            <div
                                onClick={handleAddIdea}
                                className="p-8 flex flex-col items-center justify-center text-zinc-300 border-2 border-dashed border-zinc-100 m-4 rounded-xl cursor-pointer hover:border-zinc-300 hover:text-zinc-400"
                            >
                                <LinearIcons.Plus />
                                <span className="text-xs font-medium mt-2">Create first item</span>
                            </div>
                        )}
                    </div>

                    {/* Detail / Action Panel (Connected) */}
                    <div className="w-96 border-l border-zinc-100 bg-zinc-50/50 flex flex-col transition-all">
                        {selectedIdea ? (
                            <div className="flex flex-col h-full">
                                {/* We reuse HubChatPanel here too for functional consistency, but styled to fit sidebar */}
                                <HubChatPanel
                                    chat={chat}
                                    title={selectedIdea.name}
                                    onTitleChange={(newTitle) => updateItem(selectedIdea.id, { name: newTitle })}
                                    isMinimized={false}
                                    onToggleMinimize={() => { }}
                                    className="h-full border-none shadow-none bg-transparent"
                                />
                            </div>
                        ) : (
                            <div className="flex-1 flex items-center justify-center text-zinc-400 text-xs">
                                Select an item to view details
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </IdeasOptionLayout>
    );
}
