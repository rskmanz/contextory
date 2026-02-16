import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase-server';
import { authenticateRequest } from '@/lib/api-auth';

interface ExportItem {
  id: string;
  name: string;
  objectId: string | null;
  fieldValues: Record<string, unknown>;
  markdown: string;
  updatedAt: string;
}

interface FileEntry {
  path: string;
  frontmatter: Record<string, unknown>;
  content: string;
}

function sanitizeFilename(name: string): string {
  return name
    .replace(/[<>:"/\\|?*]/g, '-')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 200);
}

// GET /api/sync/export?workspaceId=xxx&since=ISO&limit=100&offset=0&format=json|files
export async function GET(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request);
    if (!auth) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const params = request.nextUrl.searchParams;
    const workspaceId = params.get('workspaceId');
    const since = params.get('since');
    const limit = Math.min(parseInt(params.get('limit') || '100', 10), 500);
    const offset = parseInt(params.get('offset') || '0', 10);
    const format = params.get('format') || 'json';

    if (!workspaceId) {
      return NextResponse.json(
        { success: false, error: 'workspaceId is required (each workspace = one repo)' },
        { status: 400 }
      );
    }

    const supabase = createServiceClient();

    // Find "Hub Knowledge" object
    const { data: knowledgeObj } = await supabase
      .from('objects')
      .select('id')
      .eq('user_id', auth.userId)
      .eq('name', 'Hub Knowledge')
      .eq('category', 'Hub')
      .single();

    if (!knowledgeObj) {
      return NextResponse.json(
        { success: false, error: 'Hub Knowledge object not found' },
        { status: 404 }
      );
    }

    // Resolve workspace name for filtering
    let workspaceName: string | null = null;
    let isGlobal = false;

    if (workspaceId === 'global') {
      isGlobal = true;
    } else {
      const { data: ws } = await supabase
        .from('workspaces')
        .select('id, name')
        .eq('id', workspaceId)
        .eq('user_id', auth.userId)
        .single();

      if (!ws) {
        return NextResponse.json(
          { success: false, error: 'Workspace not found' },
          { status: 404 }
        );
      }
      workspaceName = ws.name as string;
    }

    // Count total items matching the filter
    let countQuery = supabase
      .from('items')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', auth.userId)
      .eq('object_id', knowledgeObj.id);

    if (isGlobal) {
      countQuery = countQuery.eq('field_values->>origin', 'global');
    } else {
      countQuery = countQuery
        .eq('field_values->>origin', 'project')
        .eq('field_values->>projectName', workspaceName!);
    }

    if (since) {
      countQuery = countQuery.gte('updated_at', since);
    }

    const { count: totalCount } = await countQuery;

    // Fetch items with pagination
    let itemsQuery = supabase
      .from('items')
      .select('*')
      .eq('user_id', auth.userId)
      .eq('object_id', knowledgeObj.id)
      .order('created_at', { ascending: true })
      .range(offset, offset + limit - 1);

    if (isGlobal) {
      itemsQuery = itemsQuery.eq('field_values->>origin', 'global');
    } else {
      itemsQuery = itemsQuery
        .eq('field_values->>origin', 'project')
        .eq('field_values->>projectName', workspaceName!);
    }

    if (since) {
      itemsQuery = itemsQuery.gte('updated_at', since);
    }

    const { data: items, error: itemsError } = await itemsQuery;

    if (itemsError) {
      return NextResponse.json(
        { success: false, error: itemsError.message },
        { status: 500 }
      );
    }

    // Fetch markdown content for all items in one batch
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

    const exportedAt = new Date().toISOString();

    if (format === 'files') {
      const files: FileEntry[] = (items || []).map((item: Record<string, unknown>) => {
        const fieldValues = (item.field_values as Record<string, unknown>) || {};
        const folder = (fieldValues.folder as string) || 'Unsorted';
        const name = (item.name as string) || 'Untitled';
        const filename = sanitizeFilename(name);

        const frontmatter: Record<string, unknown> = {
          id: item.id,
          folder,
          origin: fieldValues.origin || 'global',
          updated: item.updated_at,
        };

        if (fieldValues.projectName) {
          frontmatter.projectName = fieldValues.projectName;
        }

        return {
          path: `${folder}/${filename}.md`,
          frontmatter,
          content: markdownMap[item.id as string] || '',
        };
      });

      return NextResponse.json({
        success: true,
        version: 1,
        exportedAt,
        workspace: isGlobal
          ? { id: 'global', name: 'Global' }
          : { id: workspaceId, name: workspaceName },
        files,
        pagination: { total: totalCount ?? 0, limit, offset },
      });
    }

    // Default: JSON format
    const exportItems: ExportItem[] = (items || []).map((item: Record<string, unknown>) => ({
      id: item.id as string,
      name: (item.name as string) || 'Untitled',
      objectId: (item.object_id as string) || null,
      fieldValues: (item.field_values as Record<string, unknown>) || {},
      markdown: markdownMap[item.id as string] || '',
      updatedAt: (item.updated_at as string) || '',
    }));

    return NextResponse.json({
      success: true,
      version: 1,
      exportedAt,
      workspace: isGlobal
        ? { id: 'global', name: 'Global' }
        : { id: workspaceId, name: workspaceName },
      items: exportItems,
      pagination: { total: totalCount ?? 0, limit, offset },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Export failed';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
