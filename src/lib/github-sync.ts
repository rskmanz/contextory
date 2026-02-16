/**
 * GitHub Sync Service
 *
 * Push: Export knowledge items → create/update files in GitHub repo
 * Pull: Read files from GitHub repo → import into Supabase
 *
 * Uses GitHub Git Tree API for efficient bulk operations.
 */

interface GitHubConnectionConfig {
  accessToken: string;
  githubLogin: string;
  selectedRepo?: string;     // owner/repo
  selectedBranch?: string;   // default: repo's default branch
}

interface GitHubTreeItem {
  path: string;
  mode: '100644';
  type: 'blob';
  content: string;
}

interface GitHubFileEntry {
  path: string;
  sha: string;
  type: 'file' | 'dir';
  size?: number;
}

// ---- Frontmatter helpers ----

function buildFrontmatter(meta: Record<string, unknown>): string {
  const lines = ['---'];
  for (const [key, value] of Object.entries(meta)) {
    if (value === undefined || value === null) continue;
    if (Array.isArray(value)) {
      lines.push(`${key}: [${value.map(v => JSON.stringify(v)).join(', ')}]`);
    } else if (typeof value === 'string') {
      lines.push(`${key}: ${value}`);
    } else {
      lines.push(`${key}: ${JSON.stringify(value)}`);
    }
  }
  lines.push('---');
  return lines.join('\n');
}

function parseFrontmatter(raw: string): { meta: Record<string, unknown>; content: string } {
  const meta: Record<string, unknown> = {};
  if (!raw.startsWith('---')) return { meta, content: raw };

  const endIdx = raw.indexOf('---', 3);
  if (endIdx === -1) return { meta, content: raw };

  const block = raw.slice(3, endIdx).trim();
  const content = raw.slice(endIdx + 3).replace(/^\n+/, '');

  for (const line of block.split('\n')) {
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;
    const key = line.slice(0, colonIdx).trim();
    let value: unknown = line.slice(colonIdx + 1).trim();
    if (typeof value === 'string' && value.startsWith('[') && value.endsWith(']')) {
      try { value = JSON.parse(value); } catch { /* keep as string */ }
    }
    meta[key] = value;
  }

  return { meta, content };
}

