'use client';

import React, { useState } from 'react';
import { PhaseHeader } from '../PhaseHeader';
import type { ObjectItem } from '@/types';
import type { Tab } from '../HubTabBar';
import type { StepType, StepResult } from '@/lib/use-ideas-chat';

interface ResearchSectionProps {
  item: ObjectItem;
  onOpenTab: (tab: Tab) => void;
  onRunStep: (stepType: StepType, content: string) => Promise<StepResult>;
  markdownContent: string;
  isStreaming?: boolean;
}

export function ResearchSection({ item, onOpenTab, onRunStep, markdownContent, isStreaming }: ResearchSectionProps) {
  const [summaryVisible, setSummaryVisible] = useState(false);
  const [breakdownVisible, setBreakdownVisible] = useState(false);
  const [contextVisible, setContextVisible] = useState(false);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [breakdownLoading, setBreakdownLoading] = useState(false);
  const [contextLoading, setContextLoading] = useState(false);

  // AI results
  const [summaryText, setSummaryText] = useState('');
  const [breakdownPoints, setBreakdownPoints] = useState<{ label: string; detail: string }[]>([]);
  const [internalDocs, setInternalDocs] = useState<string[]>([]);
  const [webResults, setWebResults] = useState<string[]>([]);

  const contentToAnalyze = markdownContent || item.name;

  const handleSummarize = async () => {
    setSummaryLoading(true);
    try {
      const result = await onRunStep('summarize', contentToAnalyze);
      setSummaryText(result.summary ?? result.raw);
      setSummaryVisible(true);
    } catch {
      setSummaryText('Failed to generate summary. Please check your API key in Settings.');
      setSummaryVisible(true);
    } finally {
      setSummaryLoading(false);
    }
  };

  const handleBreakdown = async () => {
    setBreakdownLoading(true);
    try {
      const result = await onRunStep('analyze', contentToAnalyze);
      setBreakdownPoints(result.breakdown ?? []);
      setBreakdownVisible(true);
    } catch {
      setBreakdownPoints([{ label: 'Error', detail: 'Failed to analyze. Please check your API key.' }]);
      setBreakdownVisible(true);
    } finally {
      setBreakdownLoading(false);
    }
  };

  const handleContext = async () => {
    setContextLoading(true);
    try {
      const result = await onRunStep('search', contentToAnalyze);
      setInternalDocs(result.searchResults?.internalDocs ?? []);
      setWebResults(result.searchResults?.webResults ?? []);
      setContextVisible(true);
    } catch {
      setInternalDocs([]);
      setWebResults([]);
      setContextVisible(true);
    } finally {
      setContextLoading(false);
    }
  };

  return (
    <div id="research" className="relative bg-white group/section border-y border-zinc-100 px-6 py-12">
      <div className="mb-8">
        <PhaseHeader step="02" title="Intelligence Enrichment" subtitle="Research & Discovery" />
      </div>

      <div className="space-y-6">
        {/* AI Summary */}
        <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6 hover:shadow-md transition-all group/card">
          <div className="flex items-center justify-between mb-4">
            <div className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider">AI Summary</div>
            {!summaryVisible && !summaryLoading && (
              <button
                onClick={handleSummarize}
                disabled={isStreaming}
                className="text-[10px] font-bold text-white bg-slate-900 hover:bg-slate-700 px-3 py-1.5 rounded-lg transition-all uppercase tracking-wider disabled:opacity-40"
              >
                Summarize
              </button>
            )}
            {summaryVisible && (
              <button
                onClick={() => onOpenTab({
                  id: `research-${item.id}`,
                  label: `Research: ${item.name}`,
                  type: 'editor',
                  content: `# Research: ${item.name}\n\n${summaryText}`,
                })}
                className="text-[10px] text-zinc-400 hover:text-zinc-900 font-medium px-2 py-1 rounded bg-zinc-50 border border-zinc-100/50 transition-all"
              >
                Edit Insights
              </button>
            )}
          </div>

          {summaryLoading && (
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-slate-400 animate-pulse" />
              <span className="text-[12px] text-slate-400 animate-pulse">Analyzing content...</span>
            </div>
          )}

          {summaryVisible && (
            <div className="text-[13px] leading-[1.7] text-zinc-600 max-w-2xl animate-in fade-in duration-500 whitespace-pre-wrap">
              {summaryText}
            </div>
          )}

          {!summaryVisible && !summaryLoading && (
            <div className="text-[12px] text-zinc-300 italic">Click Summarize to generate an AI analysis of this content.</div>
          )}
        </div>

        {/* Strategic Breakdown */}
        <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6 hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider">Strategic Breakdown</div>
            {!breakdownVisible && !breakdownLoading && (
              <button
                onClick={handleBreakdown}
                disabled={isStreaming}
                className="text-[10px] font-bold text-white bg-slate-900 hover:bg-slate-700 px-3 py-1.5 rounded-lg transition-all uppercase tracking-wider disabled:opacity-40"
              >
                Analyze
              </button>
            )}
          </div>

          {breakdownLoading && (
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-slate-400 animate-pulse" />
              <span className="text-[12px] text-slate-400 animate-pulse">Breaking down key points...</span>
            </div>
          )}

          {breakdownVisible && (
            <div className="grid grid-cols-2 gap-y-5 gap-x-12 animate-in fade-in duration-500">
              {breakdownPoints.map((point, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-md bg-slate-900 text-white flex items-center justify-center text-[9px] font-bold mt-0.5 shrink-0">
                    {i + 1}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[12px] text-zinc-700 font-medium leading-tight mb-1">{point.label}</span>
                    <span className="text-[10px] text-zinc-400">{point.detail}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!breakdownVisible && !breakdownLoading && (
            <div className="text-[12px] text-zinc-300 italic">Click Analyze to extract key strategic points.</div>
          )}
        </div>

        {/* Context & Reference */}
        <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6 hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Context & Reference</div>
            {!contextVisible && !contextLoading && (
              <button
                onClick={handleContext}
                disabled={isStreaming}
                className="text-[10px] font-bold text-white bg-slate-900 hover:bg-slate-700 px-3 py-1.5 rounded-lg transition-all uppercase tracking-wider disabled:opacity-40"
              >
                Search
              </button>
            )}
            {contextLoading && (
              <div className="flex items-center gap-2">
                <div className="w-1 h-1 rounded-full bg-slate-400 animate-pulse" />
                <span className="text-[10px] text-slate-400 font-medium italic animate-pulse">Searching...</span>
              </div>
            )}
          </div>

          {contextVisible && (
            <div className="grid grid-cols-2 gap-10 animate-in fade-in duration-500">
              <div>
                <div className="text-[9px] text-zinc-300 font-medium mb-3 uppercase flex items-center gap-2">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>
                  Internal Docs
                </div>
                <div className="space-y-1.5">
                  {internalDocs.length > 0 ? internalDocs.map((doc, i) => (
                    <div key={i} className="text-[11px] text-zinc-600 px-3 py-2 rounded-lg bg-white border border-zinc-100 shadow-sm flex items-center justify-between group cursor-pointer hover:border-slate-200 transition-colors">
                      <span className="truncate">{doc}</span>
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-zinc-300 group-hover:text-slate-400 shrink-0 ml-2"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
                    </div>
                  )) : (
                    <div className="text-[11px] text-zinc-300 italic py-2">No internal docs found</div>
                  )}
                </div>
              </div>
              <div>
                <div className="text-[9px] text-zinc-300 font-medium mb-3 uppercase flex items-center gap-2">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></svg>
                  Web Discovery
                </div>
                <div className="space-y-1.5">
                  {webResults.length > 0 ? webResults.map((link, i) => (
                    <div key={i} className="text-[11px] text-zinc-600 px-3 py-2 rounded-lg bg-white border border-zinc-100 shadow-sm flex items-center justify-between group cursor-pointer hover:border-slate-200 transition-colors">
                      <span className="truncate">{link}</span>
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-zinc-300 group-hover:text-slate-400 shrink-0 ml-2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></svg>
                    </div>
                  )) : (
                    <div className="text-[11px] text-zinc-300 italic py-2">No web results found</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {!contextVisible && !contextLoading && (
            <div className="text-[12px] text-zinc-300 italic">Click Search to find related internal docs and web references.</div>
          )}
        </div>
      </div>

      {/* Vertical Pipeline Connector */}
      <div className="absolute bottom-0 left-[34px] w-[2px] h-8 bg-gradient-to-b from-zinc-200 to-transparent translate-y-full z-10" />
    </div>
  );
}
