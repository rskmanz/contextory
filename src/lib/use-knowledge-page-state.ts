'use client';

import { useState, useMemo, useCallback } from 'react';
import { useStore } from '@/lib/store';
import { useHubObjects } from '@/lib/use-hub-objects';
import type { FileNode } from '@/components/hub';
import type { ObjectItem } from '@/types';

export type ViewMode = 'overview' | 'workspace';

export function useKnowledgePageState() {
  const { knowledgeObjectId, isReady } = useHubObjects();
  const items = useStore(s => s.items);
  const workspaces = useStore(s => s.workspaces);
  const addItem = useStore(s => s.addItem);
  const deleteItem = useStore(s => s.deleteItem);
  const updateItem = useStore(s => s.updateItem);
  const addWorkspace = useStore(s => s.addWorkspace);
  const updateWorkspace = useStore(s => s.updateWorkspace);
  const deleteWorkspace = useStore(s => s.deleteWorkspace);

  const [selectedContext, setSelectedContext] = useState<string>('global');
  const [selectedFile, setSelectedFile] = useState<FileNode | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('overview');

  // Build tree data from real items grouped by folder
  const treesPerContext = useMemo(() => {
    if (!knowledgeObjectId) return {} as Record<string, FileNode[]>;

    const knowledgeItems = items.filter(i => i.objectId === knowledgeObjectId);
    const result: Record<string, FileNode[]> = { global: [] };

    for (const ws of workspaces) {
      result[ws.id] = [];
    }

    for (const item of knowledgeItems) {
      const origin = (item.fieldValues?.origin as string) || 'global';
      const folder = (item.fieldValues?.folder as string) || 'Unsorted';
      const projectName = (item.fieldValues?.projectName as string) || '';

      let contextKey = 'global';
      if (origin === 'project') {
        if (projectName) {
          const ws = workspaces.find(w => w.name === projectName);
          if (ws) {
            contextKey = ws.id;
          } else {
            continue;
          }
        } else {
          continue;
        }
      }

      if (!result[contextKey]) {
        result[contextKey] = [];
      }

      let folderNode = result[contextKey].find(n => n.name === folder && n.type === 'folder');
      if (!folderNode) {
        folderNode = { id: `folder-${contextKey}-${folder}`, name: folder, type: 'folder', children: [] };
        result[contextKey].push(folderNode);
      }

      folderNode.children = folderNode.children || [];
      folderNode.children.push({
        id: item.id,
        name: item.name,
        type: 'file',
      });
    }

    return result;
  }, [items, knowledgeObjectId, workspaces]);

  const activeTree = treesPerContext[selectedContext] || [];

  const selectedItem = useMemo(() => {
    if (!selectedFile || selectedFile.type === 'folder') return null;
    return items.find(i => i.id === selectedFile.id) ?? null;
  }, [selectedFile, items]);

  const contextLabel = selectedContext === 'global'
    ? 'Global'
    : (workspaces.find(w => w.id === selectedContext)?.name || 'Project');

  // Filtered docs for the selected context
  const contextDocs = useMemo((): ObjectItem[] => {
    if (!knowledgeObjectId) return [];
    const allDocs = items.filter(i => i.objectId === knowledgeObjectId);

    if (selectedContext === 'global') {
      return allDocs.filter(i => (i.fieldValues?.origin as string) !== 'project');
    }

    const ws = workspaces.find(w => w.id === selectedContext);
    if (!ws) return [];
    return allDocs.filter(i => (i.fieldValues?.projectName as string) === ws.name);
  }, [items, knowledgeObjectId, selectedContext, workspaces]);

  // Handlers
  const handleCreateProject = useCallback(async () => {
    await addWorkspace({ name: 'New Project', icon: '', gradient: '', category: '' });
  }, [addWorkspace]);

  const handleRenameProject = useCallback(async (id: string, name: string) => {
    await updateWorkspace(id, { name });
  }, [updateWorkspace]);

  const handleDeleteProject = useCallback(async (id: string) => {
    await deleteWorkspace(id);
    if (selectedContext === id) {
      setSelectedContext('global');
      setSelectedFile(null);
    }
  }, [deleteWorkspace, selectedContext]);

  const handleAddDocument = useCallback(async () => {
    if (!knowledgeObjectId) return;

    const isProject = selectedContext !== 'global';
    const ws = isProject ? workspaces.find(w => w.id === selectedContext) : null;

    const newId = await addItem({
      objectId: knowledgeObjectId,
      name: 'Untitled Document',
      projectId: null,
      fieldValues: {
        folder: 'Unsorted',
        origin: isProject ? 'project' : 'global',
        ...(ws ? { projectName: ws.name } : {}),
      },
    });

    setSelectedFile({ id: newId, name: 'Untitled Document', type: 'file' });
    setViewMode('workspace');
  }, [addItem, knowledgeObjectId, selectedContext, workspaces]);

  const handleSelectContext = useCallback((ctx: string) => {
    setSelectedContext(ctx);
    setSelectedFile(null);
  }, []);

  const enterWorkspace = useCallback((file: FileNode) => {
    setSelectedFile(file);
    setViewMode('workspace');
  }, []);

  const exitWorkspace = useCallback(() => {
    setSelectedFile(null);
    setViewMode('overview');
  }, []);

  return {
    // State
    isReady,
    knowledgeObjectId,
    selectedContext,
    selectedFile,
    viewMode,
    // Derived
    activeTree,
    selectedItem,
    contextLabel,
    contextDocs,
    // Sidebar props
    workspaces,
    // Actions
    setSelectedFile,
    handleSelectContext,
    handleCreateProject,
    handleRenameProject,
    handleDeleteProject,
    handleAddDocument,
    addItem,
    deleteItem,
    updateItem,
    // View navigation
    enterWorkspace,
    exitWorkspace,
    setViewMode,
  };
}
