'use client';

import React, { useState } from 'react';
import { RoutingOptionLayout } from '@/components/hub/routing/RoutingOptionLayout';
import { RoutingRecipeList } from '@/components/hub/routing/RoutingRecipeList';
import { RoutingRule } from '@/types';

const DEMO_RULES: RoutingRule[] = [
  {
    id: 'rule-meeting',
    name: 'Meeting Notes Processor',
    tag: '#meeting',
    description: 'Meeting notes workflow',
    outputTarget: 'both',
    status: 'active',
    scope: 'global',
    trigger: { type: 'tag-match', value: '#meeting' },
    pipeline: [
      { step: 'extract', label: 'Extract Decisions', prompt: 'Find all decisions made in the meeting and list them clearly.', tool: 'ai-extract' },
      { step: 'create-tasks', label: 'Create Tasks', prompt: 'Convert decisions into tasks.', tool: 'task-create', config: { project: 'Product' } },
      { step: 'notify', label: 'Notify Team', prompt: 'Send summary to Slack.', tool: 'slack' },
    ],
  },
  {
    id: 'rule-research',
    name: 'Research Assistant',
    tag: '#research',
    description: 'Research workflow',
    outputTarget: 'knowledge',
    status: 'active',
    scope: 'global',
    trigger: { type: 'on-create', value: 'Research' },
    pipeline: [
      { step: 'summarize', label: 'Summarize Findings', prompt: 'Create a concise summary.', tool: 'ai-summarize' },
      { step: 'store', label: 'Save to Knowledge Base', prompt: 'Store in the Research folder.', tool: 'knowledge-base' },
    ],
  },
];

export default function RoutingOption2Page() {
  const [selectedRuleId, setSelectedRuleId] = useState(DEMO_RULES[0].id);
  const selectedRule = DEMO_RULES.find(r => r.id === selectedRuleId) || DEMO_RULES[0];

  return (
    <RoutingOptionLayout
      title="Natural Language Builder"
      subtitle="Theme 2: Document & Reading-Focused"
    >
      <div className="flex h-full bg-[#FAFAFA]">
        {/* Sidebar - List of Recipes */}
        <div className="w-64 border-r border-zinc-200 bg-white pt-6 px-4">
          <div className="text-xs font-serif font-bold text-zinc-900 mb-6 px-2">My Recipies</div>
          <div className="space-y-1">
            {DEMO_RULES.map(rule => (
              <button
                key={rule.id}
                onClick={() => setSelectedRuleId(rule.id)}
                className={`w-full text-left px-3 py-2 rounded-md transition-colors flex items-center gap-3 ${selectedRuleId === rule.id
                    ? 'bg-zinc-100 text-zinc-900 font-medium'
                    : 'text-zinc-500 hover:bg-zinc-50 hover:text-zinc-700'
                  }`}
              >
                <span className="text-sm">{rule.tag === '#meeting' ? '🗓️' : '🔬'}</span>
                <span className="text-[13px]">{rule.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Main Content - Readable Recipe */}
        <div className="flex-1 overflow-y-auto p-12">
          <RoutingRecipeList rule={selectedRule} />
        </div>
      </div>
    </RoutingOptionLayout>
  );
}
