import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase-server';
import { authenticateRequest } from '@/lib/api-auth';
import { generateId } from '@/lib/db-mappers';

interface ImportItem {
  id?: string;
  name: string;
  fieldValues?: Record<string, unknown>;
  markdown?: string;
}

interface ImportFile {
  path: string;
  frontmatter?: Record<string, unknown>;
  content?: string;
}

function parseFileToItem(file: ImportFile): ImportItem {
  const parts = file.path.replace(/\.md$/, '').split('/');
  const name = parts[parts.length - 1].replace(/-/g, ' ');
  const folder = parts.length > 1 ? parts[0] : 'Unsorted';

  return {
    id: (file.frontmatter?.id as string) || undefined,
    name,
    fieldValues: {
      folder,
      origin: (file.frontmatter?.origin as string) || 'global',
      ...(file.frontmatter?.projectName ? { projectName: file.frontmatter.projectName } : {}),
    },
    markdown: file.content || '',
  };
}

// POST /api/sync/import
// Body: { workspaceId, items: [...] } or { workspaceId, files: [...] }
export async function POST(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request);
    if (!auth) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { workspaceId } = body;

    if (!workspaceId) {
      return NextResponse.json(
        { success: false, error: 'workspaceId is required' },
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

    // Resolve workspace name
    let workspaceName: string | null = null;
    const isGlobal = workspaceId === 'global';

    if (!isGlobal) {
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

    // Normalize input: support both items[] and files[] format
    let importItems: ImportItem[] = [];

    if (body.files && Array.isArray(body.files)) {
      importItems = body.files.map((f: ImportFile) => parseFileToItem(f));
    } else if (body.items && Array.isArray(body.items)) {
      importItems = body.items;
    } else {
      return NextResponse.json(
        { success: false, error: 'Request body must contain items[] or files[]' },
        { status: 400 }
      );
    }

    // Fetch existing items for this workspace to detect updates vs creates
    let existingQuery = supabase
      .from('items')
      .select('id, name, field_values, updated_at')
      .eq('user_id', auth.userId)
      .eq('object_id', knowledgeObj.id);

    if (isGlobal) {
      existingQuery = existingQuery.eq('field_values->>origin', 'global');
    } else {
      existingQuery = existingQuery
        .eq('field_values->>origin', 'project')
        .eq('field_values->>projectName', workspaceName!);
    }

    const { data: existingItems } = await existingQuery;

    // Build lookup maps
    const existingById = new Map<string, Record<string, unknown>>();
    const existingByName = new Map<string, Record<string, unknown>>();

    for (const item of existingItems || []) {
      existingById.set(item.id as string, item);
      existingByName.set(item.name as string, item);
    }

    let created = 0;
    let updated = 0;
    let unchanged = 0;

    for (const importItem of importItems) {
      // Match: by ID first, then by name
      const existing = importItem.id
        ? existingById.get(importItem.id)
        : existingByName.get(importItem.name);

      // Build field values with workspace context
      const fieldValues: Record<string, unknown> = {
        ...(importItem.fieldValues || {}),
        origin: isGlobal ? 'global' : 'project',
        ...(isGlobal ? {} : { projectName: workspaceName }),
      };

      if (existing) {
        // Check if content actually changed
        const existingMarkdown = await getMarkdownContent(supabase, existing.id as string);
        const newMarkdown = importItem.markdown || '';
        const existingFv = (existing.field_values as Record<string, unknown>) || {};

        const fieldValuesChanged =
          existingFv.folder !== fieldValues.folder ||
          existing.name !== importItem.name;
        const markdownChanged = existingMarkdown !== newMarkdown;

        if (!fieldValuesChanged && !markdownChanged) {
          unchanged++;
          continue;
        }

        // Update item
        await supabase
          .from('items')
          .update({
            name: importItem.name,
            field_values: fieldValues,
          })
          .eq('id', existing.id);

        // Update markdown
        if (markdownChanged) {
          await supabase
            .from('markdown_content')
            .upsert({
              id: existing.id as string,
              user_id: auth.userId,
              type: 'items',
              content: newMarkdown,
            });
        }

        updated++;
      } else {
        // Create new item
        const newId = importItem.id || generateId();

        await supabase
          .from('items')
          .insert({
            id: newId,
            user_id: auth.userId,
            name: importItem.name,
            object_id: knowledgeObj.id,
            field_values: fieldValues,
            context_data: { nodes: [] },
          });

        // Create markdown content
        if (importItem.markdown) {
          await supabase
            .from('markdown_content')
            .upsert({
              id: newId,
              user_id: auth.userId,
              type: 'items',
              content: importItem.markdown,
            });
        }

        created++;
      }
    }

    return NextResponse.json({
      success: true,
      data: { created, updated, unchanged, total: importItems.length },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Import failed';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

async function getMarkdownContent(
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
