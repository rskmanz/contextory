import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase-server';
import { authenticateRequest } from '@/lib/api-auth';

interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  private: boolean;
  html_url: string;
  description: string | null;
  default_branch: string;
  updated_at: string;
}

// GET /api/github/repos?workspaceId=xxx
// Lists user's GitHub repos using the stored OAuth token
export async function GET(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request);
    if (!auth) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const workspaceId = request.nextUrl.searchParams.get('workspaceId');
    if (!workspaceId) {
      return NextResponse.json(
        { success: false, error: 'workspaceId is required' },
        { status: 400 }
      );
    }

    const supabase = createServiceClient();

    // Find GitHub connection for this workspace (or global)
    const isGlobal = workspaceId === 'global';
    let connQuery = supabase
      .from('connections')
      .select('config')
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

    const config = connection.config as Record<string, unknown>;
    const accessToken = config.accessToken as string;

    if (!accessToken) {
      return NextResponse.json(
        { success: false, error: 'GitHub access token missing' },
        { status: 500 }
      );
    }

    // Fetch repos from GitHub API (up to 100, sorted by recently pushed)
    const response = await fetch(
      'https://api.github.com/user/repos?sort=pushed&per_page=100&type=all',
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: 'application/vnd.github+json',
        },
      }
    );

    if (!response.ok) {
      if (response.status === 401) {
        return NextResponse.json(
          { success: false, error: 'GitHub token expired. Please reconnect.' },
          { status: 401 }
        );
      }
      return NextResponse.json(
        { success: false, error: `GitHub API error: ${response.status}` },
        { status: 500 }
      );
    }

    const repos = (await response.json()) as GitHubRepo[];

    const mapped = repos.map((r) => ({
      id: r.id,
      name: r.name,
      fullName: r.full_name,
      private: r.private,
      url: r.html_url,
      description: r.description,
      defaultBranch: r.default_branch,
      updatedAt: r.updated_at,
    }));

    return NextResponse.json({ success: true, data: mapped });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to list repos';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

// POST /api/github/repos
// Body: { workspaceId, name, description?, private? }
// Creates a new GitHub repo and returns it
export async function POST(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request);
    if (!auth) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { workspaceId, name, description } = body;
    const isPrivate = body.private !== false; // default private

    if (!workspaceId || !name) {
      return NextResponse.json(
        { success: false, error: 'workspaceId and name are required' },
        { status: 400 }
      );
    }

    const supabase = createServiceClient();

    const isGlobal = workspaceId === 'global';
    let connQuery = supabase
      .from('connections')
      .select('config')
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
        { success: false, error: 'GitHub not connected' },
        { status: 404 }
      );
    }

    const config = connection.config as Record<string, unknown>;
    const accessToken = config.accessToken as string;

    if (!accessToken) {
      return NextResponse.json(
        { success: false, error: 'GitHub access token missing' },
        { status: 500 }
      );
    }

    // Create repo via GitHub API
    const response = await fetch('https://api.github.com/user/repos', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: sanitizeRepoName(name),
        description: description || `Contextory knowledge base`,
        private: isPrivate,
        auto_init: true,
      }),
    });

    if (!response.ok) {
      const err = await response.json() as Record<string, unknown>;
      const msg = (err.message as string) || `GitHub API error: ${response.status}`;
      return NextResponse.json({ success: false, error: msg }, { status: response.status });
    }

    const repo = (await response.json()) as GitHubRepo;

    return NextResponse.json({
      success: true,
      data: {
        id: repo.id,
        name: repo.name,
        fullName: repo.full_name,
        private: repo.private,
        url: repo.html_url,
        description: repo.description,
        defaultBranch: repo.default_branch,
      },
    }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create repo';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

function sanitizeRepoName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 100) || 'my-knowledge';
}
