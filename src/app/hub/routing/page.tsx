'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { AIChatPanel } from '@/components/AIChatPanel';
import { HubLoadingState, HubWorkspaceLayout, HubOverviewButton, HubOverviewToolbar, HubOverviewGrid, RoutingRuleList, RoutingRuleDetail } from '@/components/hub';
import { fetchRoutingRules, fetchRoutingLogs } from '@/lib/hub-api';
import type { RoutingRule, RoutingLog } from '@/types';

/* ── Demo data ───────────────────────────────────────────── */

const DEMO_RULES: RoutingRule[] = [
  {
    id: 'rule-meeting',
    name: 'Meeting Processor',
    tag: '#meeting',
    description: 'Extract action items and decisions from meeting notes, classify by urgency, create tasks, and notify the team via Slack.',
    outputTarget: 'both',
    status: 'active',
    scope: 'global',
    trigger: { type: 'tag-match', value: '#meeting' },
    pipeline: [
      { step: 'extract', label: 'Extract Decisions & Actions', prompt: 'Extract all key decisions and action items from the meeting notes. Format each as a clear bullet point with owner and deadline if mentioned.', tool: 'ai-extract' },
      { step: 'classify', label: 'Classify by Priority', prompt: 'Classify each extracted item by urgency: high (blocking), medium (this sprint), low (backlog). Add reasoning.', tool: 'ai-classify' },
      { step: 'create-tasks', label: 'Create Task Entries', prompt: 'Create task entries for all action items with assigned priority and due dates.', tool: 'task-create', config: { project: 'Product Launch' } },
      { step: 'notify', label: 'Notify Team', prompt: '', tool: 'slack', config: { channel: '#product-updates' } },
    ],
  },
  {
    id: 'rule-research',
    name: 'Research Router',
    tag: '#research',
    description: 'Summarize research findings, auto-tag with topic taxonomy, cross-reference with existing knowledge, and store in the knowledge base.',
    outputTarget: 'knowledge',
    status: 'active',
    scope: 'global',
    trigger: { type: 'on-create', value: 'Research' },
    pipeline: [
      { step: 'summarize', label: 'Generate Summary', prompt: 'Generate an executive summary of the research paper/article. Include key findings, methodology, and relevance to our product.', tool: 'ai-summarize' },
      { step: 'tag', label: 'Auto-Tag Topics', prompt: 'Tag this content with relevant topics from our taxonomy: AI, RAG, Fine-tuning, Agents, UX, Product, Pricing, Marketing.', tool: 'ai-classify' },
      { step: 'crossref', label: 'Cross-Reference', prompt: 'Find and link related documents in our knowledge base. Note any contradictions or confirmations.', tool: 'ai-analyze' },
      { step: 'store', label: 'Store in Knowledge', prompt: '', tool: 'knowledge-base', config: { folder: 'Research' } },
    ],
  },
  {
    id: 'rule-ai-news',
    name: 'AI News Digest',
    tag: '#ai-news',
    description: 'Fetch AI news content, score relevance to active projects, and generate a condensed daily digest.',
    outputTarget: 'knowledge',
    status: 'standby',
    scope: 'global',
    trigger: { type: 'schedule', value: 'Daily at 9:00 AM' },
    pipeline: [
      { step: 'ingest', label: 'Parse Source Content', prompt: 'Parse the incoming content and extract the main article text, title, author, and publication date.', tool: 'ai-extract' },
      { step: 'score', label: 'Score Relevance', prompt: 'Score this content 1-10 for relevance to our active projects: AI Platform, Product Launch, Marketing. Explain scoring.', tool: 'ai-analyze' },
      { step: 'filter', label: 'Filter Low Relevance', prompt: '', tool: 'filter', config: { condition: 'relevance_score >= 6' } },
      { step: 'digest', label: 'Generate Digest', prompt: 'Create a 3-sentence digest of this article. Include what it means for our product.', tool: 'ai-summarize' },
    ],
  },
  {
    id: 'rule-task-extract',
    name: 'Task Extractor',
    tag: '#action',
    description: 'Automatically extract actionable tasks from any content, assign priority based on context, and create task entries.',
    outputTarget: 'tasks',
    status: 'active',
    scope: 'global',
    trigger: { type: 'email-receive', value: 'tasks@contextory.app' },
    pipeline: [
      { step: 'scan', label: 'Scan for Actions', prompt: 'Scan the content for action verbs, deadlines, and assignments. Extract each as a discrete task with title, description, and due date.', tool: 'ai-extract' },
      { step: 'prioritize', label: 'Assign Priority', prompt: 'Assign priority to each task: high (urgent/blocking), medium (this week), low (nice-to-have). Consider business impact.', tool: 'ai-classify' },
      { step: 'create', label: 'Create Tasks', prompt: 'Create task entries with priority labels and due dates. Map to the most relevant project.', tool: 'task-create', config: { project: 'Global Inbox' } },
    ],
  },
];

