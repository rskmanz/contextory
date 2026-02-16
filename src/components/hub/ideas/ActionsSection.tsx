'use client';

import React, { useState } from 'react';
import { PhaseHeader } from '../PhaseHeader';
import type { ObjectItem } from '@/types';
import type { Tab } from '../HubTabBar';
import type { StepType, StepResult, KnowledgeDoc, SuggestedTask } from '@/lib/use-ideas-chat';

interface ActionsSectionProps {
  item: ObjectItem;
  onOpenTab: (tab: Tab) => void;
  onRunStep: (stepType: StepType, content: string) => Promise<StepResult>;
  markdownContent: string;
  isStreaming?: boolean;
  onSaveKnowledge: (docs: KnowledgeDoc[]) => Promise<void>;
  onCreateTasks: (tasks: SuggestedTask[]) => Promise<void>;
}

export function ActionsSection({
  item, onOpenTab, onRunStep, markdownContent, isStreaming,
  onSaveKnowledge, onCreateTasks,
}: ActionsSectionProps) {
  const [knowledgeVisible, setKnowledgeVisible] = useState(false);
  const [tasksVisible, setTasksVisible] = useState(false);
  const [knowledgeLoading, setKnowledgeLoading] = useState(false);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [savingKnowledge, setSavingKnowledge] = useState(false);
  const [creatingTasks, setCreatingTasks] = useState(false);
  const [knowledgeSaved, setKnowledgeSaved] = useState(false);
  const [tasksCreated, setTasksCreated] = useState(false);
  const [checkedTasks, setCheckedTasks] = useState<Set<number>>(new Set());

  // AI results
  const [knowledgeDocs, setKnowledgeDocs] = useState<KnowledgeDoc[]>([]);
  const [suggestedTasks, setSuggestedTasks] = useState<SuggestedTask[]>([]);

  const contentToAnalyze = markdownContent || item.name;

  const handleExtractKnowledge = async () => {
    setKnowledgeLoading(true);
    try {
      const result = await onRunStep('extract-knowledge', contentToAnalyze);
      setKnowledgeDocs(result.knowledgeDocs ?? []);
      setKnowledgeVisible(true);
    } catch {
      setKnowledgeDocs([]);
      setKnowledgeVisible(true);
    } finally {
      setKnowledgeLoading(false);
    }
  };

  const handleGenerateTasks = async () => {
    setTasksLoading(true);
    try {
      const result = await onRunStep('generate-tasks', contentToAnalyze);
      setSuggestedTasks(result.suggestedTasks ?? []);
      setTasksVisible(true);
    } catch {
      setSuggestedTasks([]);
      setTasksVisible(true);
    } finally {
      setTasksLoading(false);
    }
  };

  const handleSaveKnowledge = async () => {
    setSavingKnowledge(true);
    try {
      await onSaveKnowledge(knowledgeDocs);
      setKnowledgeSaved(true);
    } catch {
      // silent
    } finally {
      setSavingKnowledge(false);
    }
  };

  const handleCreateTasks = async () => {
    setCreatingTasks(true);
    try {
      const unchecked = suggestedTasks.filter((_, i) => !checkedTasks.has(i));
      await onCreateTasks(unchecked);
      setTasksCreated(true);
    } catch {
      // silent
    } finally {
      setCreatingTasks(false);
    }
  };

  const toggleTask = (i: number) => {
    setCheckedTasks(prev => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  const uncheckedCount = suggestedTasks.length - checkedTasks.size;

  return (
    <div id="actions" className="relative bg-white pb-20 px-6 py-12">
      <div className="mb-8">
        <PhaseHeader step="03" title="Execution and Next Steps" subtitle="Knowledge & Action" />
      </div>

      <div className="grid grid-cols-2 gap-8 items-start">
        {/* Knowledge Extraction */}
        <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6 hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider">Knowledge Extraction</div>
            {!knowledgeVisible && !knowledgeLoading && (
              <button
                onClick={handleExtractKnowledge}
                disabled={isStreaming}
                className="text-[10px] font-bold text-white bg-slate-900 hover:bg-slate-700 px-3 py-1.5 rounded-lg transition-all uppercase tracking-wider disabled:opacity-40"
              >
                Extract
              </button>
            )}
          </div>

          {knowledgeLoading && (
            <div className="flex items-center gap-3 py-4">
              <div className="w-2 h-2 rounded-full bg-slate-400 animate-pulse" />
              <span className="text-[12px] text-slate-400 animate-pulse">Extracting knowledge documents...</span>
            </div>
          )}

          {knowledgeVisible && (
            <div className="space-y-2 animate-in fade-in duration-500">
              {knowledgeDocs.length > 0 ? knowledgeDocs.map((doc, i) => (
                <div
                  key={i}
                  onClick={() => onOpenTab({
                    id: `knowledge-${i}-${item.id}`,
                    label: doc.name,
                    type: 'editor',
                    content: `# ${doc.name}\n\n${doc.detail}\n\nExtracted from: ${item.name}`,
                  })}
                  className="flex items-center justify-between p-3 bg-zinc-50 border border-zinc-100/50 rounded-xl group hover:border-zinc-200 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white border border-zinc-100 flex items-center justify-center">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-zinc-400"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /><polyline points="14 2 14 8 20 8" /></svg>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[11px] text-zinc-700 font-medium">{doc.name}</span>
                      <span className="text-[9px] text-zinc-400">{doc.detail}</span>
                    </div>
                  </div>
                  <div className={`text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                    doc.status === 'ready' ? 'bg-emerald-50 text-emerald-500' : 'bg-blue-50 text-blue-500'
                  }`}>
                    {doc.status}
                  </div>
                </div>
              )) : (
                <div className="text-[11px] text-zinc-300 italic py-2">No knowledge documents extracted</div>
              )}
              {knowledgeDocs.length > 0 && !knowledgeSaved && (
                <button
                  onClick={handleSaveKnowledge}
                  disabled={savingKnowledge}
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-bold rounded-lg transition-colors uppercase tracking-widest mt-3 disabled:opacity-50"
                >
                  {savingKnowledge ? 'Saving...' : 'Save to Knowledge Base'}
                </button>
              )}
              {knowledgeSaved && (
                <div className="w-full py-2.5 bg-emerald-50 text-emerald-600 text-[10px] font-bold rounded-lg text-center uppercase tracking-widest mt-3">
                  Saved to Knowledge Base
                </div>
              )}
            </div>
          )}

          {!knowledgeVisible && !knowledgeLoading && (
            <div className="text-[12px] text-zinc-300 italic py-2">Click Extract to generate knowledge documents from this content.</div>
          )}
        </div>

        {/* Task Generation */}
        <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6 hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider">Suggested Actions</div>
            {!tasksVisible && !tasksLoading && (
              <button
                onClick={handleGenerateTasks}
                disabled={isStreaming}
                className="text-[10px] font-bold text-white bg-slate-900 hover:bg-slate-700 px-3 py-1.5 rounded-lg transition-all uppercase tracking-wider disabled:opacity-40"
              >
                Generate Tasks
              </button>
            )}
          </div>

          {tasksLoading && (
            <div className="flex items-center gap-3 py-4">
              <div className="w-2 h-2 rounded-full bg-slate-400 animate-pulse" />
              <span className="text-[12px] text-slate-400 animate-pulse">Generating action items...</span>
            </div>
          )}

          {tasksVisible && (
            <div className="space-y-3 animate-in fade-in duration-500">
              {suggestedTasks.length > 0 ? suggestedTasks.map((task, i) => {
                const isChecked = checkedTasks.has(i);
                return (
                  <div
                    key={i}
                    onClick={() => toggleTask(i)}
                    className={`flex items-center gap-3 px-4 py-3 border rounded-xl cursor-pointer transition-all ${
                      isChecked
                        ? 'bg-zinc-50 border-zinc-100 opacity-60'
                        : 'bg-white border-zinc-100 hover:border-zinc-200'
                    }`}
                  >
                    <div className={`w-4 h-4 border-2 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                      isChecked ? 'border-slate-400 bg-slate-400' : 'border-zinc-200 hover:border-slate-400'
                    }`}>
                      {isChecked && (
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><path d="M20 6L9 17l-5-5" /></svg>
                      )}
                    </div>
                    <div className="flex flex-col flex-1">
                      <span className={`text-[11px] font-medium transition-colors ${isChecked ? 'text-zinc-400 line-through' : 'text-zinc-700'}`}>
                        {task.title}
                      </span>
                      <span className="text-[9px] text-zinc-400">{task.detail}</span>
                    </div>
                    {task.priority && (
                      <span className={`text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded shrink-0 ${
                        task.priority === 'high' ? 'bg-red-50 text-red-500'
                          : task.priority === 'medium' ? 'bg-amber-50 text-amber-500'
                          : 'bg-zinc-50 text-zinc-400'
                      }`}>
                        {task.priority}
                      </span>
                    )}
                  </div>
                );
              }) : (
                <div className="text-[11px] text-zinc-300 italic py-2">No tasks generated</div>
              )}
              {suggestedTasks.length > 0 && !tasksCreated && (
                <button
                  onClick={handleCreateTasks}
                  disabled={creatingTasks || uncheckedCount === 0}
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-bold rounded-lg transition-colors uppercase tracking-widest mt-3 disabled:opacity-50"
                >
                  {creatingTasks ? 'Creating...' : `Create ${uncheckedCount} Tasks`}
                </button>
              )}
              {tasksCreated && (
                <div className="w-full py-2.5 bg-emerald-50 text-emerald-600 text-[10px] font-bold rounded-lg text-center uppercase tracking-widest mt-3">
                  Tasks Created
                </div>
              )}
            </div>
          )}

          {!tasksVisible && !tasksLoading && (
            <div className="text-[12px] text-zinc-300 italic py-2">Click Generate Tasks to extract actionable items.</div>
          )}
        </div>
      </div>
    </div>
  );
}
