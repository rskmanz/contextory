'use client';

import React, { useState } from 'react';
import { ChatMarkdown } from '@/components/chat/ChatMarkdown';

interface Tab {
    id: string;
    label: string;
    type: 'dashboard' | 'editor';
    content?: string;
    fileName?: string;
}

const MOCK_IDEAS = [
    {
        id: '1',
        title: 'AI Agent for Data Pipeline',
        type: 'memo',
        preview: 'LangGraphを使ったデータパイプラインの自動化...',
        date: '2026-02-11',
        content: `# AI Agent for Data Pipeline\n\nUsing **LangGraph** to automate complex data workflows.\n\n## Key Patterns\n- **ReAct Agent**: Tool-driven decision making.\n- **State Management**: Using \`MessagesAnnotation\` for persistent context.\n\n\`\`\`typescript\nconst graph = new StateGraph(MessagesAnnotation)\n  .addNode("agent", agentNode)\n  .addEdge("__start__", "agent")\n  .compile();\n\`\`\``
    },
    { id: '2', title: 'YouTube: Building RAG Systems', type: 'link', preview: 'https://youtube.com/watch?v=example', date: '2026-02-10', content: '[Building RAG Systems](https://youtube.com/watch?v=example)\n\nNotes from the video: focus on vector indexing strategies.' },
    { id: '3', title: 'Meeting Notes - Sprint Review', type: 'note', preview: 'スプリントレビューの議事録。次のイテレーション...', date: '2026-02-09', content: '# Sprint Review Notes\n\n- [x] Feature A complete\n- [ ] Bug B pending\n\nNext steps: finalize the **Hub UI**.' },
    { id: '4', title: 'Obsidian-like Knowledge System', type: 'memo', preview: 'フォルダ構成でナレッジを管理するシステム案...', date: '2026-02-08', content: '## Architecture Proposal\n\n1. Use a **File Tree** navigation.\n2. **Markdown-first** editing experience.\n3. Bi-directional linking.' },
    { id: '5', title: 'Competitor Analysis: Notion AI', type: 'note', preview: 'Notion AIの機能比較と差別化ポイント...', date: '2026-02-07', content: '### Notion AI Analysis\n\n| Feature | Status | Notes |\n| :--- | :--- | :--- |\n| Summarization | ✅ | Very fast |\n| Code Gen | ⚠️ | Average |' },
];