const now = Date.now();
const DEMO_LOGS: RoutingLog[] = [
  { id: 'log-1', routingRuleId: 'rule-meeting', sourceItemId: 'Meeting Notes — Feb 10', outputItemIds: ['task-1', 'task-2'], target: 'tasks', status: 'completed', createdAt: new Date(now - 15 * 60000).toISOString() },
  { id: 'log-2', routingRuleId: 'rule-meeting', sourceItemId: 'Product Standup Recap', outputItemIds: ['doc-pricing'], target: 'knowledge', status: 'completed', createdAt: new Date(now - 45 * 60000).toISOString() },
  { id: 'log-3', routingRuleId: 'rule-meeting', sourceItemId: 'Design Review Notes', outputItemIds: [], target: 'tasks', status: 'processing', createdAt: new Date(now - 3 * 60000).toISOString() },
  { id: 'log-4', routingRuleId: 'rule-research', sourceItemId: 'RAG vs Fine-tuning Paper', outputItemIds: ['kb-rag'], target: 'knowledge', status: 'completed', createdAt: new Date(now - 2 * 3600000).toISOString() },
  { id: 'log-5', routingRuleId: 'rule-research', sourceItemId: 'Hybrid Retrieval Benchmark', outputItemIds: ['kb-bench'], target: 'knowledge', status: 'completed', createdAt: new Date(now - 5 * 3600000).toISOString() },
  { id: 'log-6', routingRuleId: 'rule-research', sourceItemId: 'ColBERT v3 Release Notes', outputItemIds: [], target: 'knowledge', status: 'failed', createdAt: new Date(now - 8 * 3600000).toISOString() },
  { id: 'log-7', routingRuleId: 'rule-task-extract', sourceItemId: 'Sprint Planning Doc', outputItemIds: ['task-5', 'task-6', 'task-7'], target: 'tasks', status: 'completed', createdAt: new Date(now - 30 * 60000).toISOString() },
  { id: 'log-8', routingRuleId: 'rule-task-extract', sourceItemId: 'Client Feedback Email', outputItemIds: [], target: 'tasks', status: 'processing', createdAt: new Date(now - 5 * 60000).toISOString() },
];

const OUTPUT_LABELS: Record<string, string> = {
  tasks: 'Tasks',
  knowledge: 'Knowledge',
  both: 'Both',
};

const TRIGGER_LABELS: Record<string, string> = {
  'tag-match': 'Tag Match',
  'on-create': 'On Create',
  'schedule': 'Schedule',
  'manual': 'Manual',
  'webhook': 'Webhook',
  'email-receive': 'Email',
  'form-submit': 'Form',
};

/* ── Page ─────────────────────────────────────────────────── */

