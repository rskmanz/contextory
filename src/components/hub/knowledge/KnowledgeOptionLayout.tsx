'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function KnowledgeOptionLayout({ children, title, subtitle }: { children: React.ReactNode, title: string, subtitle: string }) {
    const pathname = usePathname();

    return (
        <div className="flex h-full bg-white overflow-hidden flex-col">
            {/* Prototype Switcher Header */}
            <div className="h-14 px-6 flex items-center justify-between border-b border-zinc-100 bg-white shrink-0 z-50">
                <div className="flex items-center gap-4">
                    <Link href="/hub/knowledge" className="text-zinc-400 hover:text-zinc-800 transition-colors flex items-center gap-1">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
                        <span className="text-xs font-medium">Back</span>
                    </Link>
                    <div className="h-4 w-[1px] bg-zinc-200" />
                    <div>
                        <h1 className="text-sm font-bold text-zinc-900 leading-none">{title}</h1>
                        <p className="text-[10px] text-zinc-400 font-medium tracking-wide uppercase mt-0.5">{subtitle}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2 bg-zinc-50 p-1 rounded-lg border border-zinc-100">
                    <Link
                        href="/hub/knowledge/opt1"
                        className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all ${pathname === '/hub/knowledge/opt1' ? 'bg-white text-emerald-600 shadow-sm border border-zinc-100' : 'text-zinc-400 hover:text-zinc-600'}`}
                    >
                        Visual Graph
                    </Link>
                    <Link
                        href="/hub/knowledge/opt2"
                        className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all ${pathname === '/hub/knowledge/opt2' ? 'bg-white text-indigo-600 shadow-sm border border-zinc-100' : 'text-zinc-400 hover:text-zinc-600'}`}
                    >
                        Wiki / Doc
                    </Link>
                    <Link
                        href="/hub/knowledge/opt3"
                        className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all ${pathname === '/hub/knowledge/opt3' ? 'bg-white text-zinc-900 shadow-sm border border-zinc-100' : 'text-zinc-400 hover:text-zinc-600'}`}
                    >
                        Linear Style
                    </Link>
                    <div className="w-px h-3 bg-zinc-200 mx-1" />
                    <Link
                        href="/hub/knowledge/opt4"
                        className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all ${pathname === '/hub/knowledge/opt4' ? 'bg-white text-emerald-600 shadow-sm border border-zinc-100' : 'text-emerald-600/60 hover:text-emerald-600'}`}
                    >
                        Refined
                    </Link>
                    <Link
                        href="/hub/knowledge/opt5"
                        className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all ${pathname === '/hub/knowledge/opt5' ? 'bg-white text-blue-600 shadow-sm border border-zinc-100' : 'text-blue-600/60 hover:text-blue-600'}`}
                    >
                        Two-View
                    </Link>
                </div>
            </div>

            <div className="flex-1 overflow-hidden relative">
                {children}
            </div>
        </div>
    );
}
