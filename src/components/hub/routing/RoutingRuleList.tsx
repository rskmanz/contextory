'use client';

import React from 'react';
import { HubSidebar } from '../HubSidebar';
import { HubSidebarItem } from '../HubSidebarItem';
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
}

function StatusDot({ status }: { status: string }) {
  return (
    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${status === 'active' ? 'bg-emerald-400' : 'bg-zinc-200'}`} />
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
}: RoutingRuleListProps) {
  return (
    <HubSidebar width="w-56" className="z-20">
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
              <HubSidebarItem
                key={rule.id}
                id={rule.id}
                name={rule.name}
                icon={<StatusDot status={rule.status} />}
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
