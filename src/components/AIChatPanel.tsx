'use client';

import React, { useState } from 'react';

const MOCK_MESSAGES = [
    { id: '1', role: 'assistant', content: "Strategist initialized. How can I assist with your execution path today?" },
];

export function AIChatPanel() {
    const [messages, setMessages] = useState(MOCK_MESSAGES);
    const [input, setInput] = useState('');

    const handleSend = () => {
        if (!input.trim()) return;
        const newMsg = { id: Date.now().toString(), role: 'user' as const, content: input };
        setMessages([...messages, newMsg]);
        setInput('');

        // Mock Response
        setTimeout(() => {
            const reply = {
                id: (Date.now() + 1).toString(),
                role: 'assistant' as const,
                content: `Analyzing "${input}"... Adjusting strategic parameters to maintain Executive Monochrome alignment.`
            };
            setMessages(prev => [...prev, reply]);
        }, 1000);
    };

    return (
        <div className="w-[380px] border-l border-zinc-100 bg-white flex flex-col h-full z-10 shrink-0">
            <div className="h-16 px-6 flex items-center border-b border-zinc-50 bg-white shadow-sm shrink-0">
                <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-slate-900 animate-pulse" />
                    <span className="text-[11px] font-bold text-slate-900 uppercase tracking-[0.2em]">Strategy Analyst</span>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[85%] rounded-[1.5rem] p-4 text-[13px] leading-relaxed ${msg.role === 'user'
                                ? 'bg-slate-900 text-white rounded-tr-none shadow-md'
                                : 'bg-slate-50 text-slate-700 border border-zinc-100 rounded-tl-none'
                            }`}>
                            {msg.content}
                        </div>
                    </div>
                ))}
            </div>

            <div className="p-6 border-t border-zinc-50 bg-white shrink-0">
                <div className="relative group">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSend();
                            }
                        }}
                        placeholder="Define next move..."
                        className="w-full bg-zinc-50/50 border border-zinc-100 rounded-2xl p-4 pr-12 text-[13px] text-slate-800 placeholder-zinc-300 focus:outline-none focus:border-slate-200 transition-all resize-none h-24 no-scrollbar"
                    />
                    <button
                        onClick={handleSend}
                        className="absolute right-3 bottom-3 p-2 bg-slate-900 text-white rounded-xl shadow-lg hover:scale-110 active:scale-95 transition-all"
                    >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
                    </button>
                </div>
                <div className="mt-3 text-[9px] text-zinc-300 font-bold uppercase tracking-widest text-center opacity-50">
                    Proprietary context analysis active
                </div>
            </div>
        </div>
    );
}