export default function IdeasPage() {
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [chatInput, setChatInput] = useState('');
    const [messages, setMessages] = useState([
        { role: 'assistant', content: 'こんにちは！このアイデアについて、どのような分析をお手伝いしましょうか？' }
    ]);

    // Tab Management
    const [tabs, setTabs] = useState<Tab[]>([
        { id: 'dashboard', label: 'Intelligence', type: 'dashboard' }
    ]);
    const [activeTabId, setActiveTabId] = useState('dashboard');

    const selected = MOCK_IDEAS.find((i) => i.id === selectedId);

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (!chatInput.trim()) return;
        setMessages([...messages, { role: 'user', content: chatInput }]);
        setChatInput('');
        // Mock response
        setTimeout(() => {
            setMessages(prev => [...prev, { role: 'assistant', content: '了解しました。その視点でさらに深掘りしてみます。' }]);
        }, 1000);
    };

    const openTab = (tab: Tab) => {
        if (!tabs.find(t => t.id === tab.id)) {
            setTabs([...tabs, tab]);
        }
        setActiveTabId(tab.id);
    };

    const closeTab = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        if (id === 'dashboard') return;
        const newTabs = tabs.filter(t => t.id !== id);
        setTabs(newTabs);
        if (activeTabId === id) {
            setActiveTabId(newTabs[newTabs.length - 1].id);
        }
    };

    return (
        <div className="flex h-full overflow-hidden bg-white">
            {/* Left Pane: Ideas List */}
            <div className="w-80 border-r border-zinc-100 bg-white flex flex-col shrink-0">
                <div className="h-14 px-5 flex items-center justify-between border-b border-zinc-50 shrink-0">
                    <h1 className="text-[13px] font-semibold text-zinc-800 tracking-tight">Ideas</h1>
                    <button className="w-7 h-7 rounded-md bg-zinc-900 text-white flex items-center justify-center hover:bg-zinc-700 transition-colors">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                        </svg>
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto py-1">
                    {MOCK_IDEAS.map((idea) => (
                        <button
                            key={idea.id}
                            onClick={() => {
                                setSelectedId(idea.id);
                                // Reset tabs when switching ideas? Or keep them? 
                                // For now, let's keep dashboard and reset others for clarity
                                setTabs([{ id: 'dashboard', label: 'Intelligence', type: 'dashboard' }]);
                                setActiveTabId('dashboard');
                            }}
                            className={`w-full text-left px-5 py-3 border-b border-zinc-50 transition-colors ${selectedId === idea.id ? 'bg-zinc-50' : 'hover:bg-zinc-50/50'
                                }`}
                        >
                            <div className="text-[13px] font-medium text-zinc-800 truncate">{idea.title}</div>
                            <div className="text-[11px] text-zinc-400 mt-1 truncate">{idea.preview}</div>
                            <div className="flex items-center gap-2 mt-1.5">
                                <span className="text-[10px] text-zinc-300 tracking-wide uppercase">{idea.type}</span>
                                <span className="text-[10px] text-zinc-200">·</span>
                                <span className="text-[10px] text-zinc-300">{idea.date}</span>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Center Area with Tabs */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {selected ? (
                    <>
                        {/* Tab Bar (Chrome-like) */}
                        <div className="h-11 px-2 flex items-end gap-1 bg-zinc-50/50 border-b border-zinc-100 overflow-x-auto no-scrollbar">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTabId(tab.id)}
                                    className={`group relative h-9 px-4 flex items-center gap-2 rounded-t-lg transition-all min-w-[120px] max-w-[200px] border-x border-t ${activeTabId === tab.id
                                        ? 'bg-white border-zinc-100 text-zinc-900 z-10'
                                        : 'bg-transparent border-transparent text-zinc-400 hover:bg-zinc-100/50'
                                        }`}
                                >
                                    <span className="text-[11px] font-medium truncate">{tab.label}</span>
                                    {tab.id !== 'dashboard' && (
                                        <div
                                            onClick={(e) => closeTab(e, tab.id)}
                                            className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-zinc-100 text-zinc-300 hover:text-zinc-600 transition-colors"
                                        >
                                            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                                        </div>
                                    )}
                                    {activeTabId === tab.id && (
                                        <div className="absolute bottom-[-1px] left-0 right-0 h-[1.5px] bg-slate-900 z-20" />
                                    )}
                                </button>
                            ))}
                        </div>

                        {/* Detail Header (Context Area) */}
                        <div className="h-14 px-6 flex items-center justify-between border-b border-zinc-50 shrink-0 bg-white">
                            <div className="flex items-center gap-3">
                                <h2 className="text-[13px] font-semibold text-zinc-800">{selected.title}</h2>
                                <span className="text-[10px] text-zinc-300 uppercase tracking-widest px-2 py-0.5 rounded bg-zinc-50 border border-zinc-100/50">
                                    {selected.type}
                                </span>
                            </div>
                        </div>

                        {/* Split Detail Pane: Content + AI Chat */}
                        <div className="flex-1 flex overflow-hidden bg-white">
                            {/* Scrollable Center Pane Content */}
                            <div className="flex-1 overflow-y-auto border-r border-zinc-50 relative scroll-smooth">
                                {activeTabId === 'dashboard' ? (
                                    <>
                                        {/* Sticky Sub-navigation Dashboard Steps (Full-file Layout / White Header) */}
                                        <div className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-zinc-100 px-8 py-3.5 flex items-center justify-start overflow-x-auto no-scrollbar gap-10">
                                            {[
                                                { id: 'content', label: 'Content', step: '01' },
                                                { id: 'research', label: 'Research', step: '02' },
                                                { id: 'actions', label: 'Actions', step: '03' }
                                            ].map((item, i) => (
                                                <div key={item.id} className="flex items-center gap-10 shrink-0">
                                                    <button
                                                        onClick={() => {
                                                            const el = document.getElementById(item.id);
                                                            el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                                        }}
                                                        className="flex items-center gap-3 group transition-all"
                                                    >
                                                        <span className="text-[11px] font-black text-slate-300 group-hover:text-slate-600 tracking-tighter">
                                                            {item.step}
                                                        </span>
                                                        <span className="text-[11px] font-extrabold text-zinc-400 group-hover:text-zinc-900 uppercase tracking-[0.25em]">
                                                            {item.label}
                                                        </span>
                                                    </button>
                                                    {i < 2 && <span className="text-zinc-200 text-[10px] font-light">/</span>}
                                                </div>
                                            ))}
                                        </div>

                                        {/* Section 01: Content Source */}
                                        <div id="content" className="relative group/section bg-white px-6 py-8">
                                            {/* Phase Header 01 */}
                                            <div className="flex items-center gap-4 mb-4">
                                                <div className="w-10 h-10 rounded-full bg-white text-slate-900 flex items-center justify-center text-[11px] font-bold shadow-md border border-zinc-100">01</div>
                                                <div className="flex flex-col">
                                                    <h3 className="text-[12px] font-bold text-zinc-800 uppercase tracking-widest leading-none">Original Content</h3>
                                                    <span className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider font-medium">Source Information</span>
                                                </div>
                                            </div>

                                            {/* Rounded Module Card */}
                                            <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6 group/card hover:border-zinc-200 hover:shadow-md transition-all">
                                                <div className="flex items-center justify-between mb-4">
                                                    <div className="text-[10px] font-semibold text-zinc-300 uppercase tracking-[0.1em]">Original Input</div>
                                                    <button
                                                        onClick={() => openTab({
                                                            id: `edit-${selected.id}`,
                                                            label: `Edit: ${selected.title}`,
                                                            type: 'editor',
                                                            content: selected.content || selected.preview
                                                        })}
                                                        className="text-[10px] text-zinc-400 hover:text-zinc-900 font-medium px-2 py-1 rounded bg-zinc-50 border border-zinc-100/50 hover:bg-zinc-100 transition-all opacity-0 group-hover/card:opacity-100"
                                                    >
                                                        Modify
                                                    </button>
                                                </div>
                                                <div className="text-zinc-800 prose prose-sm max-w-none">
                                                    <ChatMarkdown content={selected.content || selected.preview} />
                                                </div>
                                            </div>

                                            {/* Vertical Pipeline Connector */}
                                            <div className="absolute bottom-0 left-[34px] w-[2px] h-8 bg-gradient-to-b from-zinc-200 to-transparent translate-y-full z-10" />
                                        </div>

                                        {/* Section 02: Research & AI Insights */}
                                        <div id="research" className="relative bg-white group/section border-y border-zinc-100 px-6 py-12">
                                            {/* Phase Header 02 */}
                                            <div className="flex items-center gap-4 mb-8">
                                                <div className="w-10 h-10 rounded-full bg-white text-slate-900 flex items-center justify-center text-[11px] font-bold shadow-md border border-zinc-100">02</div>
                                                <div className="flex flex-col">
                                                    <h3 className="text-[12px] font-bold text-zinc-800 uppercase tracking-widest leading-none">Intelligence Enrichment</h3>
                                                    <span className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider font-medium">Research & Discovery</span>
                                                </div>
                                            </div>

                                            <div className="space-y-6">
                                                {/* AI Summary Module Card */}
                                                <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6 hover:shadow-md transition-all group/card">
                                                    <div className="flex items-center justify-between mb-4">
                                                        <div className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider">Automated Summary</div>
                                                        <button
                                                            onClick={() => openTab({
                                                                id: `research-${selected.id}`,
                                                                label: `Research: ${selected.title}`,
                                                                type: 'editor',
                                                                content: selected.content || selected.preview
                                                            })}
                                                            className="text-[10px] text-zinc-400 hover:text-zinc-900 font-medium px-2 py-1 rounded bg-zinc-50 border border-zinc-100/50 opacity-0 group-hover/card:opacity-100 transition-all"
                                                        >
                                                            Edit Insights
                                                        </button>
                                                    </div>
                                                    <div className="text-[13px] leading-[1.6] text-zinc-500 max-w-2xl">
                                                        This initiative focuses on leveraging LangGraph for building robust, state-managed AI data pipelines with built-in tool execution.
                                                    </div>
                                                </div>

                                                {/* Strategic Breakdown Module Card */}
                                                <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6 hover:shadow-md transition-all">
                                                    <div className="text-[9px] text-zinc-400 font-bold mb-4 uppercase tracking-wider">Strategic Breakdown</div>
                                                    <div className="grid grid-cols-2 gap-y-5 gap-x-12">
                                                        {['Define state schema', 'Implement ReAct loop', 'Integrate server tools', 'Add streaming support'].map((item, i) => (
                                                            <div key={i} className="flex items-start gap-3">
                                                                <div className="w-1 h-1 rounded-full bg-zinc-300 mt-2 shrink-0" />
                                                                <div className="flex flex-col">
                                                                    <span className="text-[12px] text-zinc-700 font-medium leading-none mb-1">{item}</span>
                                                                    <span className="text-[10px] text-zinc-400">Analysis complete</span>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                {/* discovery block remains distinct but refined */}
                                                <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6 hover:shadow-md transition-all">
                                                    <div className="flex items-center justify-between mb-4">
                                                        <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Context & Reference</div>
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-1 h-1 rounded-full bg-slate-400 animate-pulse" />
                                                            <span className="text-[10px] text-slate-400 font-medium italic">Expanding research...</span>
                                                        </div>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-10">
                                                        <div>
                                                            <div className="text-[9px] text-zinc-300 font-medium mb-3 uppercase flex items-center gap-2">
                                                                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>
                                                                Internal Docs
                                                            </div>
                                                            <div className="space-y-1.5">
                                                                {['Docs: AI Strategy 2026', 'Project context: InfoDashboard', 'Related: LangGraph Nodes'].map((doc, i) => (
                                                                    <div key={i} className="text-[11px] text-zinc-600 px-3 py-2 rounded-lg bg-white border border-zinc-100 shadow-sm flex items-center justify-between group cursor-pointer hover:border-slate-200 transition-colors">
                                                                        <span className="truncate">{doc}</span>
                                                                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-zinc-300 group-hover:text-slate-400"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <div className="text-[9px] text-zinc-300 font-medium mb-3 uppercase flex items-center gap-2">
                                                                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></svg>
                                                                Web Discovery
                                                            </div>
                                                            <div className="space-y-1.5">
                                                                {['LangGraph state patterns', 'Vercel AI SDK', 'Tavily Search results'].map((link, i) => (
                                                                    <div key={i} className="text-[11px] text-zinc-600 px-3 py-2 rounded-lg bg-white border border-zinc-100 shadow-sm flex items-center justify-between group cursor-pointer hover:border-slate-200 transition-colors">
                                                                        <span className="truncate">{link}</span>
                                                                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-zinc-300 group-hover:text-slate-400"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></svg>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            {/* Vertical Pipeline Connector */}
                                            <div className="absolute bottom-0 left-[34px] w-[2px] h-8 bg-gradient-to-b from-zinc-200 to-transparent translate-y-full z-10" />
                                        </div>

                                        {/* Section 03: Execution and Next Steps */}
                                        <div id="actions" className="relative bg-white pb-20 px-6 py-12">
                                            {/* Phase Header 03 */}
                                            <div className="flex items-center gap-4 mb-8">
                                                <div className="w-10 h-10 rounded-full bg-white text-slate-900 flex items-center justify-center text-[11px] font-bold shadow-md border border-zinc-100">03</div>
                                                <div className="flex flex-col">
                                                    <h3 className="text-[12px] font-bold text-zinc-800 uppercase tracking-widest leading-none">Execution and Next Steps</h3>
                                                    <span className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider font-medium">Knowledge & Action</span>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-8 items-start">
                                                {/* Document List Module Card */}
                                                <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6 hover:shadow-md transition-all">
                                                    <div className="text-[9px] text-zinc-400 font-bold mb-4 uppercase tracking-wider">Related Knowledge</div>
                                                    <div className="space-y-2">
                                                        {[
                                                            { name: 'context-os-vision.md', size: '2.4kb', status: 'ready' },
                                                            { name: 'ai-strategy-2026.md', size: '1.8kb', status: 'synced' },
                                                            { name: 'graph-patterns.md', size: '3.1kb', status: 'new' }
                                                        ].map((doc, i) => (
                                                            <div
                                                                key={i}
                                                                onClick={() => openTab({
                                                                    id: `knowledge-${doc.name}`,
                                                                    label: doc.name,
                                                                    type: 'editor',
                                                                    fileName: doc.name,
                                                                    content: `# ${doc.name}\n\nContent for ${doc.name} would load here.`
                                                                })}
                                                                className="flex items-center justify-between p-3 bg-zinc-50 border border-zinc-100/50 rounded-xl group hover:border-zinc-200 transition-colors cursor-pointer"
                                                            >
                                                                <div className="flex items-center gap-3">
                                                                    <div className="w-8 h-8 rounded-lg bg-white border border-zinc-100 flex items-center justify-center">
                                                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-zinc-400"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /><polyline points="14 2 14 8 20 8" /></svg>
                                                                    </div>
                                                                    <div className="flex flex-col">
                                                                        <span className="text-[11px] text-zinc-700 font-medium">{doc.name}</span>
                                                                        <span className="text-[9px] text-zinc-400">{doc.size}</span>
                                                                    </div>
                                                                </div>
                                                                <div className={`text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${doc.status === 'synced' ? 'bg-zinc-100 text-zinc-400' : 'bg-slate-50 text-slate-500'
                                                                    }`}>
                                                                    {doc.status}
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                    <button className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-medium rounded-lg transition-colors border border-slate-900 uppercase tracking-widest mt-4">
                                                        Sync Selected
                                                    </button>
                                                </div>

                                                {/* Task List Module Card */}
                                                <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6 hover:shadow-md transition-all">
                                                    <div className="text-[9px] text-zinc-400 font-bold mb-4 uppercase tracking-wider">Suggested Actions</div>
                                                    <div className="space-y-3">
                                                        <div
                                                            onClick={() => openTab({
                                                                id: 'task-specs',
                                                                label: 'Task: Specs',
                                                                type: 'editor',
                                                                content: '# Technical Specs\n\n- [ ] Draft architecture\n- [ ] Define endpoints'
                                                            })}
                                                            className="flex items-center gap-3 px-4 py-3 bg-slate-50/30 border border-zinc-100 rounded-xl group cursor-pointer hover:bg-slate-50/50 transition-all border-dashed"
                                                        >
                                                            <div className="w-4 h-4 border-2 border-slate-400 rounded-md flex items-center justify-center shrink-0">
                                                                <div className="w-1.5 h-1.5 bg-slate-400 rounded-sm" />
                                                            </div>
                                                            <div className="flex flex-col">
                                                                <span className="text-[11px] text-slate-900 font-medium">Draft technical specs</span>
                                                                <span className="text-[9px] text-slate-400">AI reasoning complete</span>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-3 px-4 py-3 bg-white border border-zinc-100 rounded-xl group cursor-pointer hover:border-zinc-200 transition-all">
                                                            <div className="w-4 h-4 border-2 border-zinc-200 rounded-md shrink-0 transition-colors group-hover:border-slate-400" />
                                                            <div className="flex flex-col">
                                                                <span className="text-[11px] text-zinc-600 font-medium group-hover:text-zinc-900 transition-colors">Research graph patterns</span>
                                                                <span className="text-[9px] text-zinc-300">Pending external search</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    /* Editor View for Tabs */
                                    <div className="h-full flex flex-col bg-white">
                                        <div className="px-6 py-3 border-b border-zinc-50 flex items-center justify-between shrink-0 bg-zinc-50/10">
                                            <div className="flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                                                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em]">
                                                    {tabs.find(t => t.id === activeTabId)?.label}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className="flex items-center gap-2 border-r border-zinc-100 pr-4 mr-1">
                                                    <button className="p-1.5 hover:bg-zinc-100 rounded text-zinc-400 hover:text-zinc-600 transition-colors">
                                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 7V4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2h-12a2 2 0 0 1-2-2v-3" /><path d="M9 12h12" /><path d="m16 7 5 5-5 5" /></svg>
                                                    </button>
                                                    <button className="p-1.5 hover:bg-zinc-100 rounded text-zinc-400 hover:text-zinc-600 transition-colors">
                                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" /></svg>
                                                    </button>
                                                </div>
                                                <button className="text-[10px] font-bold text-zinc-400 hover:text-zinc-900 transition-colors uppercase tracking-widest">Discard</button>
                                                <button className="px-4 py-1.5 bg-slate-900 text-white text-[10px] font-bold rounded-lg hover:bg-slate-700 transition-colors uppercase tracking-[0.1em] shadow-sm">Save Changes</button>
                                            </div>
                                        </div>
                                        <div className="flex-1 p-8 overflow-y-auto bg-white">
                                            <div className="max-w-3xl mx-auto h-full">
                                                <textarea
                                                    className="w-full h-full text-[14px] text-zinc-800 focus:outline-none resize-none bg-transparent font-sans leading-relaxed placeholder-zinc-300"
                                                    defaultValue={tabs.find(t => t.id === activeTabId)?.content}
                                                    placeholder="Start writing..."
                                                    spellCheck={false}
                                                />
                                            </div>
                                        </div>
                                        <div className="h-8 px-6 border-t border-zinc-50 flex items-center justify-between bg-zinc-50/30">
                                            <div className="text-[9px] text-zinc-300 font-medium uppercase tracking-wider">Markdown Editor Active</div>
                                            <div className="text-[9px] text-zinc-300 font-medium tracking-wider">Words: {tabs.find(t => t.id === activeTabId)?.content?.split(/\s+/).length || 0}</div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Right Pane: AI assistant chat */}
                            <div className="w-80 flex flex-col bg-white shrink-0 border-l border-zinc-50">
                                <div className="p-4 border-b border-zinc-50 flex items-center justify-between bg-zinc-50/20">
                                    <div className="flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-slate-900 animate-pulse" />
                                        <span className="text-[10px] font-bold text-zinc-800 uppercase tracking-widest">AI Analyst</span>
                                    </div>
                                    <span className="text-[9px] text-slate-400 px-1.5 py-0.5 rounded bg-slate-50 font-medium">GPT-4o</span>
                                </div>

                                {/* Chat History Area */}
                                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                    {messages.map((msg, i) => (
                                        <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                            <div className={`max-w-[90%] px-3 py-2 rounded-2xl text-[12px] leading-relaxed shadow-sm ${msg.role === 'user'
                                                ? 'bg-slate-900 text-white rounded-tr-none'
                                                : 'bg-zinc-50 text-zinc-600 rounded-tl-none border border-zinc-100'
                                                }`}>
                                                {msg.content}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Chat Input Area */}
                                <div className="p-4 border-t border-zinc-50">
                                    <form onSubmit={handleSendMessage} className="relative">
                                        <input
                                            type="text"
                                            value={chatInput}
                                            onChange={(e) => setChatInput(e.target.value)}
                                            placeholder="Ask for more research..."
                                            className="w-full pl-4 pr-10 py-2.5 bg-zinc-50 border border-zinc-100 rounded-xl text-[12px] focus:outline-none focus:ring-1 focus:ring-slate-200"
                                        />
                                        <button
                                            type="submit"
                                            className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center text-zinc-400 hover:text-zinc-900 transition-colors"
                                        >
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <line x1="22" y1="2" x2="11" y2="13" />
                                                <polygon points="22 2 15 22 11 13 2 9 22 2" />
                                            </svg>
                                        </button>
                                    </form>
                                    <p className="text-[9px] text-zinc-300 text-center mt-3 tracking-wide">Context-Aware Intelligence</p>
                                </div>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex items-center justify-center bg-zinc-50/10">
                        <div className="text-center">
                            <div className="w-12 h-12 bg-white rounded-2xl border border-zinc-100 shadow-sm flex items-center justify-center mx-auto mb-4">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-zinc-200"><path d="M12 2v20M2 12h20" /></svg>
                            </div>
                            <p className="text-[11px] text-zinc-400 font-medium">Select an idea to start research</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