export default function RoutingPage() {
  const [rules, setRules] = useState<RoutingRule[]>([]);
  const [logs, setLogs] = useState<RoutingLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedView, setSelectedView] = useState<string>('overview');
  const [showNewRuleForm, setShowNewRuleForm] = useState(false);
  const [newRule, setNewRule] = useState({
    name: '',
    tag: '',
    description: '',
    outputTarget: 'knowledge' as RoutingRule['outputTarget'],
    status: 'active' as RoutingRule['status'],
  });
  const [isCreating, setIsCreating] = useState(false);

  const isOverview = selectedView === 'overview';
  const selectedRuleId = isOverview ? null : selectedView;
  const selectedRule = rules.find(r => r.id === selectedRuleId);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [rulesData, logsData] = await Promise.all([
        fetchRoutingRules().catch(() => []),
        fetchRoutingLogs().catch(() => []),
      ]);
      setRules(rulesData.length > 0 ? rulesData : DEMO_RULES);
      setLogs(logsData.length > 0 ? logsData : DEMO_LOGS);
    } catch {
      setRules(DEMO_RULES);
      setLogs(DEMO_LOGS);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleUpdateRule = (ruleId: string, updates: Partial<RoutingRule>) => {
    setRules(prev => prev.map(r => r.id === ruleId ? { ...r, ...updates } : r));
  };

  const handleCreateRule = async () => {
    if (!newRule.name.trim() || !newRule.tag.trim()) return;
    setIsCreating(true);
    const created: RoutingRule = {
      id: `rule-${Date.now()}`,
      name: newRule.name,
      tag: newRule.tag.startsWith('#') ? newRule.tag : `#${newRule.tag}`,
      description: newRule.description,
      pipeline: [],
      trigger: { type: 'manual' },
      outputTarget: newRule.outputTarget,
      status: newRule.status,
      scope: 'global',
    };
    setRules(prev => [...prev, created]);
    setSelectedView(created.id);
    setShowNewRuleForm(false);
    setNewRule({ name: '', tag: '', description: '', outputTarget: 'knowledge', status: 'active' });
    setIsCreating(false);
  };

  const handleDeleteRule = (id: string) => {
    setRules(prev => prev.filter(r => r.id !== id));
    if (selectedView === id) {
      setSelectedView('overview');
    }
  };

  const filteredLogs = selectedRule
    ? logs.filter(l => l.routingRuleId === selectedRule.id)
    : [];

  if (isLoading) {
    return <HubLoadingState message="Loading routing rules" />;
  }

  /* ── Overview top content for sidebar ──────────────────── */

  const topContent = (
    <HubOverviewButton isActive={isOverview} onClick={() => setSelectedView('overview')} />
  );

  const sidebar = (
    <RoutingRuleList
      rules={rules}
      selectedRuleId={selectedRuleId}
      showNewRuleForm={showNewRuleForm}
      newRule={newRule}
      isCreating={isCreating}
      onSelectRule={(id) => setSelectedView(id)}
      onDeleteRule={handleDeleteRule}
      onShowNewForm={() => setShowNewRuleForm(true)}
      onNewRuleChange={setNewRule}
      onCreateRule={handleCreateRule}
      onCancelNewForm={() => setShowNewRuleForm(false)}
      topContent={topContent}
    />
  );

  const content = isOverview ? (
    <>
      <HubOverviewToolbar
        title="Routing Rules"
        count={rules.length}
        countLabel="rules"
      >
        <button
          onClick={() => setShowNewRuleForm(true)}
          className="h-7 px-3 bg-[#5E6AD2] text-white text-[11px] font-medium rounded-md hover:bg-[#4F5BC0] transition-colors flex items-center gap-1.5"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14"/></svg>
          Rule
        </button>
      </HubOverviewToolbar>
      <div className="flex-1 overflow-y-auto px-5 py-5 no-scrollbar">
        <HubOverviewGrid
          items={rules}
          renderCard={(rule) => {
            const ruleLogs = logs.filter(l => l.routingRuleId === rule.id);
            return (
              <>
                <div className="flex items-center gap-2 mb-2">
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${rule.status === 'active' ? 'bg-emerald-400' : 'bg-zinc-200'}`} />
                  <span className="text-[13px] font-semibold text-zinc-800 truncate">{rule.name}</span>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-zinc-400 flex-wrap">
                  <span className="text-[10px] font-medium text-[#5E6AD2] bg-indigo-50 px-1.5 py-0.5 rounded">{rule.tag}</span>
                  <span>{OUTPUT_LABELS[rule.outputTarget] ?? rule.outputTarget}</span>
                  <span>{rule.pipeline.length} steps</span>
                  <span>{TRIGGER_LABELS[rule.trigger?.type ?? 'manual'] ?? 'Manual'}</span>
                  {ruleLogs.length > 0 && (
                    <span className="text-zinc-300">{ruleLogs.length} runs</span>
                  )}
                </div>
              </>
            );
          }}
          onClickItem={(rule) => setSelectedView(rule.id)}
          emptyTitle="No routing rules yet"
          emptyAction={{ label: 'Create your first rule', onClick: () => setShowNewRuleForm(true) }}
          cols="grid-cols-1 md:grid-cols-2"
        />
      </div>
    </>
  ) : (
    <RoutingRuleDetail
      selectedRule={selectedRule}
      filteredLogs={filteredLogs}
      hasRules={rules.length > 0}
      onUpdateRule={handleUpdateRule}
    />
  );

  return (
    <HubWorkspaceLayout
      sidebar={sidebar}
      content={content}
      chat={<AIChatPanel />}
    />
  );
}