function sanitizeFilename(name: string): string {
  return name
    .replace(/[<>:"/\\|?*]/g, '-')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 200);
}

// ---- GitHub API helpers ----

async function githubFetch(
  path: string,
  token: string,
  options: RequestInit = {}
): Promise<Response> {
  const url = path.startsWith('https://')
    ? path
    : `https://api.github.com${path}`;

  return fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
}

// ---- Push: Contextory → GitHub ----

export async function pushToGitHub(config: {
  accessToken: string;
  repo: string;
  branch?: string;
  items: Array<{
    id: string;
    name: string;
    fieldValues: Record<string, unknown>;
    markdown: string;
    updatedAt: string;
  }>;
}): Promise<{ success: boolean; filesWritten: number; commitSha?: string; error?: string }> {
  const { accessToken, repo, items } = config;

  try {
    // Get default branch if not specified
    const repoRes = await githubFetch(`/repos/${repo}`, accessToken);
    if (!repoRes.ok) {
      return { success: false, filesWritten: 0, error: `Repo not found: ${repo}` };
    }
    const repoData = await repoRes.json() as Record<string, unknown>;
    const branch = config.branch || (repoData.default_branch as string) || 'main';

    // Get latest commit SHA on the branch
    const refRes = await githubFetch(`/repos/${repo}/git/ref/heads/${branch}`, accessToken);
    if (!refRes.ok) {
      return { success: false, filesWritten: 0, error: `Branch not found: ${branch}` };
    }
    const refData = await refRes.json() as Record<string, unknown>;
    const latestCommitSha = ((refData.object as Record<string, unknown>)?.sha as string);

    // Get the tree SHA of the latest commit
    const commitRes = await githubFetch(`/repos/${repo}/git/commits/${latestCommitSha}`, accessToken);
    const commitData = await commitRes.json() as Record<string, unknown>;
    const baseTreeSha = (commitData.tree as Record<string, unknown>)?.sha as string;

    // Build tree items from knowledge items
    const treeItems: GitHubTreeItem[] = items.map((item) => {
      const folder = (item.fieldValues?.folder as string) || 'Unsorted';
      const filename = sanitizeFilename(item.name);
      const path = `${folder}/${filename}.md`;

      const frontmatter = buildFrontmatter({
        id: item.id,
        folder,
        origin: item.fieldValues?.origin || 'global',
        updated: item.updatedAt,
        ...(item.fieldValues?.projectName ? { projectName: item.fieldValues.projectName } : {}),
      });

      return {
        path,
        mode: '100644' as const,
        type: 'blob' as const,
        content: `${frontmatter}\n${item.markdown}`,
      };
    });

    // Also write .contextory.json metadata
    treeItems.push({
      path: '.contextory.json',
      mode: '100644',
      type: 'blob',
      content: JSON.stringify({
        syncedAt: new Date().toISOString(),
        itemCount: items.length,
        source: 'contextory',
      }, null, 2),
    });

    // Create new tree
    const treeRes = await githubFetch(`/repos/${repo}/git/trees`, accessToken, {
      method: 'POST',
      body: JSON.stringify({ base_tree: baseTreeSha, tree: treeItems }),
    });

    if (!treeRes.ok) {
      const err = await treeRes.json() as Record<string, unknown>;
      return { success: false, filesWritten: 0, error: `Tree creation failed: ${err.message}` };
    }

    const treeData = await treeRes.json() as Record<string, unknown>;
    const newTreeSha = treeData.sha as string;

    // Create commit
    const newCommitRes = await githubFetch(`/repos/${repo}/git/commits`, accessToken, {
      method: 'POST',
      body: JSON.stringify({
        message: `sync: update ${items.length} knowledge items from Contextory`,
        tree: newTreeSha,
        parents: [latestCommitSha],
      }),
    });

    if (!newCommitRes.ok) {
      return { success: false, filesWritten: 0, error: 'Commit creation failed' };
    }

    const newCommitData = await newCommitRes.json() as Record<string, unknown>;
    const newCommitSha = newCommitData.sha as string;

    // Update branch reference
    await githubFetch(`/repos/${repo}/git/refs/heads/${branch}`, accessToken, {
      method: 'PATCH',
      body: JSON.stringify({ sha: newCommitSha }),
    });

    return { success: true, filesWritten: items.length, commitSha: newCommitSha };
  } catch (error) {
    return {
      success: false,
      filesWritten: 0,
      error: error instanceof Error ? error.message : 'Push to GitHub failed',
    };
  }
}

// ---- Pull: GitHub → Contextory ----

export async function pullFromGitHub(config: {
  accessToken: string;
  repo: string;
  branch?: string;
}): Promise<{
  success: boolean;
  files: Array<{ path: string; frontmatter: Record<string, unknown>; content: string }>;
  error?: string;
}> {
  const { accessToken, repo } = config;

  try {
    // Get default branch
    const repoRes = await githubFetch(`/repos/${repo}`, accessToken);
    if (!repoRes.ok) {
      return { success: false, files: [], error: `Repo not found: ${repo}` };
    }
    const repoData = await repoRes.json() as Record<string, unknown>;
    const branch = config.branch || (repoData.default_branch as string) || 'main';

    // Get full tree recursively
    const treeRes = await githubFetch(
      `/repos/${repo}/git/trees/${branch}?recursive=1`,
      accessToken
    );

    if (!treeRes.ok) {
      return { success: false, files: [], error: 'Failed to read repo tree' };
    }

    const treeData = await treeRes.json() as Record<string, unknown>;
    const tree = (treeData.tree as GitHubFileEntry[]) || [];

    // Filter for .md files only
    const mdFiles = tree.filter(
      (f) => f.type === 'file' && f.path.endsWith('.md') && !f.path.startsWith('.')
    );

    // Fetch content for each file (batch via blob API)
    const files: Array<{ path: string; frontmatter: Record<string, unknown>; content: string }> = [];

    for (const file of mdFiles) {
      const blobRes = await githubFetch(
        `/repos/${repo}/git/blobs/${file.sha}`,
        accessToken
      );

      if (!blobRes.ok) continue;

      const blobData = await blobRes.json() as Record<string, unknown>;
      const rawContent = Buffer.from(
        blobData.content as string,
        blobData.encoding as BufferEncoding
      ).toString('utf-8');

      const { meta, content } = parseFrontmatter(rawContent);

      files.push({
        path: file.path,
        frontmatter: meta,
        content,
      });
    }

    return { success: true, files };
  } catch (error) {
    return {
      success: false,
      files: [],
      error: error instanceof Error ? error.message : 'Pull from GitHub failed',
    };
  }
}

// ---- Helper: Get connection config ----

export function getGitHubConfig(connectionConfig: Record<string, unknown>): GitHubConnectionConfig | null {
  const accessToken = connectionConfig.accessToken as string;
  const githubLogin = connectionConfig.githubLogin as string;

  if (!accessToken) return null;

  return {
    accessToken,
    githubLogin,
    selectedRepo: connectionConfig.selectedRepo as string | undefined,
    selectedBranch: connectionConfig.selectedBranch as string | undefined,
  };
}
