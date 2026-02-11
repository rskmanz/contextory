'use client';

import React, { Suspense, useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Breadcrumb } from '@/components/layout/Breadcrumb';
import { AddContextModal } from '@/components/modals/AddContextModal';
import { EditContextModal } from '@/components/modals/EditContextModal';
import { AddObjectModal } from '@/components/modals/AddObjectModal';
import { EditObjectModal } from '@/components/modals/EditObjectModal';
import { DeleteConfirmModal } from '@/components/modals/DeleteConfirmModal';
import { WorkspacesPanel, ContextsObjectsPanel } from '@/components/workspace/WorkspaceSidebar';
import { WorkspaceContent } from '@/components/workspace/WorkspaceContent';
import { RightSidebar } from '@/components/views/RightSidebar';
import { CollapsibleSidebar } from '@/components/ui/CollapsibleSidebar';
import { useModalState } from '@/hooks/useModalState';
import { useStore } from '@/lib/store';
import { Context, ObjectType, ObjectItem, Project, ViewStyle, ContextType } from '@/types';

type ActiveTab = { type: 'context'; id: string } | { type: 'object'; id: string } | { type: 'item'; id: string };
type ModalName = 'addContext' | 'editContext' | 'addObject' | 'editObject' | 'deleteConfirm';

function DashboardContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // --- Store ---
  const workspaces = useStore((state) => state.workspaces);
  const projects = useStore((state) => state.projects);
  const items = useStore((state) => state.items);
  const objects = useStore((state) => state.objects);
  const contexts = useStore((state) => state.contexts);
  const loadData = useStore((state) => state.loadData);
  const isLoaded = useStore((state) => state.isLoaded);
  const addContext = useStore((state) => state.addContext);
  const updateContext = useStore((state) => state.updateContext);
  const deleteContext = useStore((state) => state.deleteContext);
  const deleteObject = useStore((state) => state.deleteObject);
  const deleteItem = useStore((state) => state.deleteItem);
  const updateObject = useStore((state) => state.updateObject);
  const updateItem = useStore((state) => state.updateItem);
  const getGlobalObjects = useStore((state) => state.getGlobalObjects);
  const getGlobalContexts = useStore((state) => state.getGlobalContexts);
  const getWorkspaceObjects = useStore((state) => state.getWorkspaceObjects);
  const getWorkspaceContexts = useStore((state) => state.getWorkspaceContexts);
  const getProjectObjects = useStore((state) => state.getProjectObjects);
  const getProjectContexts = useStore((state) => state.getProjectContexts);

  // --- UI State ---
  const [activeTab, setActiveTab] = useState<ActiveTab | null>(null);
  const [isMarkdownSidebarOpen, setIsMarkdownSidebarOpen] = useState(false);
  const [leftPinned, setLeftPinned] = useState(true);
  const [rightPinned, setRightPinned] = useState(false);
  const [objectViewScope, setObjectViewScope] = useState<'workspace' | 'project'>('workspace');
  const [contextViewScope, setContextViewScope] = useState<'workspace' | 'project'>('workspace');
  const userSettings = useStore((state) => state.userSettings);
  const [objectDisplayMode, setObjectDisplayMode] = useState<'grid' | 'list' | 'table' | 'kanban' | 'gantt'>(userSettings.defaultViewMode);

  // --- Navigation State (connected sidebars) ---
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  // Derived values from selection
  const viewLevel: 'global' | 'workspace' | 'project' =
    selectedProjectId ? 'project' : selectedWorkspaceId ? 'workspace' : 'global';
  const workspace = selectedWorkspaceId || '';
  const project = selectedProjectId || '';

  const currentWorkspace = selectedWorkspaceId
    ? workspaces.find(w => w.id === selectedWorkspaceId) || null
    : null;
  const currentProject = selectedProjectId
    ? projects.find(p => p.id === selectedProjectId) || null
    : null;
  const workspaceProjects = selectedWorkspaceId
    ? projects.filter(p => p.workspaceId === selectedWorkspaceId)
    : [];

  const modal = useModalState<ModalName>();

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const itemId = searchParams.get('item');
    if (itemId && isLoaded) {
      setActiveTab({ type: 'item', id: itemId });
    }
  }, [searchParams, isLoaded]);

  // --- Scoped data ---
  const globalContexts = getGlobalContexts();
  const globalObjects = getGlobalObjects();
  const workspaceContexts = selectedWorkspaceId ? getWorkspaceContexts(selectedWorkspaceId) : [];
  const workspaceObjects = selectedWorkspaceId ? getWorkspaceObjects(selectedWorkspaceId) : [];
  const projectContexts = selectedProjectId ? getProjectContexts(selectedProjectId) : [];
  const projectObjects = selectedProjectId ? getProjectObjects(selectedProjectId) : [];

  // Filtered objects for the sidebar (based on scope)
  const displayedObjects =
    viewLevel === 'project' ? [...projectObjects, ...workspaceObjects, ...globalObjects] :
    viewLevel === 'workspace' ? [...workspaceObjects, ...globalObjects] :
    globalObjects;

  const filteredObjects = viewLevel === 'project' && objectViewScope === 'project'
    ? displayedObjects.filter(obj =>
        obj.availableInProjects.includes('*') || obj.availableInProjects.includes(project))
    : viewLevel !== 'global' && objectViewScope === 'workspace'
    ? displayedObjects.filter(obj =>
        obj.availableInWorkspaces.includes('*') || obj.availableInWorkspaces.includes(workspace) || obj.availableGlobal)
    : displayedObjects;

  // Filtered contexts for sidebar
  const filteredContexts =
    viewLevel === 'project' ? [...projectContexts, ...workspaceContexts, ...globalContexts] :
    viewLevel === 'workspace' ? [...workspaceContexts, ...globalContexts] :
    globalContexts;

  // All objects for resolving selections (search across all scopes)
  const allAvailableObjects = [...projectObjects, ...workspaceObjects, ...globalObjects];

  // Auto-select first object when scope changes
  useEffect(() => {
    if (!activeTab && filteredObjects.length > 0) {
      setActiveTab({ type: 'object', id: filteredObjects[0].id });
    }
  }, [filteredObjects, activeTab]);

  // Resolved selections
  const selectedContext = activeTab?.type === 'context'
    ? filteredContexts.find((c) => c.id === activeTab.id)
    : null;

  const selectedObject = activeTab?.type === 'object'
    ? allAvailableObjects.find((o) => o.id === activeTab.id)
    : null;

  const selectedItem = activeTab?.type === 'item'
    ? items.find((i) => i.id === activeTab.id)
    : null;

  const selectedItemObject = selectedItem
    ? allAvailableObjects.find((o) => o.id === selectedItem.objectId)
    : null;

  // --- Navigation handlers ---

  const handleSelectWorkspace = useCallback((wsId: string) => {
    setSelectedWorkspaceId(wsId);
    setSelectedProjectId(null);
    setActiveTab(null);
    setObjectViewScope('workspace');
  }, []);

  const handleSelectProject = useCallback((wsId: string, projId: string) => {
    setSelectedWorkspaceId(wsId);
    setSelectedProjectId(projId);
    setActiveTab(null);
    setObjectViewScope('project');
  }, []);

  const handleSelectGlobal = useCallback(() => {
    setSelectedWorkspaceId(null);
    setSelectedProjectId(null);
    setActiveTab(null);
    setObjectViewScope('workspace');
  }, []);

  // --- Handlers ---

  const handleRemoveObject = async (obj: ObjectType) => {
    await deleteObject(obj.id);
    if (activeTab?.type === 'object' && activeTab.id === obj.id) {
      setActiveTab(null);
    }
  };

  const confirmDelete = async () => {
    const deletingItem = modal.getData<{ type: 'context' | 'object' | 'item'; item: Context | ObjectType | ObjectItem }>();
    if (!deletingItem) return;

    if (deletingItem.type === 'context') {
      await deleteContext(deletingItem.item.id);
      if (activeTab?.type === 'context' && activeTab.id === deletingItem.item.id) setActiveTab(null);
    } else if (deletingItem.type === 'object') {
      await deleteObject(deletingItem.item.id);
      if (activeTab?.type === 'object' && activeTab.id === deletingItem.item.id) setActiveTab(null);
    } else if (deletingItem.type === 'item') {
      await deleteItem(deletingItem.item.id);
      if (activeTab?.type === 'item' && activeTab.id === deletingItem.item.id) setActiveTab(null);
    }
    modal.close();
  };

  const handleQuickCreateContext = async () => {
    const id = await addContext({
      name: 'Untitled',
      icon: '📝',
      scope: viewLevel === 'project' ? 'project' : viewLevel === 'workspace' ? 'workspace' : 'global',
      workspaceId: (selectedWorkspaceId || null) as unknown as string,
      projectId: (selectedProjectId || null) as unknown as string,
      data: { nodes: [], edges: [] },
    });
    setActiveTab({ type: 'context', id });
  };

  const handleSelectVisualization = async (viewStyle: ViewStyle, type: ContextType) => {
    if (selectedContext) {
      await updateContext(selectedContext.id, { viewStyle, type });
    }
  };

  // --- Determine modal scopes based on current selection ---
  const addObjectScope = viewLevel === 'project' ? 'project' : viewLevel === 'workspace' ? 'workspace' : 'global';
  const addObjectAllowedScopes: Array<'global' | 'workspace' | 'project'> =
    viewLevel === 'project' ? ['project', 'workspace', 'global'] :
    viewLevel === 'workspace' ? ['workspace', 'global'] :
    ['global'];

  // --- Loading ---

  if (!isLoaded) {
    return (
      <div className="flex h-screen bg-white font-sans overflow-hidden">
        <div className="flex-1 flex items-center justify-center">
          <div className="text-zinc-400">Loading...</div>
        </div>
      </div>
    );
  }

  // --- Delete modal helpers ---

  const deletingData = modal.getData<{ type: 'context' | 'object' | 'item'; item: Context | ObjectType | ObjectItem }>();

  const deleteTitle =
    deletingData?.type === 'context' ? 'Delete Context' :
    deletingData?.type === 'item' ? 'Delete Item' :
    'Delete Object';

  const deleteMessage =
    deletingData?.type === 'context'
      ? `Are you sure you want to delete "${(deletingData.item as Context).name}"? This will delete all nodes and connections.`
      : deletingData?.type === 'item'
      ? `Are you sure you want to delete "${(deletingData.item as ObjectItem).name}"?`
      : `Are you sure you want to delete "${(deletingData?.item as ObjectType)?.name}"? This will delete all items in this object.`;

  // --- Breadcrumb ---
  const breadcrumbItems = [];
  breadcrumbItems.push({
    label: 'Global',
    icon: '🌐',
    onClick: handleSelectGlobal,
    options: workspaces.map(ws => ({
      label: ws.name,
      icon: ws.icon,
      onClick: () => handleSelectWorkspace(ws.id),
    })),
  });
  if (currentWorkspace) {
    breadcrumbItems.push({
      label: currentWorkspace.name,
      icon: currentWorkspace.icon || '📁',
      onClick: () => handleSelectWorkspace(currentWorkspace.id),
      options: workspaceProjects.map(proj => ({
        label: proj.name,
        icon: proj.categoryIcon || '📁',
        onClick: () => handleSelectProject(currentWorkspace.id, proj.id),
      })),
    });
  }
  if (currentProject) {
    breadcrumbItems.push({
      label: currentProject.name,
      icon: currentProject.categoryIcon || '📁',
    });
  }

  return (
    <div className="flex h-screen bg-white font-sans overflow-hidden">
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-zinc-100 px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div
              onClick={() => router.push('/workspace')}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-900 bg-zinc-100 cursor-pointer hover:bg-zinc-200 transition-colors"
              title="Home"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                <polyline points="9 22 9 12 15 12 15 22"></polyline>
              </svg>
            </div>
            <Breadcrumb items={breadcrumbItems} />
          </div>

          <div className="flex items-center gap-2">
            {selectedItem && selectedItemObject && (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-zinc-50 rounded-lg border border-zinc-200">
                <span className="text-sm">{selectedItemObject.icon}</span>
                <span className="text-sm font-medium text-zinc-700 truncate max-w-[150px]">{selectedItem.name}</span>
                <button
                  onClick={() => setActiveTab({ type: 'object', id: selectedItemObject.id })}
                  className="text-xs text-zinc-500 hover:text-zinc-700"
                  title="Back to object"
                >
                  ←
                </button>
              </div>
            )}

            <Link
              href="/settings"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 transition-all"
              title="Settings"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3"></circle>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
              </svg>
            </Link>
          </div>
        </div>

        {/* Content area */}
        <div className="flex-1 flex overflow-hidden">
          <CollapsibleSidebar
            side="left"
            defaultWidth={420}
            resizable
            pinned={leftPinned}
            onPinnedChange={setLeftPinned}
            label="Navigation"
            icon={
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            }
          >
            <div className="flex h-full w-full">
              <div className="w-48 flex-shrink-0 overflow-hidden">
                <WorkspacesPanel
                  viewLevel="global"
                  setViewLevel={() => {}}
                  workspace={workspace}
                  project={project}
                  currentWorkspace={currentWorkspace as any}
                  workspaces={workspaces}
                  projects={projects}
                  workspaceProjects={workspaceProjects}
                  items={items}
                  onEditProject={() => {}}
                  onDeleteProject={() => {}}
                  onSelectWorkspace={handleSelectWorkspace}
                  onSelectProject={handleSelectProject}
                  onSelectGlobal={handleSelectGlobal}
                  selectedProjectId={selectedProjectId || undefined}
                />
              </div>
              <div className="flex-1 min-w-0 overflow-hidden">
                <ContextsObjectsPanel
                  viewLevel={viewLevel}
                  activeTab={activeTab}
                  setActiveTab={setActiveTab}
                  filteredContexts={filteredContexts}
                  contextViewScope={contextViewScope}
                  setContextViewScope={setContextViewScope}
                  onQuickCreateContext={handleQuickCreateContext}
                  onEditContext={(ctx) => modal.open('editContext', ctx)}
                  onDeleteContext={(ctx) => modal.open('deleteConfirm', { type: 'context', item: ctx })}
                  filteredObjects={filteredObjects}
                  objectViewScope={objectViewScope}
                  setObjectViewScope={setObjectViewScope}
                  onAddObject={() => modal.open('addObject')}
                  onEditObject={(obj) => modal.open('editObject', obj)}
                  onRemoveObject={handleRemoveObject}
                  items={items}
                  projects={projects}
                  workspace={workspace}
                  project={project}
                  onUpdateItem={(id, data) => updateItem(id, data)}
                  onDeleteItem={(item) => modal.open('deleteConfirm', { type: 'item', item })}
                />
              </div>
            </div>
          </CollapsibleSidebar>

          <WorkspaceContent
            selectedContext={selectedContext || null}
            selectedObject={selectedObject || null}
            selectedItem={selectedItem || null}
            currentProject={currentProject}
            currentWorkspace={currentWorkspace as any}
            project={project}
            workspace={workspace}
            viewLevel={viewLevel}
            items={items}
            isMarkdownSidebarOpen={isMarkdownSidebarOpen}
            onCloseMarkdownSidebar={() => setIsMarkdownSidebarOpen(false)}
            objectDisplayMode={objectDisplayMode}
            onObjectDisplayModeChange={setObjectDisplayMode}
            setActiveTab={setActiveTab}
            onSelectVisualization={handleSelectVisualization}
            onQuickCreateContext={handleQuickCreateContext}
            globalContexts={globalContexts}
            workspaceContexts={workspaceContexts}
            projectContexts={projectContexts}
            globalObjects={globalObjects}
            workspaceObjects={workspaceObjects}
            projectObjects={projectObjects}
            onSelectWorkspace={handleSelectWorkspace}
            onSelectProject={handleSelectProject}
          />

          {/* Right Sidebar */}
          <CollapsibleSidebar
            side="right"
            defaultWidth={320}
            resizable
            pinned={rightPinned}
            onPinnedChange={setRightPinned}
            label="AI Chat"
            icon={
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
              </svg>
            }
          >
            <RightSidebar
              context={selectedContext || undefined}
              object={selectedObject || undefined}
              item={selectedItem || undefined}
            />
          </CollapsibleSidebar>
        </div>
      </div>

      {/* Modals */}
      <AddContextModal
        isOpen={modal.isOpen('addContext')}
        onClose={modal.close}
        workspaceId={selectedWorkspaceId || null}
        projectId={selectedProjectId || null}
        defaultScope={addObjectScope}
        allowedScopes={addObjectAllowedScopes}
        objects={objects}
      />

      <EditContextModal
        isOpen={modal.isOpen('editContext')}
        onClose={modal.close}
        context={modal.isOpen('editContext') ? modal.getData<Context>() ?? null : null}
        objects={objects}
      />

      <AddObjectModal
        isOpen={modal.isOpen('addObject')}
        onClose={modal.close}
        workspaceId={selectedWorkspaceId || null}
        projectId={selectedProjectId || null}
        defaultScope={addObjectScope}
        allowedScopes={addObjectAllowedScopes}
      />

      <EditObjectModal
        isOpen={modal.isOpen('editObject')}
        onClose={modal.close}
        object={modal.isOpen('editObject') ? modal.getData<ObjectType>() ?? null : null}
      />

      <DeleteConfirmModal
        isOpen={modal.isOpen('deleteConfirm')}
        onClose={modal.close}
        onConfirm={confirmDelete}
        title={deleteTitle}
        message={deleteMessage}
      />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={
      <div className="flex h-screen bg-white font-sans overflow-hidden">
        <div className="flex-1 flex items-center justify-center">
          <div className="text-zinc-400">Loading...</div>
        </div>
      </div>
    }>
      <DashboardContent />
    </Suspense>
  );
}
