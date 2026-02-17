'use client';

import React, { useState } from 'react';
import { RoutingOptionLayout } from '@/components/hub/routing/RoutingOptionLayout';
import { LinearIcons } from '@/components/hub/LinearIcons';
import { RoutingRule } from '@/types';

// Mock Data
const DEMO_RULES: RoutingRule[] = [
    {
        id: 'rule-meeting',
        name: 'Meeting Processor',
        tag: '#meeting',
        description: 'Extract action items and decisions from meeting notes.',
        outputTarget: 'both',
        status: 'active',
        scope: 'global',
        trigger: { type: 'tag-match', value: '#meeting' },
        pipeline: [
            { step: 'extract', label: 'Extract Decisions', prompt: '...', tool: 'ai-extract' },
            { step: 'create-tasks', label: 'Create Tasks', prompt: '...', tool: 'task-create', config: { project: 'Product' } },
        ],
    },
    {
        id: 'rule-research',
        name: 'Research Router',
        tag: '#research',
        description: 'Summarize research findings and store in knowledge base.',
        outputTarget: 'knowledge',
        status: 'active',
        scope: 'global',
        trigger: { type: 'on-create', value: 'Research' },
        pipeline: [
            { step: 'summarize', label: 'Generate Summary', prompt: '...', tool: 'ai-summarize' },
            { step: 'store', label: 'Store in Knowledge', prompt: '...', tool: 'knowledge-base' },
        ],
    },
];

export default function RoutingOption4Page() {
    const [selectedRuleId, setSelectedRuleId] = useState(DEMO_RULES[0].id);
    const selectedRule = DEMO_RULES.find(r => r.id === selectedRuleId) || DEMO_RULES[0];

    return (
        <RoutingOptionLayout
            title="Routing (Refined)"
            subtitle="Theme 4: Current Layout + Polish"
        >
            <div className="flex h-full bg-zinc-50">
                {/* Sidebar List - Refined */}
                <div className="w-80 bg-white border-r border-zinc-200 flex flex-col">
                    <div className="p-4 border-b border-zinc-100 flex justify-between items-center">
                        <h2 className="text-sm font-bold text-zinc-800">Rules</h2>
                        <button className="text-zinc-400 hover:text-zinc-600 transition-colors"><LinearIcons.Plus /></button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-3 space-y-2">
                        {DEMO_RULES.map(rule => (
                            <button
                                key={rule.id}
                                onClick={() => setSelectedRuleId(rule.id)}
                                className={`w-full text-left p-4 rounded-xl transition-all border group ${selectedRuleId === rule.id
                                        ? 'bg-zinc-50 border-zinc-200 shadow-sm'
                                        : 'bg-white border-transparent hover:border-zinc-200 hover:bg-zinc-50/50'
                                    }`}
                            >
                                <div className="flex justify-between items-center mb-1.5">
                                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">{rule.tag}</span>
                                    <div className={`w-1.5 h-1.5 rounded-full ${rule.status === 'active' ? 'bg-emerald-400' : 'bg-zinc-300'}`} />
                                </div>
                                <h3 className={`text-sm font-semibold mb-1 ${selectedRuleId === rule.id ? 'text-zinc-900' : 'text-zinc-700'}`}>{rule.name}</h3>
                                <p className="text-[11px] text-zinc-400 line-clamp-2 leading-relaxed opacity-80 group-hover:opacity-100">{rule.description}</p>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Detail View - Refined */}
                <div className="flex-1 p-8 overflow-y-auto">
                    <div className="max-w-3xl mx-auto space-y-6">

                        {/* Header Card */}
                        <div className="bg-white rounded-2xl p-8 border border-zinc-200 shadow-sm">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100 flex items-center justify-center text-xl shadow-sm">
                                    ⚡️
                                </div>
                                <div>
                                    <h1 className="text-xl font-bold text-zinc-900">{selectedRule.name}</h1>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="px-2 py-0.5 rounded-md bg-zinc-100 text-[10px] font-bold text-zinc-500 border border-zinc-200">{selectedRule.tag}</span>
                                        <span className="text-xs text-zinc-400">•</span>
                                        <span className="text-xs text-zinc-500">Last run 2 mins ago</span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest pl-1">Pipeline Steps</h3>
                                {selectedRule.pipeline.map((step, i) => (
                                    <div key={i} className="flex items-start gap-4 p-4 rounded-xl bg-zinc-50 border border-zinc-100 relative group hover:border-zinc-200 hover:shadow-sm transition-all">
                                        <div className="w-6 h-6 rounded-full bg-white border border-zinc-200 flex items-center justify-center text-[10px] font-bold text-zinc-500 shadow-sm z-10">
                                            {i + 1}
                                        </div>
                                        {i < selectedRule.pipeline.length - 1 && (
                                            <div className="absolute left-[27px] top-8 bottom-[-24px] w-px bg-zinc-200 z-0" />
                                        )}
                                        <div>
                                            <h4 className="text-sm font-bold text-zinc-800 flex items-center gap-2">
                                                {step.label}
                                                <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-white border border-zinc-200 text-zinc-400 font-normal">{step.tool}</span>
                                            </h4>
                                            <p className="text-xs text-zinc-500 mt-1 font-medium">{step.prompt.substring(0, 100) || 'No prompt configured'}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Logs Card */}
                        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
                            <div className="px-6 py-4 border-b border-zinc-100 bg-zinc-50/50 flex justify-between items-center">
                                <h3 className="text-xs font-bold text-zinc-900 uppercase tracking-widest">Recent Activity</h3>
                                <button className="text-xs text-zinc-500 hover:text-zinc-800 font-medium">View All</button>
                            </div>
                            <div className="divide-y divide-zinc-50">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="px-6 py-3 flex items-center justify-between hover:bg-zinc-50 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.4)]" />
                                            <span className="text-xs font-semibold text-zinc-700">Processed meeting notes</span>
                                        </div>
                                        <span className="text-[10px] font-mono text-zinc-400 text-right">09:4{i} AM</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </RoutingOptionLayout>
    );
}
