import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase-server';
import { authenticateRequest } from '@/lib/api-auth';

// POST /api/github/repos/select
// Body: { workspaceId, repo: "owner/repo", branch?: "main" }
// Saves the selected repo to the workspace's GitHub connection
export async function POST(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request);
    if (!auth) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { workspaceId, repo, branch } = body;

    if (!workspaceId || !repo) {
      return NextResponse.json(
        { success: false, error: 'workspaceId and repo are required' },
        { status: 400 }
      );
    }

    const supabase = createServiceClient();

    // Find GitHub connection for this workspace (or global)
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
        { success: false, error: 'GitHub not connected for this workspace' },
        { status: 404 }
      );
    }

    const existingConfig = (connection.config as Record<string, unknown>) || {};

    await supabase
      .from('connections')
      .update({
        config: {
          ...existingConfig,
          selectedRepo: repo,
          ...(branch ? { selectedBranch: branch } : {}),
        },
      })
      .eq('id', connection.id);

    return NextResponse.json({
      success: true,
      data: { repo, branch: branch || 'default' },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to select repo';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
