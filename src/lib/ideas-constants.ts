// Default field values for new ideas
export const IDEAS_DEFAULTS = {
  name: 'New Idea',
  type: 'memo',
  status: 'new',
} as const;

// Default field values for tasks created from ideas
export const TASK_DEFAULTS = {
  status: 'todo',
  priority: 'medium',
  origin: 'global',
} as const;

// Default field values for knowledge extracted from ideas
export const KNOWLEDGE_DEFAULTS = {
  folder: 'Extracted',
  origin: 'global',
} as const;

// Chat greeting
export const CHAT_GREETING = 'Hello! How can I help you analyze this idea?';

// Status display styling
export const IDEA_STATUS_STYLES: Record<string, string> = {
  new: 'bg-blue-50 text-blue-500',
  routing: 'bg-amber-50 text-amber-500',
  processed: 'bg-emerald-50 text-emerald-500',
};
export const IDEA_STATUS_DEFAULT_STYLE = 'bg-zinc-50 text-zinc-400';

// Model display names
export const MODEL_LABELS: Record<string, string> = {
  openai: 'GPT-4o',
  anthropic: 'Claude',
};
