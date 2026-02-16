import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase-server';
import { authenticateRequest } from '@/lib/api-auth';
import { generateId } from '@/lib/db-mappers';
import { pushToGitHub, pullFromGitHub } from '@/lib/github-sync';

// POST /api/github/sync
// Body: { workspaceId, direction: 'push' | 'pull', repo?, branch? }
export async function POST(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request);
    if (!auth) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { workspaceId, direction } = body;

    if (!workspaceId || !direction) {
      return NextResponse.json(
        { success: false, error: 'workspaceId and direction (push|pull) are required' },
        { status: 400 }
      );
    }

    const supabase = createServiceClient();

    // Find GitHub connection for this workspace
    const isGlobal = workspaceId === 'global';
    let connQuery = supabase
      .from('connections')
      .select('id, config')
      .eq('user_id', auth.userId)
      .eq('type', 'github')
      .eq('scope', isGlobal ? 'global' : 'workspace');

    if (isGlobal) {
      connQuery = connQuery.is('workspace_id', null);
    } else {
      connQuery = connQuery.eq('workspace_id', workspaceId);
    }

    const { data: connection } = await connQuery.single();

    if (!connection) {
      return NextResponse.json(
        { success: false, error: 'GitHub not connected for this workspace. Connect GitHub first.' },
        { status: 404 }
      );
    }

    const config = connection.config as Record<string, unknown>;
    const accessToken = config.accessToken as string;
    const repo = (body.repo as string) || (config.selectedRepo as string);
    const branch = (body.branch as string) || (config.selectedBranch as string) || undefined;

    if (!accessToken) {
      return NextResponse.json(
        { success: false, error: 'GitHub access token missing. Please reconnect.' },
        { status: 500 }
      );
    }

    if (!repo) {
      return NextResponse.json(
        { success: false, error: 'No repository selected. Pick a repo first.' },
        { status: 400 }
      );
    }

    if (direction === 'push') {
      return handlePush(supabase, auth.userId, workspaceId, accessToken, repo, branch, connection.id);
    } else if (direction === 'pull') {
      return handlePull(supabase, auth.userId, workspaceId, accessToken, repo, branch, connection.id);
    } else {
      return NextResponse.json(
        { success: false, error: 'direction must be "push" or "pull"' },
        { status: 400 }
      );
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'GitHub sync failed';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

async function handlePush(
  supabase: ReturnType<typeof createServiceClient>,
  userId: string,
  workspaceId: string,
  accessToken: string,
  repo: string,
  branch: string | undefined,
  connectionId: string,
) {
  // Find knowledge object
  const { data: knowledgeObj } = await supabase
    .from('objects')
    .select('id')
    .eq('user_id', userId)
    .eq('name', 'Hub Knowledge')
    .eq('category', 'Hub')
    .single();

  if (!knowledgeObj) {
    return NextResponse.json({ success: false, error: 'Hub Knowledge object not found' }, { status: 404 });
  }

  // Resolve workspace name
  const isGlobal = workspaceId === 'global';
  let workspaceName = '';

  if (!isGlobal) {
    const { data: ws } = await supabase
      .from('workspaces')
      .select('name')
      .eq('id', workspaceId)
      .single();
    workspaceName = (ws?.name as string) || '';
  }

  // Fetch items
  let itemsQuery = supabase
    .from('items')
    .select('*')
    .eq('user_id', userId)
    .eq('object_id', knowledgeObj.id);

  if (isGlobal) {
    itemsQuery = itemsQuery.eq('field_values->>origin', 'global');
  } else {
    itemsQuery = itemsQuery
      .eq('field_values->>origin', 'project')
      .eq('field_values->>projectName', workspaceName);
  }

  const { data: items } = await itemsQuery;

  // Fetch markdown for all items
  const itemIds = (items || []).map((i: Record<string, unknown>) => i.id as string);
  let markdownMap: Record<string, string> = {};

  if (itemIds.length > 0) {
    const { data: markdowns } = await supabase
      .from('markdown_content')
      .select('id, content')
      .in('id', itemIds)
      .eq('type', 'items');

    if (markdowns) {
      markdownMap = Object.fromEntries(
        markdowns.map((m: Record<string, unknown>) => [m.id, m.content ?? ''])
      );
    }
  }

  const pushItems = (items || []).map((item: Record<string, unknown>) => ({
    id: item.id as string,
    name: (item.name as string) || 'Untitled',
    fieldValues: (item.field_values as Record<string, unknown>) || {},
    markdown: markdownMap[item.id as string] || '',
    updatedAt: (item.updated_at as string) || '',
  }));

  const result = await pushToGitHub({ accessToken, repo, branch, items: pushItems });

  // Update lastSyncAt on connection
  if (result.success) {
    await supabase
      .from('connections')
      .update({
        config: {
          ...(await getConnectionConfig(supabase, connectionId)),
          lastSyncAt: new Date().toISOString(),
          selectedRepo: repo,
          ...(branch ? { selectedBranch: branch } : {}),
        },
      })
      .eq('id', connectionId);
  }

  return NextResponse.json({ success: result.success, data: result });
}

async function handlePull(
  supabase: ReturnType<typeof createServiceClient>,
  userId: string,
  workspaceId: string,
  accessToken: string,
  repo: string,
  branch: string | undefined,
  connectionId: string,
) {
  const result = await pullFromGitHub({ accessToken, repo, branch });

  if (!result.success) {
    return NextResponse.json({ success: false, error: result.error }, { status: 500 });
  }

  // Find knowledge object
  const { data: knowledgeObj } = await supabase
    .from('objects')
    .select('id')
    .eq('user_id', userId)
    .eq('name', 'Hub Knowledge')
    .eq('category', 'Hub')
    .single();

  if (!knowledgeObj) {
    return NextResponse.json({ success: false, error: 'Hub Knowledge object not found' }, { status: 404 });
  }

  // Resolve workspace name
  const isGlobal = workspaceId === 'global';
  let workspaceName = '';

  if (!isGlobal) {
    const { data: ws } = await supabase
      .from('workspaces')
      .select('name')
      .eq('id', workspaceId)
      .single();
    workspaceName = (ws?.name as string) || '';
  }

  // Upsert each file as a knowledge item
  let created = 0;
  let updated = 0;
  let unchanged = 0;

  for (const file of result.files) {
    const parts = file.path.replace(/\.md$/, '').split('/');
    const name = parts[parts.length - 1].replace(/-/g, ' ');
    const folder = parts.length > 1 ? parts[0] : 'Unsorted';
    const itemId = (file.frontmatter.id as string) || undefined;

    const fieldValues: Record<string, unknown> = {
      folder,
      origin: isGlobal ? 'global' : 'project',
      ...(isGlobal ? {} : { projectName: workspaceName }),
    };

    // Try to find existing item
    let existing: Record<string, unknown> | null = null;

    if (itemId) {
      const { data } = await supabase
        .from('items')
        .select('id, name, field_values')
        .eq('id', itemId)
        .eq('user_id', userId)
        .single();
      existing = data;
    }

    if (!existing) {
      const { data } = await supabase
        .from('items')
        .select('id, name, field_values')
        .eq('user_id', userId)
        .eq('object_id', knowledgeObj.id)
        .eq('name', name)
        .single();
      existing = data;
    }

    if (existing) {
      // Check if changed
      const existingMd = await getMarkdown(supabase, existing.id as string);
      if (existingMd === file.content && existing.name === name) {
        unchanged++;
        continue;
      }

      await supabase
        .from('items')
        .update({ name, field_values: fieldValues })
        .eq('id', existing.id);

      await supabase
        .from('markdown_content')
        .upsert({ id: existing.id as string, user_id: userId, type: 'items', content: file.content });

      updated++;
    } else {
      const newId = itemId || generateId();

      await supabase
        .from('items')
        .insert({
          id: newId,
          user_id: userId,
          name,
          object_id: knowledgeObj.id,
          field_values: fieldValues,
          context_data: { nodes: [] },
        });

      await supabase
        .from('markdown_content')
        .upsert({ id: newId, user_id: userId, type: 'items', content: file.content });

      created++;
    }
  }

  // Update lastSyncAt
  await supabase
    .from('connections')
    .update({
      config: {
        ...(await getConnectionConfig(supabase, connectionId)),
        lastSyncAt: new Date().toISOString(),
        selectedRepo: repo,
        ...(branch ? { selectedBranch: branch } : {}),
      },
    })
    .eq('id', connectionId);

  return NextResponse.json({
    success: true,
    data: { created, updated, unchanged, total: result.files.length },
  });
}

async function getConnectionConfig(
  supabase: ReturnType<typeof createServiceClient>,
  connectionId: string
): Promise<Record<string, unknown>> {
  const { data } = await supabase
    .from('connections')
    .select('config')
    .eq('id', connectionId)
    .single();
  return (data?.config as Record<string, unknown>) || {};
}

async function getMarkdown(
  supabase: ReturnType<typeof createServiceClient>,
  itemId: string
): Promise<string> {
  const { data } = await supabase
    .from('markdown_content')
    .select('content')
    .eq('id', itemId)
    .eq('type', 'items')
    .single();
  return (data?.content as string) ?? '';
}
