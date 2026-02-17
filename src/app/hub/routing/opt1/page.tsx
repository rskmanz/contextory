'use client';

import React, { useState } from 'react';
import { RoutingOptionLayout } from '@/components/hub/routing/RoutingOptionLayout';
import { HubSidebar } from '@/components/hub';
import { RoutingGraph } from '@/components/hub/routing/RoutingGraph';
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
      { step: 'classify', label: 'Classify Priority', prompt: '...', tool: 'ai-classify' },
      { step: 'create-tasks', label: 'Create Tasks', prompt: '...', tool: 'task-create', config: { project: 'Product' } },
      { step: 'notify', label: 'Notify Slack', prompt: '...', tool: 'slack' },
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
      { step: 'crossref', label: 'Cross-Reference', prompt: '...', tool: 'ai-analyze' },
      { step: 'store', label: 'Store in Knowledge', prompt: '...', tool: 'knowledge-base' },
    ],
  },
];

export default function RoutingOption1Page() {
  const [selectedRuleId, setSelectedRuleId] = useState(DEMO_RULES[0].id);
  const selectedRule = DEMO_RULES.find(r => r.id === selectedRuleId) || DEMO_RULES[0];

  return (
    <RoutingOptionLayout
      title="Graph Editor"
      subtitle="Theme 1: Visual & Engineering-Focused"
    >
      <div className="flex h-full">
        {/* Compact Sidebar */}
        <HubSidebar width="w-72" className="z-10 border-r border-zinc-200">
          <div className="p-4 space-y-2">
            <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest px-2 mb-4">Your Pipelines</div>
            {DEMO_RULES.map(rule => (
              <button
                key={rule.id}
                onClick={() => setSelectedRuleId(rule.id)}
                className={`w-full text-left p-3 rounded-xl transition-all border ${selectedRuleId === rule.id
                    ? 'bg-white border-zinc-200 shadow-sm'
                    : 'hover:bg-zinc-50/50 border-transparent'
                  }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold text-zinc-500 bg-zinc-100 px-1.5 py-0.5 rounded">{rule.tag}</span>
                  <div className={`w-1.5 h-1.5 rounded-full ${rule.status === 'active' ? 'bg-emerald-400' : 'bg-zinc-300'}`} />
                </div>
                <div className="text-[12px] font-semibold text-zinc-800">{rule.name}</div>
              </button>
            ))}
          </div>
        </HubSidebar>

        {/* Main Canvas */}
        <div className="flex-1 bg-zinc-50 h-full relative">
          <RoutingGraph rule={selectedRule} />
        </div>
      </div>
    </RoutingOptionLayout>
  );
}
