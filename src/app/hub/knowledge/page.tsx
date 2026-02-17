'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { AIChatPanel } from '@/components/AIChatPanel';
import { HubLoadingState, KnowledgeContextSidebar, KnowledgeTreeSidebar, KnowledgeEditor, GitHubSyncPanel } from '@/components/hub';
import type { FileNode } from '@/components/hub';
import { useStore } from '@/lib/store';
import { useHubObjects } from '@/lib/use-hub-objects';

export default function KnowledgePage() {
  const { knowledgeObjectId, isReady } = useHubObjects();
  const items = useStore(s => s.items);
  const workspaces = useStore(s => s.workspaces);
  const addItem = useStore(s => s.addItem);
  const addWorkspace = useStore(s => s.addWorkspace);
  const updateWorkspace = useStore(s => s.updateWorkspace);
  const deleteWorkspace = useStore(s => s.deleteWorkspace);

  const [selectedContext, setSelectedContext] = useState<string>('global');
  const [selectedFile, setSelectedFile] = useState<FileNode | null>(null);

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
            continue; // project item with no matching workspace — skip, don't show in global
          }
        } else {
          continue; // project item with no project name — skip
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

  const handleAddDocument = async () => {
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
  };

  if (!isReady) {
    return <HubLoadingState message="Loading knowledge" />;
  }

  return (
    <div className="flex h-full bg-white overflow-hidden">
      <KnowledgeContextSidebar
        workspaces={workspaces}
        selectedContext={selectedContext}
        onSelectContext={(ctx) => { setSelectedContext(ctx); setSelectedFile(null); }}
        onCreateProject={handleCreateProject}
        onRenameProject={handleRenameProject}
        onDeleteProject={handleDeleteProject}
      />
      <KnowledgeTreeSidebar
        tree={activeTree}
        selectedFileId={selectedFile?.id ?? null}
        onSelectFile={setSelectedFile}
        onAddDocument={handleAddDocument}
      />
      <div className="flex-1 flex flex-col min-w-0">
        {/* GitHub Sync Header */}
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-indigo-100 px-6 py-2 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400">Theme Check</span>
            <span className="text-[11px] text-indigo-900 font-medium">Knowledge views:</span>
          </div>
          <div className="flex items-center gap-2">
            <a href="/hub/knowledge/opt1" className="px-2 py-1 rounded bg-white text-[9px] font-bold text-indigo-600 uppercase border border-indigo-100 hover:shadow-sm">Visual</a>
            <a href="/hub/knowledge/opt2" className="px-2 py-1 rounded bg-white text-[9px] font-bold text-indigo-600 uppercase border border-indigo-100 hover:shadow-sm">Text</a>
            <a href="/hub/knowledge/opt3" className="px-2 py-1 rounded bg-white text-[9px] font-bold text-indigo-600 uppercase border border-indigo-100 hover:shadow-sm">Data</a>
          </div>
        </div>

        <div className="h-12 px-6 flex items-center justify-between border-b border-zinc-50 bg-white shrink-0 relative">
          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em]">
            {contextLabel}
          </span>
          <GitHubSyncPanel workspaceId={selectedContext} contextLabel={contextLabel} />
        </div>
        <div className="flex-1 min-h-0">
          <KnowledgeEditor
            selectedItem={selectedItem}
            contextLabel={contextLabel}
            showCommitButton={true}
          />
        </div>
      </div>
      <AIChatPanel />
    </div>
  );
}
