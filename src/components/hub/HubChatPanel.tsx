'use client';

import React, { useState, useRef, useEffect } from 'react';
import { MODEL_LABELS } from '@/lib/ideas-constants';

interface ChatMsg {
  role: string;
  content: string;
}

interface HubChatPanelProps {
  messages: ChatMsg[];
  onSend: (text: string) => void;
  isStreaming?: boolean;
  streamingContent?: string;
  provider?: string;
}

export function HubChatPanel({ messages, onSend, isStreaming, streamingContent, provider }: HubChatPanelProps) {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages or streaming content
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamingContent]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;
    onSend(input.trim());
    setInput('');
  };

  const modelLabel = MODEL_LABELS[provider ?? 'anthropic'] ?? 'Claude';

  return (
    <div className="w-80 flex flex-col bg-white shrink-0 border-l border-zinc-50">
      <div className="p-4 border-b border-zinc-50 flex items-center justify-between bg-zinc-50/20">
        <div className="flex items-center gap-2">
          <div className={`w-1.5 h-1.5 rounded-full ${isStreaming ? 'bg-emerald-500 animate-pulse' : 'bg-slate-900'}`} />
          <span className="text-[10px] font-bold text-zinc-800 uppercase tracking-widest">AI Analyst</span>
        </div>
        <span className="text-[9px] text-slate-400 px-1.5 py-0.5 rounded bg-slate-50 font-medium">{modelLabel}</span>
      </div>

      {/* Chat History */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[90%] px-3 py-2 rounded-2xl text-[12px] leading-relaxed shadow-sm ${
              msg.role === 'user'
                ? 'bg-slate-900 text-white rounded-tr-none'
                : 'bg-zinc-50 text-zinc-600 rounded-tl-none border border-zinc-100'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}

        {/* Streaming content */}
        {isStreaming && streamingContent && (
          <div className="flex justify-start">
            <div className="max-w-[90%] px-3 py-2 rounded-2xl rounded-tl-none bg-zinc-50 text-zinc-600 border border-zinc-100 shadow-sm text-[12px] leading-relaxed">
              {streamingContent}
              <span className="inline-block w-1 h-3 bg-slate-400 ml-0.5 animate-pulse" />
            </div>
          </div>
        )}

        {/* Thinking indicator */}
        {isStreaming && !streamingContent && (
          <div className="flex justify-start">
            <div className="px-4 py-2.5 rounded-2xl rounded-tl-none bg-zinc-50 border border-zinc-100 shadow-sm flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
      </div>

      {/* Chat Input */}
      <div className="p-4 border-t border-zinc-50">
        <form onSubmit={handleSubmit} className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask for more research..."
            disabled={isStreaming}
            className="w-full pl-4 pr-10 py-2.5 bg-zinc-50 border border-zinc-100 rounded-xl text-[12px] focus:outline-none focus:ring-1 focus:ring-slate-200 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isStreaming || !input.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center text-zinc-400 hover:text-zinc-900 transition-colors disabled:opacity-30"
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
  );
}
