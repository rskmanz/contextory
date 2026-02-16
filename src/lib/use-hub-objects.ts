'use client';

import { useEffect, useMemo } from 'react';
import { useStore } from '@/lib/store';
import type { FieldDefinition } from '@/types';

const HUB_OBJECT_DEFINITIONS = [
  {
    name: 'Hub Ideas',
    icon: '💡',
    type: 'note',
    category: 'Hub',
    fields: [
      {
        id: 'type', name: 'Type', type: 'select' as const,
        options: [
          { id: 'memo', label: 'Memo' },
          { id: 'link', label: 'Link' },
          { id: 'note', label: 'Note' },
          { id: 'meeting', label: 'Meeting' },
          { id: 'research', label: 'Research' },
        ],
      },
      {
        id: 'tags', name: 'Tags', type: 'multiSelect' as const,
        options: [
          { id: 'ai', label: 'AI' },
          { id: 'product', label: 'Product' },
          { id: 'research', label: 'Research' },
          { id: 'meeting', label: 'Meeting' },
        ],
      },
      {
        id: 'status', name: 'Status', type: 'select' as const,
        options: [
          { id: 'new', label: 'New' },
          { id: 'routing', label: 'Routing' },
          { id: 'processed', label: 'Processed' },
        ],
      },
    ] satisfies FieldDefinition[],
  },
  {
    name: 'Hub Tasks',
    icon: '✅',
    type: 'task',
    category: 'Hub',
    fields: [
      {
        id: 'status', name: 'Status', type: 'select' as const,
        options: [
          { id: 'todo', label: 'Todo' },
          { id: 'in-progress', label: 'In Progress' },
          { id: 'done', label: 'Done' },
        ],
      },
      { id: 'category', name: 'Category', type: 'text' as const },
      {
        id: 'priority', name: 'Priority', type: 'select' as const,
        options: [
          { id: 'low', label: 'Low' },
          { id: 'medium', label: 'Medium' },
          { id: 'high', label: 'High' },
        ],
      },
      { id: 'dueDate', name: 'Due Date', type: 'date' as const },
      {
        id: 'origin', name: 'Origin', type: 'select' as const,
        options: [
          { id: 'global', label: 'Global' },
          { id: 'project', label: 'Project' },
        ],
      },
      { id: 'projectName', name: 'Project', type: 'text' as const },
    ] satisfies FieldDefinition[],
  },
  {
    name: 'Hub Knowledge',
    icon: '📚',
    type: 'document',
    category: 'Hub',
    fields: [
      { id: 'folder', name: 'Folder', type: 'text' as const },
      {
        id: 'origin', name: 'Origin', type: 'select' as const,
        options: [
          { id: 'global', label: 'Global' },
          { id: 'project', label: 'Project' },
        ],
      },
      { id: 'projectName', name: 'Project', type: 'text' as const },
    ] satisfies FieldDefinition[],
  },
];

interface HubObjects {
  ideasObjectId: string | null;
  tasksObjectId: string | null;
  knowledgeObjectId: string | null;
  isReady: boolean;
}

export function useHubObjects(): HubObjects {
  const objects = useStore((s) => s.objects);
  const isLoaded = useStore((s) => s.isLoaded);
  const addObject = useStore((s) => s.addObject);
  const loadData = useStore((s) => s.loadData);

  // Ensure store is loaded
  useEffect(() => {
    loadData();
  }, [loadData]);

  // Find existing hub objects
  const hubObjects = useMemo(() => {
    const ideas = objects.find((o) => o.name === 'Hub Ideas' && o.category === 'Hub');
    const tasks = objects.find((o) => o.name === 'Hub Tasks' && o.category === 'Hub');
    const knowledge = objects.find((o) => o.name === 'Hub Knowledge' && o.category === 'Hub');
    return { ideas, tasks, knowledge };
  }, [objects]);

  // Create missing hub objects
  useEffect(() => {
    if (!isLoaded) return;

    const createMissing = async () => {
      for (const def of HUB_OBJECT_DEFINITIONS) {
        const existing = objects.find((o) => o.name === def.name && o.category === 'Hub');
        if (!existing) {
          await addObject({
            name: def.name,
            icon: def.icon,
            type: def.type,
            category: def.category,
            builtIn: true,
            availableGlobal: true,
            availableInWorkspaces: ['*'],
            availableInProjects: ['*'],
            fields: def.fields,
          });
        }
      }
    };

    createMissing();
  }, [isLoaded, objects, addObject]);

  return {
    ideasObjectId: hubObjects.ideas?.id ?? null,
    tasksObjectId: hubObjects.tasks?.id ?? null,
    knowledgeObjectId: hubObjects.knowledge?.id ?? null,
    isReady: isLoaded && !!hubObjects.ideas && !!hubObjects.tasks && !!hubObjects.knowledge,
  };
}
