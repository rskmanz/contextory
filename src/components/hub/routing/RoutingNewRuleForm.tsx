'use client';

import React from 'react';
import type { RoutingRule } from '@/types';

interface NewRuleFormData {
  name: string;
  tag: string;
  description: string;
  outputTarget: RoutingRule['outputTarget'];
  status: RoutingRule['status'];
}

interface RoutingNewRuleFormProps {
  newRule: NewRuleFormData;
  isCreating: boolean;
  onChange: (rule: NewRuleFormData) => void;
  onCreate: () => void;
  onCancel: () => void;
}

export function RoutingNewRuleForm({ newRule, isCreating, onChange, onCreate, onCancel }: RoutingNewRuleFormProps) {
  return (
    <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100 space-y-3 mb-2">
      <input
        type="text"
        placeholder="Rule name"
        value={newRule.name}
        onChange={e => onChange({ ...newRule, name: e.target.value })}
        className="w-full px-3 py-2 text-[13px] rounded-lg border border-zinc-200 bg-white focus:outline-none focus:ring-1 focus:ring-slate-300"
      />
      <input
        type="text"
        placeholder="#tag"
        value={newRule.tag}
        onChange={e => onChange({ ...newRule, tag: e.target.value })}
        className="w-full px-3 py-2 text-[13px] rounded-lg border border-zinc-200 bg-white focus:outline-none focus:ring-1 focus:ring-slate-300"
      />
      <textarea
        placeholder="Description"
        value={newRule.description}
        onChange={e => onChange({ ...newRule, description: e.target.value })}
        rows={2}
        className="w-full px-3 py-2 text-[13px] rounded-lg border border-zinc-200 bg-white focus:outline-none focus:ring-1 focus:ring-slate-300 resize-none"
      />
      <select
        value={newRule.outputTarget}
        onChange={e => onChange({ ...newRule, outputTarget: e.target.value as RoutingRule['outputTarget'] })}
        className="w-full px-3 py-2 text-[13px] rounded-lg border border-zinc-200 bg-white focus:outline-none focus:ring-1 focus:ring-slate-300"
      >
        <option value="knowledge">Knowledge</option>
        <option value="tasks">Tasks</option>
        <option value="both">Both</option>
      </select>
      <div className="flex gap-2">
        <button
          onClick={onCreate}
          disabled={isCreating || !newRule.name.trim() || !newRule.tag.trim()}
          className="flex-1 px-3 py-2 text-[11px] font-bold uppercase tracking-widest rounded-lg bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40 transition-colors"
        >
          {isCreating ? 'Creating...' : 'Create'}
        </button>
        <button
          onClick={onCancel}
          className="px-3 py-2 text-[11px] font-bold uppercase tracking-widest rounded-lg bg-zinc-200 text-zinc-600 hover:bg-zinc-300 transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
