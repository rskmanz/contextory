'use client';

import React, { useState } from 'react';
import { RoutingRule } from '@/types';

const DEMO_RULES: RoutingRule[] = [
  {
    id: 'rule-meeting',
    name: 'Meeting_Processor',
    tag: '#meeting',
    description: 'Auto-extract tasks from meeting notes',
    outputTarget: 'both',
    status: 'active',
    scope: 'global',
    trigger: { type: 'tag-match', value: '#meeting' },
    pipeline: [
      { step: 'extract', label: 'Extract Decisions', prompt: '', tool: 'ai-extract' },
    ],
  },
  {
    id: 'rule-research',
    name: 'Research_Ingestion',
    tag: '#research',
    description: 'Ingest research PDFs into vector DB',
    outputTarget: 'knowledge',
    status: 'active',
    scope: 'global',
    trigger: { type: 'on-create', value: 'Research' },
    pipeline: [
      { step: 'store', label: 'Vector Store', prompt: '', tool: 'knowledge-base' },
    ],
  },
];

const DEMO_LOGS: any[] = [
  { id: 'L-9923', event: 'Workflow Triggered', source: 'Meeting Notes.md', status: 'Success', duration: '240ms', time: '10:42 AM' },
  { id: 'L-9922', event: 'Step Failed: Extract', source: 'Q3_Plan.pdf', status: 'Failed', duration: '12s', time: '10:41 AM' },
  { id: 'L-9921', event: 'Workflow Triggered', source: 'Daily_Sync.txt', status: 'Success', duration: '150ms', time: '10:38 AM' },
  { id: 'L-9920', event: 'New File Detected', source: 'Archive.zip', status: 'Ignored', duration: '10ms', time: '09:12 AM' },
];

export default function RoutingOption3Page() {
  const [selectedRuleId, setSelectedRuleId] = useState(DEMO_RULES[0].id);

  return (
    <div className="h-full flex flex-col bg-white text-zinc-900 font-sans">
      {/* Header - Linear Style (Light) */}
      <div className="h-12 px-5 flex items-center justify-between border-b border-zinc-100 shrink-0 bg-white">
        <div className="flex items-center gap-4">
          <a href="/hub/routing" className="text-zinc-400 hover:text-zinc-800 text-[13px] font-medium flex items-center gap-2 transition-colors">
            <span className="text-zinc-400">←</span> Back
          </a>
          <div className="h-4 w-px bg-zinc-100" />
          <span className="text-zinc-800 text-[13px] font-medium">Routing Intelligence</span>
        </div>
        <div className="flex bg-zinc-50 p-0.5 rounded-md border border-zinc-200">
          <a href="/hub/routing/opt1" className="px-3 py-1 text-[11px] font-medium text-zinc-500 hover:text-zinc-800">Visual</a>
          <a href="/hub/routing/opt2" className="px-3 py-1 text-[11px] font-medium text-zinc-500 hover:text-zinc-800">Text</a>
          <span className="px-3 py-1 text-[11px] font-medium text-white bg-zinc-800 rounded-[4px] shadow-sm">Data</span>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar List */}
        <div className="w-64 border-r border-zinc-100 bg-zinc-50/50 flex flex-col pt-4">
          <div className="px-4 mb-2">
            <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Active Workflows</h3>
          </div>
          <div className="px-2 space-y-0.5">
            {DEMO_RULES.map(rule => (
              <button
                key={rule.id}
                onClick={() => setSelectedRuleId(rule.id)}
                className={`w-full text-left px-3 py-1.5 rounded-[4px] flex items-center justify-between group transition-colors ${selectedRuleId === rule.id
                    ? 'bg-white text-zinc-900 shadow-sm border border-zinc-200'
                    : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 border border-transparent'
                  }`}
              >
                <span className="text-[13px] font-medium truncate">{rule.name}</span>
                <div className={`w-1.5 h-1.5 rounded-full ${rule.status === 'active' ? 'bg-[#5E6AD2]' : 'bg-zinc-400'}`} />
              </button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col bg-white">
          {/* Stats / Graph Area */}
          <div className="h-1/3 border-b border-zinc-100 p-6 bg-white">
            <h2 className="text-sm font-semibold text-zinc-800 mb-4">Throughput (Last 24h)</h2>
            <div className="w-full h-32 flex items-end gap-1 pb-2 border-b border-zinc-100 relative">
              {[40, 60, 35, 70, 50, 90, 45, 60, 80, 55, 85, 95, 60, 40, 60, 35, 70, 50, 90, 45, 60, 80, 55, 85, 95, 60].map((h, i) => (
                <div
                  key={i}
                  className="flex-1 bg-[#5E6AD2] hover:bg-[#7882E0] transition-colors rounded-t-[1px] opacity-80"
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
          </div>

          {/* Log List (Linear Style) */}
          <div className="flex-1 overflow-y-auto">
            <div className="px-6 py-3 border-b border-zinc-100 flex justify-between items-center sticky top-0 bg-white/95 backdrop-blur z-10">
              <h3 className="text-sm font-semibold text-zinc-800">Execution Logs</h3>
              <div className="flex gap-2">
                <button className="text-xs text-zinc-400 hover:text-zinc-800 transition-colors">Filter</button>
                <button className="text-xs text-zinc-400 hover:text-zinc-800 transition-colors">Export</button>
              </div>
            </div>
            <div>
              {DEMO_LOGS.map(log => (
                <div key={log.id} className="flex items-center px-6 py-2 border-b border-zinc-50 hover:bg-zinc-50 group transition-colors cursor-pointer text-[13px]">
                  {/* Success/Fail Icon */}
                  <div className="w-8 shrink-0">
                    {log.status === 'Success'
                      ? <div className="w-4 h-4 rounded-full border border-[#5E6AD2] flex items-center justify-center"><div className="w-1.5 h-1.5 bg-[#5E6AD2] rounded-full" /></div>
                      : log.status === 'Failed'
                        ? <div className="w-4 h-4 rounded-full border border-red-500/50 flex items-center justify-center"><div className="w-1.5 h-1.5 bg-red-500 rounded-full" /></div>
                        : <div className="w-4 h-4 rounded-full border border-zinc-300 flex items-center justify-center" />
                    }
                  </div>

                  <div className="w-24 text-[11px] font-mono text-zinc-400">{log.id}</div>
                  <div className="w-40 font-medium text-zinc-800">{log.event}</div>
                  <div className="flex-1 text-zinc-500">{log.source}</div>
                  <div className="w-20 text-right text-[11px] font-mono text-zinc-400">{log.duration}</div>
                  <div className="w-24 text-right text-[11px] text-zinc-400 pl-4">{log.time}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
