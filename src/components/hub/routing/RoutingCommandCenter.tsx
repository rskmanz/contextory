'use client';

import React from 'react';
import { RoutingRule, RoutingLog } from '@/types';

interface RoutingCommandCenterProps {
  rules: RoutingRule[];
  logs: RoutingLog[];
  selectedRuleId: string | null;
  onSelectRule: (id: string) => void;
}

export function RoutingCommandCenter({ rules, logs, selectedRuleId, onSelectRule }: RoutingCommandCenterProps) {
  const selectedRule = rules.find(r => r.id === selectedRuleId);

  return (
    <div className="flex flex-col h-full bg-[#09090b] text-zinc-400">
       {/* Top Status Bar */}
       <div className="h-12 border-b border-zinc-800 flex items-center px-4 bg-zinc-950 shrink-0 gap-6">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-mono font-bold text-emerald-500 uppercase">System Online</span>
          </div>
          <div className="h-4 w-px bg-zinc-800" />
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-zinc-500">Active Rules:</span>
            <span className="text-[10px] font-mono text-zinc-300 font-bold">{rules.length}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-zinc-500">Processed Today:</span>
            <span className="text-[10px] font-mono text-zinc-300 font-bold">142</span>
          </div>
       </div>

       {/* Main Grid */}
       <div className="flex-1 flex overflow-hidden">
          {/* List Panel */}
          <div className="w-80 border-r border-zinc-800 flex flex-col bg-zinc-900/50">
             <div className="px-4 py-3 border-b border-zinc-800 bg-zinc-900">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Rule Configuration</span>
             </div>
             <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {rules.map(rule => (
                   <button
                     key={rule.id}
                     onClick={() => onSelectRule(rule.id)}
                     className={`w-full text-left px-3 py-3 rounded border font-mono text-[11px] transition-all flex items-center justify-between group ${
                        selectedRuleId === rule.id
                        ? 'bg-zinc-800 border-zinc-700 text-zinc-100'
                        : 'bg-transparent border-transparent text-zinc-500 hover:bg-zinc-800/50 hover:text-zinc-300'
                     }`}
                   >
                     <span>{rule.name}</span>
                     <span className={`text-[9px] px-1.5 py-0.5 rounded ${selectedRuleId === rule.id ? 'bg-zinc-900 text-zinc-400' : 'bg-zinc-900 text-zinc-600 group-hover:text-zinc-500'}`}>
                        {rule.tag}
                     </span>
                   </button>
                ))}
             </div>
          </div>

          {/* Detail Panel */}
          <div className="flex-1 flex flex-col bg-[#0c0c0e]">
             {/* Graph / Stats Area */}
             <div className="h-1/3 border-b border-zinc-800 p-6 flex gap-6">
                <div className="flex-1 bg-zinc-900/50 rounded border border-zinc-800/50 p-4 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500/20" />
                    <h3 className="text-[10px] font-mono uppercase text-zinc-500 mb-4">Performance Metric</h3>
                    <div className="flex items-end gap-1 h-32 w-full">
                        {[40, 65, 30, 80, 55, 90, 45, 60, 75, 50, 85, 95, 60].map((h, i) => (
                            <div key={i} className="flex-1 bg-emerald-900/40 hover:bg-emerald-500/80 transition-colors rounded-t-sm" style={{ height: `${h}%` }} />
                        ))}
                    </div>
                </div>
                <div className="w-64 bg-zinc-900/50 rounded border border-zinc-800/50 p-4">
                    <h3 className="text-[10px] font-mono uppercase text-zinc-500 mb-2">Pipeline Logic</h3>
                    <div className="space-y-2 mt-4">
                        {selectedRule?.pipeline.map((step, i) => (
                            <div key={i} className="flex items-center gap-2 text-[10px] font-mono text-zinc-400">
                                <span className="text-zinc-600">{i+1}.</span>
                                <span className="text-emerald-500/80">[{step.tool}]</span>
                                <span className="truncate">{step.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
             </div>

             {/* Live Logs */}
             <div className="flex-1 flex flex-col min-h-0 bg-black">
                <div className="px-4 py-2 border-b border-zinc-800 bg-zinc-900 flex justify-between items-center">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Live Execution Log</span>
                    <button className="text-[10px] text-emerald-500 hover:text-emerald-400 font-mono">Run Diagnostics</button>
                </div>
                <div className="flex-1 overflow-y-auto p-0 font-mono text-[11px]">
                   <table className="w-full text-left border-collapse">
                      <thead className="bg-zinc-900/50 text-zinc-600 sticky top-0">
                         <tr>
                            <th className="p-3 font-normal border-b border-zinc-800">Timestamp</th>
                            <th className="p-3 font-normal border-b border-zinc-800">Status</th>
                            <th className="p-3 font-normal border-b border-zinc-800">Source</th>
                            <th className="p-3 font-normal border-b border-zinc-800 w-1/3">Output</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800/50">
                         {logs.map(log => (
                            <tr key={log.id} className="hover:bg-zinc-900/30">
                               <td className="p-3 text-zinc-500">{new Date(log.createdAt).toLocaleTimeString()}</td>
                               <td className="p-3">
                                  <span className={`px-1.5 py-0.5 rounded-sm ${
                                    log.status === 'completed' ? 'bg-emerald-950 text-emerald-500 border border-emerald-900' :
                                    log.status === 'failed' ? 'bg-red-950 text-red-500 border border-red-900' :
                                    'bg-amber-950 text-amber-500 border border-amber-900'
                                  }`}>
                                    {log.status.toUpperCase()}
                                  </span>
                               </td>
                               <td className="p-3 text-zinc-300">{log.sourceItemId}</td>
                               <td className="p-3 text-zinc-500 truncate">{log.outputItemIds.join(', ') || '-'}</td>
                            </tr>
                         ))}
                      </tbody>
                   </table>
                </div>
             </div>
          </div>
       </div>
    </div>
  );
}
