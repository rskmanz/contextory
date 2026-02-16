import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase-server';
import { generateId } from '@/lib/db-mappers';

// GET /api/auth/github/callback?code=xxx&state=xxx
// GitHub redirects here after user authorizes
export async function GET(request: NextRequest) {
  try {
    const code = request.nextUrl.searchParams.get('code');
    const stateParam = request.nextUrl.searchParams.get('state');

    if (!code || !stateParam) {
      return redirectWithError(request, 'Missing code or state parameter');
    }

    const clientId = process.env.GITHUB_CLIENT_ID;
    const clientSecret = process.env.GITHUB_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      return redirectWithError(request, 'GitHub OAuth not configured');
    }

    // Decode state to get userId and workspaceId
    let state: { userId: string; workspaceId: string };
    try {
      state = JSON.parse(Buffer.from(stateParam, 'base64url').toString());
    } catch {
      return redirectWithError(request, 'Invalid state parameter');
    }

    // Exchange code for access token
    const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
      }),
    });

    const tokenData = await tokenResponse.json() as Record<string, unknown>;

    if (tokenData.error) {
      return redirectWithError(request, `GitHub error: ${tokenData.error_description || tokenData.error}`);
    }

    const accessToken = tokenData.access_token as string;
    if (!accessToken) {
      return redirectWithError(request, 'No access token received from GitHub');
    }

    // Fetch GitHub user info for display
    const userResponse = await fetch('https://api.github.com/user', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const githubUser = await userResponse.json() as Record<string, unknown>;

    const supabase = createServiceClient();

    // Handle "global" context — use scope=global with no workspace_id
    const isGlobal = !state.workspaceId || state.workspaceId === 'global';
    const scope = isGlobal ? 'global' : 'workspace';
    const workspaceIdValue = isGlobal ? null : state.workspaceId;

    // Check for existing GitHub connection
    let existingQuery = supabase
      .from('connections')
      .select('id')
      .eq('user_id', state.userId)
      .eq('type', 'github')
      .eq('scope', scope);

    if (workspaceIdValue) {
      existingQuery = existingQuery.eq('workspace_id', workspaceIdValue);
    } else {
      existingQuery = existingQuery.is('workspace_id', null);
    }

    const { data: existingConn } = await existingQuery.single();

    const connectionData = {
      name: `GitHub (${githubUser.login || 'connected'})`,
      type: 'github',
      url: `https://github.com/${githubUser.login}`,
      icon: '\uD83D\uDC19',
      scope,
      workspace_id: workspaceIdValue,
      config: {
        accessToken,
        githubLogin: githubUser.login,
        githubId: githubUser.id,
        connectedAt: new Date().toISOString(),
      },
    };

    if (existingConn) {
      const { error: updateError } = await supabase
        .from('connections')
        .update(connectionData)
        .eq('id', existingConn.id);

      if (updateError) {
        return redirectWithError(request, `DB update failed: ${updateError.message}`);
      }
    } else {
      const { error: insertError } = await supabase
        .from('connections')
        .insert({
          id: generateId(),
          user_id: state.userId,
          ...connectionData,
        });

      if (insertError) {
        return redirectWithError(request, `DB insert failed: ${insertError.message}`);
      }
    }

    // Redirect back to knowledge page with success
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;
    const redirectUrl = new URL('/hub/knowledge', baseUrl);
    redirectUrl.searchParams.set('github', 'connected');

    return NextResponse.redirect(redirectUrl.toString());
  } catch (error) {
    return redirectWithError(
      request,
      error instanceof Error ? error.message : 'GitHub callback failed'
    );
  }
}

function redirectWithError(request: NextRequest, error: string): NextResponse {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;
  const redirectUrl = new URL('/hub/knowledge', baseUrl);
  redirectUrl.searchParams.set('github', 'error');
  redirectUrl.searchParams.set('error', error);
  return NextResponse.redirect(redirectUrl.toString());
}
