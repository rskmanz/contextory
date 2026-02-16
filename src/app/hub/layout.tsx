'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
    {
        href: '/hub/ideas', label: 'New', icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18h6" /><path d="M10 22h4" />
                <path d="M12 2a7 7 0 0 1 4 12.9V17a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1v-2.1A7 7 0 0 1 12 2z" />
            </svg>
        )
    },
    {
        href: '/hub/routing', label: 'Routing', icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
        )
    },
    {
        href: '/hub/tasks', label: 'Tasks', icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
            </svg>
        )
    },
    {
        href: '/hub/knowledge', label: 'Knowledge', icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
        )
    },
    {
        href: '/hub/projects', label: 'Projects', icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
            </svg>
        )
    },
];

export default function HubLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    return (
        <div className="flex h-screen bg-white font-sans overflow-hidden">
            {/* Sidebar */}
            <aside className="w-[52px] hover:w-48 transition-all duration-200 bg-white border-r border-zinc-100 flex flex-col group overflow-hidden">
                {/* Logo */}
                <div className="h-14 flex items-center px-3.5 border-b border-zinc-50">
                    <Link href="/hub" className="flex items-center gap-3 shrink-0">
                        <div className="w-6 h-6 rounded-md bg-slate-900 flex items-center justify-center flex-shrink-0">
                            <span className="text-white text-[10px] font-bold">C</span>
                        </div>
                        <span className="text-sm font-semibold text-zinc-800 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                            Contextory
                        </span>
                    </Link>
                </div>

                {/* Navigation */}
                <nav className="flex-1 py-3 px-2 space-y-0.5">
                    {NAV_ITEMS.map((item) => {
                        const isActive = pathname.startsWith(item.href);
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-3 px-2.5 py-2.5 rounded-lg transition-all ${isActive
                                    ? 'bg-slate-900 text-white shadow-lg'
                                    : 'text-zinc-400 hover:text-zinc-800 hover:bg-zinc-50'
                                    }`}
                            >
                                <div className="flex-shrink-0">{item.icon}</div>
                                <span className="text-[14px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                    {item.label}
                                </span>
                            </Link>
                        );
                    })}
                </nav>

                {/* Bottom */}
                <div className="px-2 py-3 border-t border-zinc-50">
                    <Link
                        href="/settings"
                        className="flex items-center gap-3 px-2.5 py-2 rounded-lg text-zinc-300 hover:text-zinc-600 hover:bg-zinc-50 transition-all"
                    >
                        <svg className="flex-shrink-0" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                        </svg>
                        <span className="text-[13px] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                            Settings
                        </span>
                    </Link>
                </div>
            </aside>

            {/* Main */}
            <main className="flex-1 overflow-hidden">
                {children}
            </main>
        </div>
    );
}
