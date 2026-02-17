'use client';

import React, { useState, useRef, useEffect } from 'react';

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

export function HubChatPanel({ messages, onSend, isStreaming, streamingContent }: HubChatPanelProps) {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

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

  return (
    <div className="w-[320px] flex flex-col bg-white shrink-0 h-full">
      <div className="h-11 px-4 flex items-center border-b border-zinc-100 bg-white shrink-0">
        <div className="flex items-center gap-2">
          {isStreaming && (
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          )}
          <span className="text-[13px] font-semibold text-zinc-800">AI Chat</span>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 no-scrollbar">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-lg p-3 text-[13px] leading-relaxed ${
              msg.role === 'user'
                ? 'bg-[#5E6AD2] text-white'
                : 'bg-zinc-50 text-zinc-700 border border-zinc-100'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}

        {isStreaming && streamingContent && (
          <div className="flex justify-start">
            <div className="max-w-[85%] rounded-lg p-3 bg-zinc-50 text-zinc-700 border border-zinc-100 text-[13px] leading-relaxed">
              {streamingContent}
              <span className="inline-block w-1 h-3 bg-zinc-400 ml-0.5 animate-pulse" />
            </div>
          </div>
        )}

        {isStreaming && !streamingContent && (
          <div className="flex justify-start">
            <div className="rounded-lg p-3 bg-zinc-50 border border-zinc-100 flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-zinc-100 bg-white shrink-0">
        <form onSubmit={handleSubmit} className="relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            placeholder="Ask anything..."
            disabled={isStreaming}
            className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-3 pr-10 text-[13px] text-zinc-800 placeholder-zinc-300 focus:outline-none focus:border-zinc-300 transition-colors resize-none h-16 no-scrollbar disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isStreaming || !input.trim()}
            className="absolute right-2 bottom-2 p-1.5 bg-[#5E6AD2] text-white rounded-md hover:bg-[#4F5BC0] transition-colors disabled:opacity-30"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
          </button>
        </form>
      </div>
    </div>
  );
}
