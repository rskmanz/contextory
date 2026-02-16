'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { AIChatPanel } from '@/components/AIChatPanel';
import { HubLoadingState, RoutingRuleList, RoutingRuleDetail } from '@/components/hub';
import { HubSidebar } from '@/components/hub';
import { fetchRoutingRules, fetchRoutingLogs } from '@/lib/hub-api';
import type { RoutingRule, RoutingLog } from '@/types';

// Demo data — rich pipeline steps with prompts, tools, triggers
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

export default function RoutingPage() {
  const [rules, setRules] = useState<RoutingRule[]>([]);
  const [logs, setLogs] = useState<RoutingLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedRuleId, setSelectedRuleId] = useState<string | null>(null);
  const [showNewRuleForm, setShowNewRuleForm] = useState(false);
  const [newRule, setNewRule] = useState({
    name: '',
    tag: '',
    description: '',
    outputTarget: 'knowledge' as RoutingRule['outputTarget'],
    status: 'active' as RoutingRule['status'],
  });
  const [isCreating, setIsCreating] = useState(false);

  const selectedRule = rules.find(r => r.id === selectedRuleId);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [rulesData, logsData] = await Promise.all([
        fetchRoutingRules().catch(() => []),
        fetchRoutingLogs().catch(() => []),
      ]);
      const finalRules = rulesData.length > 0 ? rulesData : DEMO_RULES;
      const finalLogs = logsData.length > 0 ? logsData : DEMO_LOGS;
      setRules(finalRules);
      setLogs(finalLogs);
      if (finalRules.length > 0 && !selectedRuleId) {
        setSelectedRuleId(finalRules[0].id);
      }
    } catch {
      setRules(DEMO_RULES);
      setLogs(DEMO_LOGS);
      setSelectedRuleId(DEMO_RULES[0].id);
    } finally {
      setIsLoading(false);
    }
  }, [selectedRuleId]);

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
    setSelectedRuleId(created.id);
    setShowNewRuleForm(false);
    setNewRule({ name: '', tag: '', description: '', outputTarget: 'knowledge', status: 'active' });
    setIsCreating(false);
  };

  const handleDeleteRule = (id: string) => {
    setRules(prev => prev.filter(r => r.id !== id));
    if (selectedRuleId === id) {
      const remaining = rules.filter(r => r.id !== id);
      setSelectedRuleId(remaining.length > 0 ? remaining[0].id : null);
    }
  };

  const filteredLogs = selectedRule
    ? logs.filter(l => l.routingRuleId === selectedRule.id)
    : [];

  if (isLoading) {
    return (
      <div className="flex h-full bg-white overflow-hidden">
        <HubSidebar width="w-80" className="z-20">
          <div className="py-8 px-5">
            <div className="px-3 mb-6">
              <span className="text-[9px] font-bold text-zinc-300 uppercase tracking-[0.15em]">Active Skills</span>
            </div>
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-20 rounded-2xl bg-zinc-50 animate-pulse" />
              ))}
            </div>
          </div>
        </HubSidebar>
        <HubLoadingState />
        <AIChatPanel />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white overflow-hidden">
      {/* Experimental Switcher Banner */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-indigo-100 px-6 py-2 flex items-center justify-between shrink-0">
         <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400">UI Experiments</span>
            <span className="text-[11px] text-indigo-900 font-medium">Try the new Routing Themes:</span>
         </div>
         <div className="flex items-center gap-3">
            <a href="/hub/routing/opt1" className="px-3 py-1 rounded bg-white border border-indigo-100 text-[10px] font-bold text-indigo-600 uppercase tracking-wide hover:shadow-sm transition-all hover:-translate-y-0.5">
               Option 1: Visual
            </a>
            <a href="/hub/routing/opt2" className="px-3 py-1 rounded bg-white border border-indigo-100 text-[10px] font-bold text-indigo-600 uppercase tracking-wide hover:shadow-sm transition-all hover:-translate-y-0.5">
               Option 2: Text
            </a>
             <a href="/hub/routing/opt3" className="px-3 py-1 rounded bg-white border border-indigo-100 text-[10px] font-bold text-indigo-600 uppercase tracking-wide hover:shadow-sm transition-all hover:-translate-y-0.5">
               Option 3: Data
            </a>
         </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <RoutingRuleList
            rules={rules}
            selectedRuleId={selectedRuleId}
            showNewRuleForm={showNewRuleForm}
            newRule={newRule}
            isCreating={isCreating}
            onSelectRule={setSelectedRuleId}
            onDeleteRule={handleDeleteRule}
            onShowNewForm={() => setShowNewRuleForm(true)}
            onNewRuleChange={setNewRule}
            onCreateRule={handleCreateRule}
            onCancelNewForm={() => setShowNewRuleForm(false)}
        />
        <RoutingRuleDetail
            selectedRule={selectedRule}
            filteredLogs={filteredLogs}
            hasRules={rules.length > 0}
            onUpdateRule={handleUpdateRule}
        />
        <AIChatPanel />
      </div>
    </div>
  );
}
