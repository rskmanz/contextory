import { RoutingRule, RoutingLog, ObjectItem } from '@/types';

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options);
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Request failed');
  return data.data;
}

// Routing Rules
export async function fetchRoutingRules(): Promise<RoutingRule[]> {
  return fetchJson<RoutingRule[]>('/api/routing-rules');
}

export async function createRoutingRule(rule: Omit<RoutingRule, 'id'>): Promise<RoutingRule> {
  return fetchJson<RoutingRule>('/api/routing-rules', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(rule),
  });
}

export async function updateRoutingRule(id: string, updates: Partial<RoutingRule>): Promise<RoutingRule> {
  return fetchJson<RoutingRule>(`/api/routing-rules/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
}

export async function deleteRoutingRule(id: string): Promise<void> {
  await fetch(`/api/routing-rules/${id}`, { method: 'DELETE' });
}

// Routing Logs
export async function fetchRoutingLogs(filters?: { ruleId?: string }): Promise<RoutingLog[]> {
  const params = new URLSearchParams();
  if (filters?.ruleId) params.set('ruleId', filters.ruleId);
  return fetchJson<RoutingLog[]>(`/api/routing-logs?${params}`);
}

// Hub Items (thin wrappers - use objectId filters)
export async function fetchHubItems(objectId: string): Promise<ObjectItem[]> {
  return fetchJson<ObjectItem[]>(`/api/items?objectId=${objectId}`);
}

export async function createHubItem(objectId: string, data: { name: string; fieldValues?: Record<string, unknown> }): Promise<ObjectItem> {
  return fetchJson<ObjectItem>('/api/items', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...data, objectId }),
  });
}
