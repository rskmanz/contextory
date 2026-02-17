'use client';

import React from 'react';
import { KnowledgeOptionLayout } from '@/components/hub/knowledge/KnowledgeOptionLayout';

export default function KnowledgeOption3Page() {
    return (
        <div className="h-full flex flex-col bg-white text-zinc-900 font-sans selection:bg-[#5E6AD2]/20 selection:text-[#5E6AD2]">
            {/* Header - Light Mode */}
            <div className="h-12 px-5 flex items-center justify-between border-b border-zinc-100 shrink-0 bg-white">
                <div className="flex items-center gap-4">
                    <a href="/hub/knowledge" className="text-zinc-400 hover:text-zinc-800 text-[13px] font-medium flex items-center gap-2 transition-colors">
                        <span className="text-zinc-400">←</span> Back
                    </a>
                    <div className="h-4 w-px bg-zinc-100" />
                    <span className="text-zinc-800 text-[13px] font-medium">Knowledge & Assets</span>
                </div>
                <div className="flex bg-zinc-50 p-0.5 rounded-md border border-zinc-200">
                    <a href="/hub/knowledge/opt1" className="px-3 py-1 text-[11px] font-medium text-zinc-500 hover:text-zinc-800">Visual</a>
                    <a href="/hub/knowledge/opt2" className="px-3 py-1 text-[11px] font-medium text-zinc-500 hover:text-zinc-800">Text</a>
                    <span className="px-3 py-1 text-[11px] font-medium text-white bg-zinc-800 rounded-[4px] shadow-sm">Data</span>
                </div>
            </div>

            <div className="flex-1 flex flex-col font-sans">
                {/* Path Header */}
                <div className="h-10 border-b border-zinc-100 bg-zinc-50/30 flex items-center px-6 gap-2 text-[13px]">
                    <span className="text-zinc-400 hover:text-zinc-800 transition-colors cursor-pointer">root</span>
                    <span className="text-zinc-300">/</span>
                    <span className="text-zinc-400 hover:text-zinc-800 transition-colors cursor-pointer">product</span>
                    <span className="text-zinc-300">/</span>
                    <span className="text-zinc-800 font-semibold">strategy</span>
                </div>

                <div className="flex items-center border-b border-zinc-100 bg-white sticky top-0 px-6 py-2">
                    <div className="flex-1 text-[11px] font-semibold text-zinc-400">NAME</div>
                    <div className="w-32 text-[11px] font-semibold text-zinc-400">SIZE</div>
                    <div className="w-32 text-[11px] font-semibold text-zinc-400">TYPE</div>
                    <div className="w-32 text-[11px] font-semibold text-zinc-400 text-right">MODIFIED</div>
                </div>

                <div className="flex-1 overflow-y-auto bg-white px-2">
                    {[
                        { name: 'q3_roadmap.md', size: '12 KB', type: 'Markdown', date: 'Oct 24' },
                        { name: 'api_specs.json', size: '45 KB', type: 'JSON', date: 'Oct 23' },
                        { name: 'user_research_summary.pdf', size: '2.4 MB', type: 'PDF', date: 'Oct 22' },
                        { name: 'competitor_analysis.docx', size: '15 MB', type: 'Document', date: 'Oct 20' },
                        { name: 'brand_assets_v2.zip', size: '150 MB', type: 'Archive', date: 'Oct 19' },
                    ].map((file, i) => (
                        <div key={i} className="flex items-center h-[36px] px-4 rounded-[4px] hover:bg-zinc-50 group transition-colors cursor-pointer">
                            <div className="flex-1 flex items-center gap-3">
                                <span className="text-base text-zinc-400 group-hover:text-zinc-600">
                                    {file.type === 'Folder' ? '📁' : '📄'}
                                </span>
                                <span className="text-[13px] text-zinc-700 font-medium group-hover:text-zinc-900">{file.name}</span>
                            </div>
                            <div className="w-32 text-[12px] text-zinc-400 font-mono">{file.size}</div>
                            <div className="w-32 text-[12px] text-zinc-400">{file.type}</div>
                            <div className="w-32 text-[12px] text-zinc-400 text-right">{file.date}</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
