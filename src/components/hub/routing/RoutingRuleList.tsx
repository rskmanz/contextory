'use client';

import React from 'react';
import { HubSidebar } from '../HubSidebar';
import { RoutingNewRuleForm } from './RoutingNewRuleForm';
import type { RoutingRule } from '@/types';

interface NewRuleFormData {
  name: string;
  tag: string;
  description: string;
  outputTarget: RoutingRule['outputTarget'];
  status: RoutingRule['status'];
}

interface RoutingRuleListProps {
  rules: RoutingRule[];
  selectedRuleId: string | null;
  showNewRuleForm: boolean;
  newRule: NewRuleFormData;
  isCreating: boolean;
  onSelectRule: (id: string) => void;
  onDeleteRule: (id: string) => void;
  onShowNewForm: () => void;
  onNewRuleChange: (rule: NewRuleFormData) => void;
  onCreateRule: () => void;
  onCancelNewForm: () => void;
}

export function RoutingRuleList({
  rules,
  selectedRuleId,
  showNewRuleForm,
  newRule,
  isCreating,
  onSelectRule,
  onDeleteRule,
  onShowNewForm,
  onNewRuleChange,
  onCreateRule,
  onCancelNewForm,
}: RoutingRuleListProps) {
  return (
    <HubSidebar width="w-80" className="z-20">
      <div className="py-8 px-5 space-y-2">
        <div className="px-3 mb-6 flex items-center justify-between">
          <span className="text-[9px] font-black text-zinc-300 uppercase tracking-[0.2em]">Active Skills</span>
          <button
            onClick={onShowNewForm}
            className="w-6 h-6 rounded-lg bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center transition-colors"
            title="Add routing rule"
          >
            <span className="text-xs font-bold text-zinc-500">+</span>
          </button>
        </div>

        {showNewRuleForm && (
          <RoutingNewRuleForm
            newRule={newRule}
            isCreating={isCreating}
            onChange={onNewRuleChange}
            onCreate={onCreateRule}
            onCancel={onCancelNewForm}
          />
        )}

        {rules.length === 0 && !showNewRuleForm ? (
          <div className="px-3 py-8 text-center">
            <p className="text-[13px] text-zinc-400 mb-3">No routing rules yet</p>
            <button
              onClick={onShowNewForm}
              className="text-[11px] font-bold uppercase tracking-widest text-slate-900 hover:underline"
            >
              Create your first rule
            </button>
          </div>
        ) : (
          rules.map((rule) => (
            <button
              key={rule.id}
              onClick={() => onSelectRule(rule.id)}
              className={`w-full text-left p-4 rounded-2xl transition-all group border ${selectedRuleId === rule.id
                  ? 'bg-zinc-100 border-zinc-200 text-zinc-900'
                  : 'hover:bg-zinc-50 text-zinc-400 border-transparent'
                }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[10px] font-bold tracking-widest uppercase ${selectedRuleId === rule.id ? 'text-zinc-500' : 'text-zinc-300'}`}>
                  {rule.tag}
                </span>
                <div className="flex items-center gap-2">
                  <div className={`w-1.5 h-1.5 rounded-full ${rule.status === 'active' ? 'bg-emerald-400 animate-pulse' : 'bg-zinc-200'}`} />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteRule(rule.id);
                    }}
                    className="w-5 h-5 rounded flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-zinc-200 text-zinc-400"
                    title="Delete rule"
                  >
                    <span className="text-[10px]">x</span>
                  </button>
                </div>
              </div>
              <span className={`text-[13px] font-semibold block leading-tight ${selectedRuleId === rule.id ? 'text-zinc-800' : 'text-zinc-700'}`}>
                {rule.name}
              </span>
              {rule.description && (
                <span className={`text-[10px] block mt-1 leading-snug line-clamp-2 ${selectedRuleId === rule.id ? 'text-zinc-500' : 'text-zinc-300'}`}>
                  {rule.description}
                </span>
              )}
            </button>
          ))
        )}
      </div>
    </HubSidebar>
  );
}
