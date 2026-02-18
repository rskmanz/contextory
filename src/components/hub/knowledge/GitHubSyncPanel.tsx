'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';

interface GitHubRepo {
  id: number;
  name: string;
  fullName: string;
  private: boolean;
  url: string;
  description: string | null;
  defaultBranch: string;
}

interface GitHubConnection {
  connected: boolean;
  githubLogin?: string;
  selectedRepo?: string;
  lastSyncAt?: string;
}

interface GitHubSyncPanelProps {
  workspaceId: string;
  contextLabel?: string;
}

const GITHUB_ICON = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
  </svg>
);

const PLUS_ICON = (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export function GitHubSyncPanel({ workspaceId, contextLabel }: GitHubSyncPanelProps) {
  const [connection, setConnection] = useState<GitHubConnection>({ connected: false });
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [loadingRepos, setLoadingRepos] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<string | null>(null);
  const [showRepoPicker, setShowRepoPicker] = useState(false);
  const [showTokenForm, setShowTokenForm] = useState(false);
  const [tokenInput, setTokenInput] = useState('');
  const [tokenError, setTokenError] = useState('');
  const [savingToken, setSavingToken] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [creatingRepo, setCreatingRepo] = useState(false);
  const [newRepoName, setNewRepoName] = useState('');
  const [showNewRepoInput, setShowNewRepoInput] = useState(false);
  const [createError, setCreateError] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowRepoPicker(false);
        setShowNewRepoInput(false);
      }
      if (formRef.current && !formRef.current.contains(e.target as Node)) {
        setShowTokenForm(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Check GitHub connection status
  const checkConnection = useCallback(async () => {
    try {
      const isGlobal = !workspaceId || workspaceId === 'global';
      const scope = isGlobal ? 'global' : 'workspace';
      const params = new URLSearchParams({ type: 'github', scope });
      if (!isGlobal) params.set('workspaceId', workspaceId);
      const res = await fetch(`/api/connections?${params.toString()}`);
      const data = await res.json();
      if (data.success && data.data?.length > 0) {
        const conn = data.data[0];
        setConnection({
          connected: true,
          githubLogin: conn.config?.githubLogin,
          selectedRepo: conn.config?.selectedRepo,
          lastSyncAt: conn.config?.lastSyncAt,
        });
      } else {
        setConnection({ connected: false });
      }
    } catch {
      setConnection({ connected: false });
    }
  }, [workspaceId]);

  useEffect(() => {
    checkConnection();
  }, [checkConnection]);

  // Handle OAuth redirect result (check URL params on mount)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const githubStatus = params.get('github');
    if (githubStatus === 'connected') {
      checkConnection();
      const url = new URL(window.location.href);
      url.searchParams.delete('github');
      url.searchParams.delete('workspaceId');
      window.history.replaceState({}, '', url.toString());
    } else if (githubStatus === 'error') {
      setShowTokenForm(true);
      setTokenError(params.get('error') || 'OAuth failed. Try using a token instead.');
      const url = new URL(window.location.href);
      url.searchParams.delete('github');
      url.searchParams.delete('error');
      window.history.replaceState({}, '', url.toString());
    }
  }, [checkConnection]);

  // One-click OAuth connect
  const handleOAuthConnect = () => {
    setConnecting(true);
    window.location.href = `/api/auth/github?workspaceId=${workspaceId}`;
  };

  // Save PAT token via API
  const handleSaveToken = async () => {
    const token = tokenInput.trim();
    if (!token) {
      setTokenError('Please enter a token');
      return;
    }
    if (!token.startsWith('ghp_') && !token.startsWith('github_pat_')) {
      setTokenError('Token should start with ghp_ or github_pat_');
      return;
    }

    setSavingToken(true);
    setTokenError('');

    try {
      const userRes = await fetch('https://api.github.com/user', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!userRes.ok) {
        setTokenError('Invalid token. Please check and try again.');
        setSavingToken(false);
        return;
      }

      const githubUser = await userRes.json() as Record<string, unknown>;

      const isGlobal = !workspaceId || workspaceId === 'global';
      const res = await fetch('/api/connections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `GitHub (${githubUser.login})`,
          type: 'github',
          url: `https://github.com/${githubUser.login}`,
          icon: '\uD83D\uDC19',
          scope: isGlobal ? 'global' : 'workspace',
          ...(isGlobal ? {} : { workspaceId }),
          config: {
            accessToken: token,
            githubLogin: githubUser.login,
            githubId: githubUser.id,
            connectedAt: new Date().toISOString(),
          },
        }),
      });

      const data = await res.json();
      if (data.success) {
        setConnection({
          connected: true,
          githubLogin: githubUser.login as string,
        });
        setShowTokenForm(false);
        setTokenInput('');
      } else {
        setTokenError(data.error || 'Failed to save');
      }
    } catch {
      setTokenError('Connection failed');
    }
    setSavingToken(false);
  };

  const handleLoadRepos = async () => {
    setLoadingRepos(true);
    setShowRepoPicker(false);
    setShowNewRepoInput(false);
    try {
      const res = await fetch(`/api/github/repos?workspaceId=${workspaceId}`);
      const data = await res.json();
      if (data.success) {
        setRepos(data.data);
        setShowRepoPicker(true);
      }
    } catch {
      // Silently fail
    }
    setLoadingRepos(false);
  };

  const handleSelectRepo = async (repo: GitHubRepo) => {
    try {
      const res = await fetch('/api/github/repos/select', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workspaceId,
          repo: repo.fullName,
          branch: repo.defaultBranch,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setConnection(prev => ({ ...prev, selectedRepo: repo.fullName }));
        setShowRepoPicker(false);
        // Auto-push after selecting repo
        handleSync('push');
      }
    } catch {
      // Silently fail
    }
  };

  // Create a new GitHub repo and auto-select it
  const handleCreateRepo = async (customName?: string) => {
    const name = customName || newRepoName.trim() || suggestedName;
    setCreatingRepo(true);
    setCreateError('');

    try {
      const res = await fetch('/api/github/repos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workspaceId,
          name,
          private: true,
        }),
      });

      const data = await res.json();
      if (data.success) {
        await handleSelectRepo(data.data);
        setShowNewRepoInput(false);
        setNewRepoName('');
      } else {
        // Show input so user can change the name
        setShowNewRepoInput(true);
        setNewRepoName(name);
        setCreateError(data.error || 'Failed to create repo');
      }
    } catch {
      setShowNewRepoInput(true);
      setNewRepoName(name);
      setCreateError('Failed to create repo');
    }
    setCreatingRepo(false);
  };

  const handleSync = async (direction: 'push' | 'pull') => {
    setSyncing(true);
    setSyncResult(null);
    try {
      const res = await fetch('/api/github/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workspaceId, direction }),
      });
      const data = await res.json();
      if (data.success) {
        const d = data.data;
        if (direction === 'push') {
          setSyncResult(`Pushed ${d.filesWritten} files`);
        } else {
          setSyncResult(`+${d.created} ~${d.updated} =${d.unchanged}`);
        }
        checkConnection();
      } else {
        setSyncResult(`Error: ${data.error}`);
      }
    } catch {
      setSyncResult('Sync failed');
    }
    setSyncing(false);
  };

  // Default repo name: contextory-{project-name} or contextory-global
  const projectSlug = contextLabel && contextLabel !== 'Global'
    ? contextLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    : 'global';
  const suggestedName = `contextory-${projectSlug}`;

  const repoPicker = showRepoPicker && (
    <div
      ref={dropdownRef}
      className="absolute top-full right-0 mt-2 w-80 bg-white border border-zinc-200 rounded-xl shadow-lg z-50 overflow-hidden"
    >
      {/* Create new repo section */}
      <div className="border-b border-zinc-100 p-3">
        {!showNewRepoInput ? (
          <button
            onClick={() => handleCreateRepo(suggestedName)}
            disabled={creatingRepo}
            className="flex items-center gap-2 w-full px-3 py-2 bg-zinc-800 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider hover:bg-zinc-700 transition-all active:scale-95 disabled:opacity-50"
          >
            {PLUS_ICON}
            {creatingRepo ? 'Creating...' : `Create "${suggestedName}"`}
          </button>
        ) : (
          <div className="space-y-2">
            <input
              type="text"
              value={newRepoName}
              onChange={(e) => { setNewRepoName(e.target.value); setCreateError(''); }}
              onKeyDown={(e) => { if (e.key === 'Enter') handleCreateRepo(); }}
              placeholder={suggestedName}
              autoFocus
              className="w-full px-3 py-2 text-[12px] text-zinc-800 bg-zinc-50 border border-zinc-200 rounded-lg outline-none focus:border-zinc-400"
            />
            {createError && (
              <p className="text-[10px] text-red-500">{createError}</p>
            )}
            <div className="flex gap-2">
              <button
                onClick={() => handleCreateRepo()}
                disabled={creatingRepo}
                className="flex-1 px-3 py-1.5 bg-zinc-800 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider hover:bg-zinc-700 transition-all active:scale-95 disabled:opacity-50"
              >
                {creatingRepo ? 'Creating...' : 'Create & Sync'}
              </button>
              <button
                onClick={() => setShowNewRepoInput(false)}
                className="px-3 py-1.5 text-zinc-400 hover:text-zinc-600 text-[10px] font-bold uppercase tracking-wider transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Existing repos list */}
      <div className="max-h-56 overflow-y-auto">
        {repos.length > 0 ? (
          <>
            <div className="px-4 py-2">
              <span className="text-[9px] font-bold text-zinc-300 uppercase tracking-wider">Or pick existing</span>
            </div>
            {repos.map(repo => (
              <button
                key={repo.id}
                onClick={() => handleSelectRepo(repo)}
                className="w-full text-left px-4 py-2.5 hover:bg-zinc-50 transition-colors border-b border-zinc-50 last:border-b-0"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-zinc-800">{repo.fullName}</span>
                  {repo.private && (
                    <span className="text-[9px] font-bold text-zinc-400 bg-zinc-100 px-1.5 py-0.5 rounded">Private</span>
                  )}
                </div>
                {repo.description && (
                  <span className="text-[10px] text-zinc-400 line-clamp-1 mt-0.5">{repo.description}</span>
                )}
              </button>
            ))}
          </>
        ) : (
          <div className="px-4 py-3 text-[10px] text-zinc-400 text-center">
            No existing repos found
          </div>
        )}
      </div>
    </div>
  );

  // ---- Not connected ----
  if (!connection.connected) {
    return (
      <div className="relative">
        <div className="flex items-center gap-2">
          <button
            onClick={handleOAuthConnect}
            disabled={connecting}
            className="flex items-center gap-2 px-3 py-1.5 bg-zinc-800 text-white rounded-lg text-[10px] font-bold uppercase tracking-[0.1em] hover:bg-zinc-700 transition-all active:scale-95 disabled:opacity-50"
          >
            {GITHUB_ICON}
            {connecting ? 'Redirecting...' : 'Connect GitHub'}
          </button>

          {!showTokenForm && (
            <button
              onClick={() => setShowTokenForm(true)}
              className="text-[9px] text-zinc-300 hover:text-zinc-500 transition-colors"
            >
              use token
            </button>
          )}
        </div>

        {showTokenForm && (
          <div
            ref={formRef}
            className="absolute top-full right-0 mt-2 w-80 bg-white border border-zinc-200 rounded-xl shadow-lg z-50 p-4"
          >
            <h4 className="text-[11px] font-bold text-zinc-700 mb-3">Connect with Personal Access Token</h4>

            <ol className="text-[10px] text-zinc-400 mb-3 space-y-1 list-decimal list-inside">
              <li>
                Go to{' '}
                <a
                  href="https://github.com/settings/tokens/new?scopes=repo&description=Contextory"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-500 hover:underline"
                >
                  GitHub Token Settings
                </a>
              </li>
              <li>Select <strong>repo</strong> scope</li>
              <li>Generate and paste below</li>
            </ol>

            <input
              type="password"
              value={tokenInput}
              onChange={(e) => { setTokenInput(e.target.value); setTokenError(''); }}
              onKeyDown={(e) => { if (e.key === 'Enter') handleSaveToken(); }}
              placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
              className="w-full px-3 py-2 text-[12px] text-zinc-800 bg-zinc-50 border border-zinc-200 rounded-lg outline-none focus:border-zinc-400 mb-2"
            />

            {tokenError && (
              <p className="text-[10px] text-red-500 mb-2">{tokenError}</p>
            )}

            <button
              onClick={handleSaveToken}
              disabled={savingToken || !tokenInput.trim()}
              className="w-full px-3 py-2 bg-zinc-800 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider hover:bg-zinc-700 transition-all active:scale-95 disabled:opacity-50"
            >
              {savingToken ? 'Verifying...' : 'Connect'}
            </button>
          </div>
        )}
      </div>
    );
  }

  // ---- Connected but no repo selected ----
  if (!connection.selectedRepo) {
    return (
      <div className="flex items-center gap-2 relative">
        <span className="text-[10px] text-emerald-500 font-bold">
          {connection.githubLogin}
        </span>
        <button
          onClick={handleLoadRepos}
          disabled={loadingRepos}
          className="px-3 py-1.5 bg-zinc-50 text-zinc-600 border border-zinc-200 rounded-lg text-[10px] font-bold uppercase tracking-[0.1em] hover:bg-zinc-100 transition-all active:scale-95 disabled:opacity-50"
        >
          {loadingRepos ? 'Loading...' : 'Pick Repo'}
        </button>
        {repoPicker}
      </div>
    );
  }

  // ---- Fully connected with repo ----
  return (
    <div className="flex items-center gap-2 relative">
      <button
        onClick={handleLoadRepos}
        className="text-[10px] text-zinc-500 hover:text-zinc-700 font-medium truncate max-w-[150px] transition-colors"
        title={`Connected to ${connection.selectedRepo}. Click to change.`}
      >
        {connection.selectedRepo}
      </button>

      <div className="flex items-center gap-1">
        <button
          onClick={() => handleSync('pull')}
          disabled={syncing}
          className="px-2 py-1 bg-zinc-50 text-zinc-600 border border-zinc-200 rounded-md text-[9px] font-bold uppercase tracking-wider hover:bg-zinc-100 transition-all active:scale-95 disabled:opacity-50"
          title="Pull from GitHub"
        >
          {syncing ? '...' : 'Pull'}
        </button>
        <button
          onClick={() => handleSync('push')}
          disabled={syncing}
          className="px-2 py-1 bg-zinc-800 text-white rounded-md text-[9px] font-bold uppercase tracking-wider hover:bg-zinc-700 transition-all active:scale-95 disabled:opacity-50"
          title="Push to GitHub"
        >
          {syncing ? '...' : 'Push'}
        </button>
      </div>

      {connection.lastSyncAt && (
        <span className="text-[9px] text-zinc-300" title={connection.lastSyncAt}>
          {formatRelativeTime(connection.lastSyncAt)}
        </span>
      )}

      {syncResult && (
        <span className={`text-[9px] font-medium ${syncResult.startsWith('Error') ? 'text-red-500' : 'text-emerald-500'}`}>
          {syncResult}
        </span>
      )}

      {repoPicker}
    </div>
  );
}

function formatRelativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
