'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { streamChat } from './stream-chat';
import { CHAT_GREETING } from './ideas-constants';
import type { ObjectItem, RoutingRule, PipelineStep } from '@/types';

// ---- Types ----

export type StepType = 'summarize' | 'analyze' | 'search' | 'extract-knowledge' | 'generate-tasks';

export interface ChatMsg {
  role: 'user' | 'assistant';
  content: string;
}

export interface BreakdownPoint {
  label: string;
  detail: string;
}

export interface SearchResults {
  internalDocs: string[];
  webResults: string[];
}

export interface KnowledgeDoc {
  name: string;
  detail: string;
  status: string;
}

export interface SuggestedTask {
  title: string;
  detail: string;
  priority: string;
}

export interface StepResult {
  raw: string;
  summary?: string;
  breakdown?: BreakdownPoint[];
  searchResults?: SearchResults;
  knowledgeDocs?: KnowledgeDoc[];
  suggestedTasks?: SuggestedTask[];
}

export interface UseIdeasChat {
  messages: ChatMsg[];
  isStreaming: boolean;
  streamingContent: string;
  sendMessage: (text: string) => Promise<void>;
  runStep: (stepType: StepType, content: string) => Promise<StepResult>;
  abort: () => void;
}

// ---- Constants ----

const MAX_CONTENT_LENGTH = 6000;
const MAX_NAME_LENGTH = 200;

// ---- Default prompts (when no routing rule matches) ----

const DEFAULT_PROMPTS: Record<StepType, string> = {
  summarize:
    'Summarize the following content with key insights, themes, and implications. Be concise and actionable.',
  analyze:
    'Extract 4-6 key strategic points from the following content. Return ONLY a JSON array: [{"label": "...", "detail": "..."}]. No other text.',
  search:
    'Find related information for the following content. Use the web_research tool to search the web, and the list_items tool to find related internal documents. Return a JSON object: {"internalDocs": ["doc name 1", ...], "webResults": ["result title 1", ...]}. No other text.',
  'extract-knowledge':
    'Based on the following content, generate 2-4 knowledge document suggestions that should be saved to the knowledge base. Return ONLY a JSON array: [{"name": "...", "detail": "...", "status": "ready"}]. No other text.',
  'generate-tasks':
    'Based on the following content, generate 3-5 actionable tasks. Return ONLY a JSON array: [{"title": "...", "detail": "...", "priority": "high|medium|low"}]. No other text.',
};

// ---- Routing rule matching ----

