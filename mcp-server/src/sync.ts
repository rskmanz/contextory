import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, existsSync } from 'fs';
import { join, relative, dirname, extname } from 'path';
import { callAPI } from './api-client.js';

// ---- Frontmatter helpers ----

function serializeFrontmatter(meta: Record<string, unknown>): string {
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
  if (!raw.startsWith('---')) {
    return { meta, content: raw };
  }

  const endIdx = raw.indexOf('---', 3);
  if (endIdx === -1) {
    return { meta, content: raw };
  }

  const frontmatterBlock = raw.slice(3, endIdx).trim();
  const content = raw.slice(endIdx + 3).replace(/^\n+/, '');

  for (const line of frontmatterBlock.split('\n')) {
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;
    const key = line.slice(0, colonIdx).trim();
    let value: unknown = line.slice(colonIdx + 1).trim();

    // Parse arrays: [a, b, c]
    if (typeof value === 'string' && value.startsWith('[') && value.endsWith(']')) {
      try {
        value = JSON.parse(value);
      } catch {
        // Keep as string
      }
    }
    meta[key] = value;
  }

  return { meta, content };
}

// ---- File system helpers ----

function getAllMdFiles(dir: string): string[] {
  const files: string[] = [];
  if (!existsSync(dir)) return files;

  const entries = readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name.startsWith('.')) continue; // skip hidden dirs
      files.push(...getAllMdFiles(fullPath));
    } else if (entry.isFile() && extname(entry.name) === '.md') {
      files.push(fullPath);
    }
  }

  return files;
}

// ---- Sync Pull: Cloud → Local ----

export async function syncPull(args: {
  workspaceId: string;
  directory: string;
  since?: string;
}): Promise<string> {
  const { workspaceId, directory, since } = args;

  // Build query params
  const params = new URLSearchParams({
    workspaceId,
    format: 'files',
    limit: '500',
  });
  if (since) {
    params.append('since', since);
  }

  const response = await callAPI('GET', `/api/sync/export?${params.toString()}`);
  const result = JSON.parse(response.content[0].text);

  if (!result.success) {
    return `Pull failed: ${result.error}`;
  }

  const files = result.files || [];
  if (files.length === 0) {
    return 'No files to pull (up to date).';
  }

  let written = 0;
  for (const file of files) {
    const filePath = join(directory, file.path);
    const fileDir = dirname(filePath);

    mkdirSync(fileDir, { recursive: true });

    const frontmatter = serializeFrontmatter(file.frontmatter || {});
    const fullContent = `${frontmatter}\n${file.content || ''}`;

    writeFileSync(filePath, fullContent, 'utf-8');
    written++;
  }

  // Write sync metadata
  const metaPath = join(directory, '.contextory.json');
  const meta = {
    workspaceId,
    workspaceName: result.workspace?.name || '',
    lastSyncAt: result.exportedAt,
    totalItems: result.pagination?.total || written,
  };
  writeFileSync(metaPath, JSON.stringify(meta, null, 2), 'utf-8');

  return `Pulled ${written} files to ${directory}\nWorkspace: ${meta.workspaceName}\nLast sync: ${meta.lastSyncAt}`;
}

// ---- Sync Push: Local → Cloud ----

export async function syncPush(args: {
  workspaceId: string;
  directory: string;
}): Promise<string> {
  const { workspaceId, directory } = args;

  if (!existsSync(directory)) {
    return `Directory not found: ${directory}`;
  }

  const mdFiles = getAllMdFiles(directory);
  if (mdFiles.length === 0) {
    return 'No .md files found to push.';
  }

  const items: Array<{
    id?: string;
    name: string;
    fieldValues: Record<string, unknown>;
    markdown: string;
  }> = [];

  for (const filePath of mdFiles) {
    const raw = readFileSync(filePath, 'utf-8');
    const { meta, content } = parseFrontmatter(raw);

    const relPath = relative(directory, filePath);
    const parts = relPath.replace(/\\/g, '/').replace(/\.md$/, '').split('/');
    const name = parts[parts.length - 1].replace(/-/g, ' ');
    const folder = parts.length > 1 ? parts[0] : 'Unsorted';

    items.push({
      id: (meta.id as string) || undefined,
      name,
      fieldValues: {
        folder,
        origin: (meta.origin as string) || 'global',
        ...(meta.projectName ? { projectName: meta.projectName } : {}),
      },
      markdown: content,
    });
  }

  const response = await callAPI('POST', '/api/sync/import', {
    workspaceId,
    items,
  });

  const result = JSON.parse(response.content[0].text);

  if (!result.success) {
    return `Push failed: ${result.error}`;
  }

  const { created, updated, unchanged } = result.data;

  // Update sync metadata
  const metaPath = join(directory, '.contextory.json');
  const existingMeta = existsSync(metaPath)
    ? JSON.parse(readFileSync(metaPath, 'utf-8'))
    : {};

  const updatedMeta = {
    ...existingMeta,
    workspaceId,
    lastSyncAt: new Date().toISOString(),
  };
  writeFileSync(metaPath, JSON.stringify(updatedMeta, null, 2), 'utf-8');

  return `Pushed ${items.length} files\nCreated: ${created}, Updated: ${updated}, Unchanged: ${unchanged}`;
}
