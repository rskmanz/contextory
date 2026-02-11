'use client';

import React, { useState } from 'react';
import { AIChatPanel } from '@/components/AIChatPanel';

const ROUTING_RULES = [
    {
        id: 'r1',
        tag: '#research',
        name: 'Intelligence Discovery',
        description: 'Automated synthesis of research papers and web intelligence.',
        pipeline: [
            { step: 'Analysis', label: 'Cross-reference and validate sources' },
            { step: 'Synthesis', label: 'Generate multi-perspective summary' },
            { step: 'Integration', label: 'Append to Knowledge Hub root' }
        ],
        status: 'active'
    },
    {
        id: 'r2',
        tag: '#meeting',
        name: 'Execution Alignment',
        description: 'Converts raw meeting transcripts into actionable items.',
        pipeline: [
            { step: 'Structure', label: 'Identify core decisions and sentiment' },
            { step: 'Extraction', label: 'Identify and prioritize task nodes' },
            { step: 'Assignment', label: 'Sync to Tasks Hub with owners' }
        ],
        status: 'active'
    },
    {
        id: 'r3',
        tag: '#competitor',
        name: 'Market Intelligence',
        description: 'Maintains competitive differentiation mapping.',
        pipeline: [
            { step: 'Mapping', label: 'Compare capabilities vs peer group' },
            { step: 'Insight', label: 'Highlight differentiation drift' },
            { step: 'Strategy', label: 'Update Strategic Roadmap' }
        ],
        status: 'standby'
    },
    {
        id: 'r4',
        tag: '#product-idea',
        name: 'Product Inception',
        description: 'Explores technical and market viability for new concepts.',
        pipeline: [
            { step: 'Feasibility', label: 'Technical risk and resource assessment' },
            { step: 'Drafting', label: 'Generate Phase 0 PRD' },
            { step: 'Pitch', label: 'Compose executive summary' }
        ],
        status: 'active'
    }
];

const ROUTING_HISTORY = [
    { id: 'h1', source: 'Internal Memo v2', tag: '#research', target: 'Knowledge Hub', status: 'completed', timestamp: '12m ago' },
    { id: 'h2', source: 'Weekly Sync Transcript', tag: '#meeting', target: 'Tasks Hub', status: 'processing', timestamp: 'Now' },
    { id: 'h3', source: 'Benchmark Analysis', tag: '#competitor', target: 'Knowledge Hub', status: 'completed', timestamp: '2h ago' },
];

export default function RoutingPage() {
    const [selectedRuleId, setSelectedRuleId] = useState<string | null>('r1');
    const selectedRule = ROUTING_RULES.find(r => r.id === selectedRuleId);

    return (
        <div className="flex h-full bg-white overflow-hidden">
            {/* Column 1: Routing Engine Rules */}
            <div className="w-80 border-r border-zinc-100 flex flex-col bg-white z-20">
                <div className="h-16 px-8 flex items-center border-b border-zinc-50 shrink-0" />

                <div className="flex-1 overflow-y-auto py-8 px-5 no-scrollbar space-y-2">
                    <div className="px-3 mb-6">
                        <span className="text-[9px] font-black text-zinc-300 uppercase tracking-[0.2em]">Active Skills</span>
                    </div>

                    {ROUTING_RULES.map((rule) => (
                        <button
                            key={rule.id}
                            onClick={() => setSelectedRuleId(rule.id)}
                            className={`w-full text-left p-4 rounded-2xl transition-all group ${selectedRuleId === rule.id
                                    ? 'bg-slate-900 text-white shadow-xl -translate-y-0.5'
                                    : 'hover:bg-zinc-50 text-zinc-400'
                                }`}
                        >
                            <div className="flex items-center justify-between mb-2">
                                <span className={`text-[10px] font-black tracking-widest uppercase ${selectedRuleId === rule.id ? 'text-slate-400' : 'text-zinc-300'}`}>
                                    {rule.tag}
                                </span>
                                <div className={`w-1.5 h-1.5 rounded-full ${rule.status === 'active' ? 'bg-slate-500 animate-pulse' : 'bg-zinc-100'}`} />
                            </div>
                            <span className={`text-[13px] font-bold block leading-tight ${selectedRuleId === rule.id ? 'text-white' : 'text-slate-900'}`}>
                                {rule.name}
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Column 2: Pipeline Visualization & Monitor */}
            <div className="flex-1 flex flex-col bg-white min-w-0 relative">
                <div className="h-16 px-10 border-b border-zinc-50 flex items-center shrink-0" />

                <div className="flex-1 overflow-y-auto p-16 no-scrollbar">
                    {selectedRule ? (
                        <div className="max-w-3xl space-y-24">
                            {/* Skill Header */}
                            <div className="space-y-6">
                                <div className="text-[10px] font-black text-zinc-300 uppercase tracking-[0.4em]">Strategic Path</div>
                                <h1 className="text-5xl font-extrabold text-slate-900 tracking-tighter leading-tight">
                                    {selectedRule.name}
                                </h1>
                                <p className="text-zinc-500 text-lg max-w-xl leading-relaxed">
                                    {selectedRule.description}
                                </p>
                            </div>

                            {/* Pipeline / Skill Map */}
                            <div className="space-y-10 relative">
                                <div className="absolute left-6 top-8 bottom-8 w-px bg-zinc-100" />

                                {selectedRule.pipeline.map((step, idx) => (
                                    <div key={idx} className="flex gap-10 items-start relative z-10">
                                        <div className="w-12 h-12 rounded-2xl bg-white border border-zinc-100 shadow-sm flex items-center justify-center shrink-0">
                                            <span className="text-[10px] font-black text-slate-900">0{idx + 1}</span>
                                        </div>
                                        <div className="space-y-1 pt-2">
                                            <div className="text-[9px] font-black text-zinc-300 uppercase tracking-[0.2em]">{step.step}</div>
                                            <div className="text-[15px] font-bold text-slate-900">{step.label}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Recent Activity Mini-Monitor */}
                            <div className="space-y-10 pt-10 border-t border-zinc-50">
                                <div className="text-[10px] font-black text-zinc-300 uppercase tracking-[0.4em]">Routing Pipeline Monitor</div>
                                <div className="space-y-4">
                                    {ROUTING_HISTORY.filter(h => h.tag === selectedRule.tag || selectedRuleId === 'r1').map((log) => (
                                        <div key={log.id} className="flex items-center justify-between p-6 rounded-3xl bg-zinc-50/50 border border-zinc-50">
                                            <div className="flex items-center gap-6">
                                                <div className="w-2 h-2 rounded-full bg-slate-900" />
                                                <div className="flex flex-col">
                                                    <span className="text-[13px] font-bold text-slate-900">{log.source}</span>
                                                    <span className="text-[10px] text-zinc-400 font-medium uppercase tracking-widest">{log.target}</span>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-6">
                                                <span className="text-[10px] text-zinc-300 font-bold uppercase tracking-widest">{log.timestamp}</span>
                                                <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${log.status === 'completed' ? 'bg-zinc-100 text-zinc-400' : 'bg-slate-900 text-white'
                                                    }`}>
                                                    {log.status}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="h-full flex items-center justify-center opacity-10">
                            <div className="w-2 h-2 rounded-full bg-slate-900 animate-pulse" />
                        </div>
                    )}
                </div>
            </div>

            {/* Column 3: Global AI Analyst */}
            <AIChatPanel />
        </div>
    );
}
