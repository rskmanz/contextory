'use client';

import React, { useState } from 'react';
import type { RoutingRule, RoutingLog, PipelineStep, RoutingTrigger } from '@/types';

// ── Tool & Trigger definitions ──

const TOOLS = [
  { id: 'ai-summarize', label: 'AI Summarize' },
  { id: 'ai-extract', label: 'AI Extract' },
  { id: 'ai-classify', label: 'AI Classify' },
  { id: 'ai-generate', label: 'AI Generate' },
  { id: 'ai-analyze', label: 'AI Analyze' },
  { id: 'knowledge-base', label: 'Knowledge Base' },
  { id: 'task-create', label: 'Create Tasks' },
  { id: 'slack', label: 'Slack' },
  { id: 'webhook', label: 'Webhook' },
  { id: 'email', label: 'Email' },
  { id: 'filter', label: 'Filter' },
];

const TRIGGERS = [
  { type: 'tag-match', label: 'Tag Match', icon: '#', placeholder: '#meeting' },
  { type: 'on-create', label: 'On Create', icon: '+', placeholder: 'Object name' },
  { type: 'schedule', label: 'Schedule', icon: '⏰', placeholder: 'Daily at 9am' },
  { type: 'manual', label: 'Manual', icon: '▶', placeholder: '' },
  { type: 'webhook', label: 'Webhook', icon: '🌐', placeholder: 'https://...' },
  { type: 'email-receive', label: 'Email', icon: '✉', placeholder: 'inbox@contextory.app' },
  { type: 'form-submit', label: 'Form', icon: '📋', placeholder: 'Form name' },
];

// Tool config field definitions
const TOOL_CONFIG_FIELDS: Record<string, { key: string; label: string; placeholder: string }[]> = {
  'slack': [{ key: 'channel', label: 'Channel', placeholder: '#general' }],
  'webhook': [{ key: 'url', label: 'URL', placeholder: 'https://api.example.com/hook' }, { key: 'method', label: 'Method', placeholder: 'POST' }],
  'email': [{ key: 'to', label: 'To', placeholder: 'team@company.com' }],
  'knowledge-base': [{ key: 'folder', label: 'Folder', placeholder: 'Research' }],
  'task-create': [{ key: 'project', label: 'Project', placeholder: 'Product Launch' }],
  'filter': [{ key: 'condition', label: 'Condition', placeholder: 'priority == high' }],
};

const TOOL_STYLE = 'bg-zinc-50 text-zinc-700 border-zinc-200';

function formatTimeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffMs = now - then;
  if (diffMs < 0) return 'Just now';
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

// ── Components ──

interface RoutingRuleDetailProps {
  selectedRule: RoutingRule | undefined;
  filteredLogs: RoutingLog[];
  hasRules: boolean;
  onUpdateRule?: (ruleId: string, updates: Partial<RoutingRule>) => void;
}

function TriggerSection({ trigger, onChange }: { trigger: RoutingTrigger; onChange: (t: RoutingTrigger) => void }) {
  const activeTrigger = TRIGGERS.find(t => t.type === trigger.type) ?? TRIGGERS[0];

  return (
    <div className="rounded-2xl border border-zinc-200 bg-zinc-50/40 p-5">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-5 h-5 rounded-md bg-zinc-800 flex items-center justify-center">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" /></svg>
        </div>
        <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.15em]">Trigger</span>
      </div>

      {/* Trigger type pills */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {TRIGGERS.map(t => (
          <button
            key={t.type}
            onClick={() => onChange({ type: t.type as RoutingTrigger['type'], value: trigger.value })}
            className={`px-2.5 py-1.5 rounded-lg text-[10px] font-medium transition-all border ${
              trigger.type === t.type
                ? 'bg-zinc-800 text-white border-zinc-800'
                : 'bg-white text-zinc-400 border-zinc-200 hover:border-zinc-300 hover:text-zinc-600'
            }`}
          >
            <span className="mr-1 opacity-60">{t.icon}</span> {t.label}
          </button>
        ))}
      </div>

      {/* Trigger value input */}
      {activeTrigger.placeholder && (
        <input
          type="text"
          value={trigger.value ?? ''}
          onChange={e => onChange({ ...trigger, value: e.target.value })}
          placeholder={activeTrigger.placeholder}
          className="w-full px-3 py-2 text-[12px] rounded-lg border border-zinc-200 bg-white text-zinc-700 focus:outline-none focus:ring-1 focus:ring-zinc-400 placeholder-zinc-300"
        />
      )}
    </div>
  );
}

