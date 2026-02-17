'use client';

import React from 'react';
import { IdeasOptionLayout } from '@/components/hub/ideas/IdeasOptionLayout';

export default function IdeasOption2Page() {
    return (
        <IdeasOptionLayout
            title="Daily Capture"
            subtitle="Theme 2: Journal & Scratchpad"
        >
            <div className="h-full max-w-3xl mx-auto bg-white border-x border-zinc-100 flex flex-col shadow-[0_0_50px_rgba(0,0,0,0.02)]">
                <div className="p-12 pb-4">
                    <h1 className="text-4xl font-serif text-zinc-900 mb-2">Tuesday, Oct 24</h1>
                    <p className="text-zinc-400 font-serif italic">What's on your mind today?</p>
                </div>

                <div className="flex-1 overflow-y-auto px-12 py-6 font-serif text-lg leading-relaxed text-zinc-700 space-y-6">
                    <p>
                        Had a thought about the <span className="text-indigo-600 bg-indigo-50 px-1 rounded cursor-pointer hover:bg-indigo-100">#routing</span> logic. We should probably move the trigger validation to the edge function instead of the core handler. It would save ~200ms on cold starts.
                    </p>
                    <p>
                        Meeting with <span className="text-emerald-600 bg-emerald-50 px-1 rounded cursor-pointer hover:bg-emerald-100">@Alex</span> went well. Key takeaways:
                    </p>
                    <ul className="list-disc pl-5 space-y-2">
                        <li>Need to refine the mobile view for the Tasks board.</li>
                        <li>Dark mode is a must-have for the Q4 release.</li>
                        <li>Users are confused about the difference between "Global" and "Project" rules.</li>
                    </ul>
                    <p>
                        <span className="font-bold text-zinc-900 block mt-6 mb-2 text-sm uppercase tracking-widest font-sans">Quick Capture</span>
                        <div className="p-4 bg-zinc-50 rounded-lg border border-zinc-100 font-mono text-sm text-zinc-600">
                  // Paste code snippets or raw JSON here...
                        </div>
                    </p>
                </div>

                <div className="p-6 border-t border-zinc-100 bg-white">
                    <input
                        type="text"
                        placeholder="Type to capture..."
                        className="w-full text-lg font-serif placeholder-zinc-300 border-none focus:ring-0 p-0"
                        autoFocus
                    />
                </div>
            </div>
        </IdeasOptionLayout>
    );
}
