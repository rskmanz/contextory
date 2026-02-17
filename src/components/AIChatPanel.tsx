'use client';

import React, { useState } from 'react';

const MOCK_MESSAGES = [
    { id: '1', role: 'assistant', content: "Ready to help. What would you like to work on?" },
];

export function AIChatPanel() {
    const [messages, setMessages] = useState(MOCK_MESSAGES);
    const [input, setInput] = useState('');

    const handleSend = () => {
        if (!input.trim()) return;
        const newMsg = { id: Date.now().toString(), role: 'user' as const, content: input };
        setMessages([...messages, newMsg]);
        setInput('');

        setTimeout(() => {
            const reply = {
                id: (Date.now() + 1).toString(),
                role: 'assistant' as const,
                content: `Analyzing "${input}"...`
            };
            setMessages(prev => [...prev, reply]);
        }, 1000);
    };

    return (
        <div className="w-[320px] border-l border-zinc-100 bg-white flex flex-col h-full shrink-0">
            <div className="h-11 px-4 flex items-center border-b border-zinc-100 bg-white shrink-0">
                <span className="text-[13px] font-semibold text-zinc-800">AI Chat</span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 no-scrollbar">
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[85%] rounded-lg p-3 text-[13px] leading-relaxed ${msg.role === 'user'
                                ? 'bg-[#5E6AD2] text-white'
                                : 'bg-zinc-50 text-zinc-700 border border-zinc-100'
                            }`}>
                            {msg.content}
                        </div>
                    </div>
                ))}
            </div>

            <div className="p-3 border-t border-zinc-100 bg-white shrink-0">
                <div className="relative">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSend();
                            }
                        }}
                        placeholder="Ask anything..."
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-3 pr-10 text-[13px] text-zinc-800 placeholder-zinc-300 focus:outline-none focus:border-zinc-300 transition-colors resize-none h-16 no-scrollbar"
                    />
                    <button
                        onClick={handleSend}
                        className="absolute right-2 bottom-2 p-1.5 bg-[#5E6AD2] text-white rounded-md hover:bg-[#4F5BC0] transition-colors"
                    >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
                    </button>
                </div>
            </div>
        </div>
    );
}