function PipelineStepCard({
  step,
  index,
  onChange,
  onDelete,
}: {
  step: PipelineStep;
  index: number;
  onChange: (updated: PipelineStep) => void;
  onDelete: () => void;
}) {
  const configFields = TOOL_CONFIG_FIELDS[step.tool] ?? [];

  return (
    <div className="rounded-2xl border border-zinc-200 bg-zinc-50/30 p-5 group hover:bg-white hover:shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-all relative">
      {/* Step header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-zinc-800 flex items-center justify-center">
            <span className="text-[10px] font-bold text-white">{String(index + 1).padStart(2, '0')}</span>
          </div>
          <input
            type="text"
            value={step.label}
            onChange={e => onChange({ ...step, label: e.target.value })}
            className="text-[13px] font-semibold text-zinc-800 bg-transparent focus:outline-none focus:bg-zinc-50 rounded px-1 -ml-1 border border-transparent focus:border-zinc-200 transition-all"
            placeholder="Step name"
          />
        </div>
        <button
          onClick={onDelete}
          className="w-6 h-6 rounded-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-zinc-300 hover:text-red-400 hover:bg-red-50"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
        </button>
      </div>

      {/* Tool selector */}
      <div className="mb-3">
        <label className="text-[9px] font-bold text-zinc-400 uppercase tracking-[0.1em] mb-1.5 block">Tool</label>
        <select
          value={step.tool}
          onChange={e => onChange({ ...step, tool: e.target.value, config: {} })}
          className={`w-full px-3 py-2 rounded-lg text-[11px] font-medium border cursor-pointer focus:outline-none focus:ring-1 focus:ring-zinc-400 ${TOOL_STYLE}`}
        >
          {TOOLS.map(t => (
            <option key={t.id} value={t.id}>{t.label}</option>
          ))}
        </select>
      </div>

      {/* Prompt textarea */}
      <div className="mb-3">
        <label className="text-[9px] font-bold text-zinc-400 uppercase tracking-[0.1em] mb-1.5 block">Prompt / Instruction</label>
        <textarea
          value={step.prompt}
          onChange={e => onChange({ ...step, prompt: e.target.value })}
          placeholder="Describe what this step should do..."
          rows={2}
          className="w-full px-3 py-2 text-[12px] text-zinc-600 rounded-lg border border-zinc-100 bg-zinc-50/50 focus:outline-none focus:ring-1 focus:ring-zinc-300 focus:bg-white resize-none leading-relaxed placeholder-zinc-300"
        />
      </div>

      {/* Tool-specific config fields */}
      {configFields.length > 0 && (
        <div className="space-y-2">
          {configFields.map(field => (
            <div key={field.key}>
              <label className="text-[9px] font-bold text-zinc-400 uppercase tracking-[0.1em] mb-1 block">{field.label}</label>
              <input
                type="text"
                value={step.config?.[field.key] ?? ''}
                onChange={e => onChange({ ...step, config: { ...step.config, [field.key]: e.target.value } })}
                placeholder={field.placeholder}
                className="w-full px-3 py-1.5 text-[11px] rounded-lg border border-zinc-100 bg-zinc-50/50 text-zinc-600 focus:outline-none focus:ring-1 focus:ring-zinc-300 placeholder-zinc-300"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AddStepButton({ onClick }: { onClick: () => void }) {
  return (
    <div className="flex items-center justify-center py-0.5">
      <button
        onClick={onClick}
        className="w-6 h-6 rounded-full border border-dashed border-zinc-300 flex items-center justify-center text-zinc-300 hover:border-zinc-500 hover:text-zinc-600 hover:bg-zinc-100 transition-all"
      >
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14" /></svg>
      </button>
    </div>
  );
}

function Connector() {
  return (
    <div className="flex items-center justify-center">
      <div className="w-0.5 h-6 bg-zinc-200" />
    </div>
  );
}

export function RoutingRuleDetail({ selectedRule, filteredLogs, hasRules, onUpdateRule }: RoutingRuleDetailProps) {
  const [logsExpanded, setLogsExpanded] = useState(false);

  if (!selectedRule) {
    return (
      <div className="flex-1 flex flex-col bg-white min-w-0 relative">
        <div className="h-full flex items-center justify-center">
          {!hasRules ? (
            <div className="text-center space-y-3">
              <div className="w-1.5 h-1.5 rounded-full bg-zinc-200 mx-auto" />
              <p className="text-[11px] text-zinc-300">Create a routing rule to get started</p>
            </div>
          ) : (
            <div className="w-1.5 h-1.5 rounded-full bg-zinc-300 animate-pulse" />
          )}
        </div>
      </div>
    );
  }

  const trigger = selectedRule.trigger ?? { type: 'manual' as const };

  const updatePipeline = (newPipeline: PipelineStep[]) => {
    onUpdateRule?.(selectedRule.id, { pipeline: newPipeline });
  };

  const updateStep = (index: number, updated: PipelineStep) => {
    const newPipeline = selectedRule.pipeline.map((s, i) => i === index ? updated : s);
    updatePipeline(newPipeline);
  };

  const deleteStep = (index: number) => {
    updatePipeline(selectedRule.pipeline.filter((_, i) => i !== index));
  };

  const insertStep = (afterIndex: number) => {
    const newStep: PipelineStep = { step: `step-${Date.now()}`, label: 'New Step', prompt: '', tool: 'ai-summarize' };
    const newPipeline = [...selectedRule.pipeline];
    newPipeline.splice(afterIndex + 1, 0, newStep);
    updatePipeline(newPipeline);
  };

  const addStepAtEnd = () => {
    const newStep: PipelineStep = { step: `step-${Date.now()}`, label: 'New Step', prompt: '', tool: 'ai-summarize' };
    updatePipeline([...selectedRule.pipeline, newStep]);
  };

  const updateTrigger = (t: RoutingTrigger) => {
    onUpdateRule?.(selectedRule.id, { trigger: t });
  };

  return (
    <div className="flex-1 flex flex-col bg-white min-w-0 relative">
      {/* Header */}
      <div className="h-12 px-8 border-b border-zinc-100 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-bold text-zinc-300 uppercase tracking-[0.15em]">
            {selectedRule.tag}
          </span>
          <span className="text-zinc-200">|</span>
          <span className="text-[11px] font-medium text-zinc-600">{selectedRule.name}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-2.5 py-1 rounded-md text-[9px] font-bold uppercase tracking-wider ${
            selectedRule.status === 'active'
              ? 'bg-zinc-800 text-white'
              : 'bg-zinc-100 text-zinc-400'
          }`}>
            {selectedRule.status}
          </span>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto px-8 py-8 no-scrollbar">
        <div className="max-w-2xl mx-auto space-y-6">

          {/* Description */}
          <div>
            <p className="text-[13px] text-zinc-500 leading-relaxed">{selectedRule.description}</p>
          </div>

          {/* Trigger */}
          <TriggerSection trigger={trigger} onChange={updateTrigger} />

          {/* Connector from trigger to pipeline */}
          <Connector />

          {/* Pipeline Flow */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.15em]">Pipeline</span>
              <span className="text-[10px] text-zinc-300">{selectedRule.pipeline.length} steps</span>
            </div>

            {selectedRule.pipeline.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-[12px] text-zinc-300 mb-3">No steps yet</p>
                <button
                  onClick={addStepAtEnd}
                  className="px-4 py-2 text-[10px] font-bold uppercase tracking-wider bg-zinc-100 text-zinc-600 rounded-lg hover:bg-zinc-200 transition-all border border-zinc-200"
                >
                  + Add First Step
                </button>
              </div>
            ) : (
              <div className="space-y-0">
                {selectedRule.pipeline.map((step, idx) => (
                  <React.Fragment key={step.step + idx}>
                    <PipelineStepCard
                      step={step}
                      index={idx}
                      onChange={(updated) => updateStep(idx, updated)}
                      onDelete={() => deleteStep(idx)}
                    />
                    {/* Connector + insert button between steps */}
                    <div className="flex flex-col items-center">
                      <div className="w-0.5 h-3 bg-zinc-200" />
                      <AddStepButton onClick={() => insertStep(idx)} />
                      {idx < selectedRule.pipeline.length - 1 && (
                        <div className="w-0.5 h-3 bg-zinc-200" />
                      )}
                    </div>
                  </React.Fragment>
                ))}

                {/* Add step at bottom */}
                <div className="pt-2">
                  <button
                    onClick={addStepAtEnd}
                    className="w-full py-2.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400 bg-zinc-50 border border-dashed border-zinc-200 rounded-xl hover:bg-zinc-100 hover:text-zinc-600 transition-all"
                  >
                    + Add Step
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Activity Log (collapsible) */}
          <div className="pt-4 border-t border-zinc-100">
            <button
              onClick={() => setLogsExpanded(!logsExpanded)}
              className="flex items-center gap-2 mb-3 group"
            >
              <svg
                width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                className={`text-zinc-300 transition-transform ${logsExpanded ? 'rotate-90' : ''}`}
              >
                <path d="M9 18l6-6-6-6" />
              </svg>
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.15em] group-hover:text-zinc-600 transition-colors">
                Activity Log
              </span>
              <span className="text-[10px] text-zinc-300">{filteredLogs.length}</span>
            </button>

            {logsExpanded && (
              <div className="space-y-2 animate-in fade-in duration-300">
                {filteredLogs.length > 0 ? (
                  filteredLogs.map((log) => (
                    <div key={log.id} className="flex items-center justify-between px-4 py-3 rounded-xl bg-zinc-50 border border-zinc-100">
                      <div className="flex items-center gap-3">
                        <div className={`w-1.5 h-1.5 rounded-full ${
                          log.status === 'completed' ? 'bg-emerald-400' : log.status === 'failed' ? 'bg-red-400' : 'bg-amber-400 animate-pulse'
                        }`} />
                        <div className="flex flex-col">
                          <span className="text-[11px] font-medium text-zinc-700">{log.sourceItemId}</span>
                          <span className="text-[9px] text-zinc-400 uppercase tracking-wider">{log.target}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[9px] text-zinc-300">{formatTimeAgo(log.createdAt)}</span>
                        <span className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-zinc-100 text-[8px] font-bold uppercase tracking-wider text-zinc-500">
                          <span className={`w-1 h-1 rounded-full ${
                            log.status === 'completed' ? 'bg-emerald-500' : log.status === 'failed' ? 'bg-red-500' : 'bg-amber-500 animate-pulse'
                          }`} />
                          {log.status}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="px-4 py-6 rounded-xl bg-zinc-50 border border-zinc-100 text-center">
                    <span className="text-[11px] text-zinc-300">No activity yet</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
