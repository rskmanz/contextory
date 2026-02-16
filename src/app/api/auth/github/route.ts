import { NextRequest, NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/api-auth';

// GET /api/auth/github?workspaceId=xxx
// Redirects to GitHub OAuth authorize URL
export async function GET(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request);
    if (!auth) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const clientId = process.env.GITHUB_CLIENT_ID;
    if (!clientId) {
      return NextResponse.json(
        { success: false, error: 'GitHub OAuth not configured (GITHUB_CLIENT_ID missing)' },
        { status: 500 }
      );
    }

    const workspaceId = request.nextUrl.searchParams.get('workspaceId') || '';
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;
    const callbackUrl = `${baseUrl}/api/auth/github/callback`;

    // state encodes userId + workspaceId so callback can associate the token
    const state = Buffer.from(JSON.stringify({
      userId: auth.userId,
      workspaceId,
    })).toString('base64url');

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: callbackUrl,
      scope: 'repo',
      state,
    });

    const githubAuthUrl = `https://github.com/login/oauth/authorize?${params.toString()}`;

    return NextResponse.redirect(githubAuthUrl);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to start GitHub auth';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
