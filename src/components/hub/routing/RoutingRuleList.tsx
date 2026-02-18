'use client';

import React, { useState, useRef, useEffect } from 'react';
import { HubSidebar } from '../HubSidebar';
import { HubSidebarSection } from '../HubSidebarSection';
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
  topContent?: React.ReactNode;
}

const OUTPUT_LABELS: Record<string, string> = {
  tasks: 'Tasks',
  knowledge: 'Knowledge',
  both: 'Both',
};

function RuleItem({
  rule,
  isSelected,
  onSelect,
  onDelete,
}: {
  rule: RoutingRule;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
}) {
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showMenu) return;
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [showMenu]);

  return (
    <div
      className={`relative group w-full text-left px-4 py-2.5 border-b border-zinc-50 transition-colors cursor-pointer ${
        isSelected ? 'bg-zinc-50' : 'hover:bg-zinc-50/50'
      }`}
      onClick={onSelect}
    >
      <div className="flex items-center gap-2 min-w-0">
        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${rule.status === 'active' ? 'bg-emerald-400' : 'bg-zinc-200'}`} />
        <span className="text-[13px] font-medium text-zinc-800 truncate">{rule.name}</span>
      </div>
      <div className="flex items-center gap-2 mt-1.5 flex-wrap">
        <span className="text-[10px] font-medium text-[#5E6AD2] bg-indigo-50 px-1.5 py-0.5 rounded">
          {rule.tag}
        </span>
        <span className="text-[10px] text-zinc-200">&middot;</span>
        <span className="text-[10px] text-zinc-400">
          {OUTPUT_LABELS[rule.outputTarget] ?? rule.outputTarget}
        </span>
      </div>

      {/* 3-dot menu */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          setShowMenu(!showMenu);
        }}
        className={`absolute right-2 top-2.5 w-6 h-6 rounded-md flex items-center justify-center transition-opacity ${
          isSelected
            ? 'text-zinc-400 hover:text-zinc-600 opacity-100'
            : 'text-zinc-300 hover:text-zinc-600 opacity-0 group-hover:opacity-100'
        }`}
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="12" cy="6" r="1.5" />
          <circle cx="12" cy="12" r="1.5" />
          <circle cx="12" cy="18" r="1.5" />
        </svg>
      </button>

      {showMenu && (
        <div
          ref={menuRef}
          className="absolute right-2 top-10 w-32 bg-white border border-zinc-200 rounded-md shadow-lg z-50 py-1"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => {
              setShowMenu(false);
              if (window.confirm(`Delete "${rule.name}"? This cannot be undone.`)) {
                onDelete();
              }
            }}
            className="w-full text-left px-3 py-1.5 text-[12px] text-red-600 hover:bg-red-50 transition-colors"
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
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
  topContent,
}: RoutingRuleListProps) {
  return (
    <HubSidebar width="w-56" className="z-20">
      {topContent}
      <div className="py-3 px-3">
        <HubSidebarSection label="Rules" count={rules.length} onAdd={onShowNewForm}>
          {showNewRuleForm && (
            <div className="mb-2">
              <RoutingNewRuleForm
                newRule={newRule}
                isCreating={isCreating}
                onChange={onNewRuleChange}
                onCreate={onCreateRule}
                onCancel={onCancelNewForm}
              />
            </div>
          )}

          {rules.length === 0 && !showNewRuleForm ? (
            <div className="py-8 text-center">
              <p className="text-[13px] text-zinc-400 mb-2">No routing rules</p>
              <button
                onClick={onShowNewForm}
                className="text-[11px] font-medium text-[#5E6AD2] hover:underline"
              >
                Create your first rule
              </button>
            </div>
          ) : (
            rules.map((rule) => (
              <RuleItem
                key={rule.id}
                rule={rule}
                isSelected={selectedRuleId === rule.id}
                onSelect={() => onSelectRule(rule.id)}
                onDelete={() => onDeleteRule(rule.id)}
              />
            ))
          )}
        </HubSidebarSection>
      </div>
    </HubSidebar>
  );
}