function findMatchingRule(
  idea: ObjectItem | null,
  rules: RoutingRule[],
): RoutingRule | null {
  if (!idea || rules.length === 0) return null;

  const ideaType = String(idea.fieldValues?.type ?? '');
  const ideaTags = (idea.fieldValues?.tags as string[]) ?? [];

  for (const rule of rules) {
    if (rule.status !== 'active') continue;
    const tag = rule.tag.replace(/^#/, '');

    if (ideaType && ideaType === tag) return rule;
    if (ideaTags.some(t => t === tag)) return rule;
  }

  return null;
}

function getStepPrompt(
  stepType: StepType,
  rule: RoutingRule | null,
): string {
  if (!rule || rule.pipeline.length === 0) {
    return DEFAULT_PROMPTS[stepType];
  }

  const stepMapping: Record<StepType, string[]> = {
    summarize: ['summarize', 'summary', 'ai-summarize'],
    analyze: ['extract', 'classify', 'analyze', 'ai-extract', 'ai-classify', 'ai-analyze', 'breakdown'],
    search: ['crossref', 'search', 'context', 'web_research'],
    'extract-knowledge': ['store', 'knowledge-base', 'knowledge', 'extract-knowledge'],
    'generate-tasks': ['create-tasks', 'task-create', 'create', 'generate-tasks', 'prioritize'],
  };

  const matchNames = stepMapping[stepType];
  const matchedStep: PipelineStep | undefined = rule.pipeline.find(
    (ps) => matchNames.includes(ps.step) || matchNames.includes(ps.tool)
  );

  if (matchedStep?.prompt) {
    return matchedStep.prompt;
  }

  return DEFAULT_PROMPTS[stepType];
}

// ---- Build system prompt ----

function buildIdeasSystemPrompt(idea: ObjectItem | null, markdownContent: string): string {
  const parts: string[] = [
    'You are Contextory\'s AI analyst for the Ideas hub.',
    'You help users process new information by:',
    '1. Summarizing content and extracting key insights',
    '2. Finding related internal documents and web references',
    '3. Generating knowledge documents and action items',
    '',
  ];

  if (idea) {
    const sanitizedName = String(idea.name ?? 'Untitled').slice(0, MAX_NAME_LENGTH);
    parts.push(`Current idea: "${sanitizedName}"`);
    const ideaType = idea.fieldValues?.type;
    if (ideaType) parts.push(`Type: ${String(ideaType)}`);
  }

  if (markdownContent) {
    const safeContent = String(markdownContent).slice(0, MAX_CONTENT_LENGTH);
    const truncated = markdownContent.length > MAX_CONTENT_LENGTH
      ? safeContent + '\n...(truncated)'
      : safeContent;
    parts.push('', '--- IDEA CONTENT ---', truncated, '--- END CONTENT ---');
  }

  parts.push('', 'You have tools to search the web, read internal items, and create new items.');
  parts.push('When asked for structured data, return ONLY valid JSON with no extra text.');
  parts.push('Keep responses concise and actionable.');

  return parts.join('\n');
}

// ---- Parse helpers ----

function parseJsonFromResponse<T>(raw: string): T | null {
  try {
    return JSON.parse(raw) as T;
  } catch {
    const jsonMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/) || raw.match(/(\[[\s\S]*\])/) || raw.match(/(\{[\s\S]*\})/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[1]) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}

function parseStepResult(stepType: StepType, raw: string): StepResult {
  const result: StepResult = { raw };

  switch (stepType) {
    case 'summarize':
      result.summary = raw;
      break;

    case 'analyze': {
      const parsed = parseJsonFromResponse<BreakdownPoint[]>(raw);
      result.breakdown = parsed ?? [{ label: 'Analysis', detail: raw }];
      break;
    }

    case 'search': {
      const parsed = parseJsonFromResponse<SearchResults>(raw);
      result.searchResults = parsed ?? { internalDocs: [], webResults: [] };
      break;
    }

    case 'extract-knowledge': {
      const parsed = parseJsonFromResponse<KnowledgeDoc[]>(raw);
      result.knowledgeDocs = parsed ?? [];
      break;
    }

    case 'generate-tasks': {
      const parsed = parseJsonFromResponse<SuggestedTask[]>(raw);
      result.suggestedTasks = parsed ?? [];
      break;
    }
  }

  return result;
}

// ---- Get provider config ----

function getProviderConfig(): { provider: 'anthropic' | 'openai'; apiKey: string | undefined } {
  if (typeof window === 'undefined') {
    return { provider: 'anthropic', apiKey: undefined };
  }

  const anthropicKey = localStorage.getItem('ai_api_key_anthropic');
  if (anthropicKey) {
    return { provider: 'anthropic', apiKey: anthropicKey };
  }

  const openaiKey = localStorage.getItem('ai_api_key_openai');
  if (openaiKey) {
    return { provider: 'openai', apiKey: openaiKey };
  }

  return { provider: 'anthropic', apiKey: undefined };
}

// ---- Hook ----

export function useIdeasChat(
  idea: ObjectItem | null,
  markdownContent: string = '',
  routingRules: RoutingRule[] = [],
): UseIdeasChat {
  const [messages, setMessages] = useState<ChatMsg[]>([
    { role: 'assistant', content: CHAT_GREETING },
  ]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const abortRef = useRef<AbortController | null>(null);
  const messagesRef = useRef<ChatMsg[]>(messages);

  // Keep messagesRef in sync
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // Cleanup abort controller on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      abortRef.current = null;
    };
  }, []);

  const abort = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
    setStreamingContent('');
  }, []);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || isStreaming) return;

    const userMsg: ChatMsg = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setIsStreaming(true);
    setStreamingContent('');

    const controller = new AbortController();
    abortRef.current = controller;

    const { provider, apiKey } = getProviderConfig();
    const systemPrompt = buildIdeasSystemPrompt(idea, markdownContent);

    // Use ref to avoid stale closure
    const currentMessages = messagesRef.current;
    let accumulated = '';

    try {
      await streamChat(
        {
          messages: [...currentMessages, userMsg].map(m => ({
            role: m.role,
            content: m.content,
          })),
          systemPrompt,
          provider,
          ...(apiKey ? { apiKey } : {}),
          enableTools: true,
        },
        {
          onDelta: (delta) => {
            accumulated += delta;
            setStreamingContent(accumulated);
          },
          onToolCalls: () => {},
          onToolResult: () => {},
          onDone: () => {
            setMessages(prev => [...prev, { role: 'assistant', content: accumulated }]);
            setStreamingContent('');
            setIsStreaming(false);
          },
          onError: (error) => {
            setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${error}` }]);
            setStreamingContent('');
            setIsStreaming(false);
          },
        },
        controller.signal,
      );
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        const errMsg = err instanceof Error ? err.message : 'Unknown error';
        setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${errMsg}` }]);
      }
      setStreamingContent('');
      setIsStreaming(false);
    }
  }, [idea, markdownContent, isStreaming]);

  const runStep = useCallback(async (stepType: StepType, content: string): Promise<StepResult> => {
    const matchedRule = findMatchingRule(idea, routingRules);
    const prompt = getStepPrompt(stepType, matchedRule);

    const controller = new AbortController();
    abortRef.current = controller;
    setIsStreaming(true);
    setStreamingContent('');

    const { provider, apiKey } = getProviderConfig();
    const systemPrompt = buildIdeasSystemPrompt(idea, markdownContent);

    let accumulated = '';

    return new Promise<StepResult>((resolve) => {
      streamChat(
        {
          messages: [{ role: 'user' as const, content: `${prompt}\n\n${content}` }],
          systemPrompt,
          provider,
          ...(apiKey ? { apiKey } : {}),
          enableTools: stepType === 'search',
        },
        {
          onDelta: (delta) => {
            accumulated += delta;
            setStreamingContent(accumulated);
          },
          onToolCalls: () => {},
          onToolResult: () => {},
          onDone: () => {
            setStreamingContent('');
            setIsStreaming(false);
            resolve(parseStepResult(stepType, accumulated));
          },
          onError: (error) => {
            setStreamingContent('');
            setIsStreaming(false);
            resolve({ raw: `Error: ${error}` });
          },
        },
        controller.signal,
      ).catch(() => {
        setStreamingContent('');
        setIsStreaming(false);
        resolve({ raw: 'Request failed' });
      });
    });
  }, [idea, markdownContent, routingRules]);

  return {
    messages,
    isStreaming,
    streamingContent,
    sendMessage,
    runStep,
    abort,
  };
}
