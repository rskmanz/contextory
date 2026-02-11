import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase-server';
import { authenticateRequest } from '@/lib/api-auth';
import { generateId, routingRuleFromDb } from '@/lib/db-mappers';

// GET - List routing rules (filter by scope, status)
export async function GET(request: NextRequest) {
  try {
    const scope = request.nextUrl.searchParams.get('scope');
    const status = request.nextUrl.searchParams.get('status');
    const workspaceId = request.nextUrl.searchParams.get('workspaceId');
    const projectId = request.nextUrl.searchParams.get('projectId');

    const auth = await authenticateRequest(request);
    const queryClient = createServiceClient();

    let query = queryClient
      .from('routing_rules')
      .select('*')
      .order('created_at', { ascending: true });

    if (auth) {
      query = query.eq('user_id', auth.userId);
    }

    if (scope) {
      query = query.eq('scope', scope);
    }
    if (status) {
      query = query.eq('status', status);
    }
    if (workspaceId) {
      query = query.eq('workspace_id', workspaceId);
    }
    if (projectId) {
      query = query.eq('project_id', projectId);
    }

    const { data, error: dbError } = await query;

    if (dbError) {
      return NextResponse.json({ success: false, error: dbError.message }, { status: 500 });
    }

    const rules = (data || []).map(routingRuleFromDb);
    return NextResponse.json({ success: true, data: rules, total: rules.length });
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to list routing rules' }, { status: 500 });
  }
}

// POST - Create routing rule
export async function POST(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request);
    if (!auth) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const queryClient = createServiceClient();

    const body = await request.json();

    const newRule = {
      id: generateId(),
      user_id: auth.userId,
      name: body.name || 'New Rule',
      tag: body.tag || '',
      description: body.description || '',
      pipeline: body.pipeline || [],
      output_target: body.outputTarget || 'knowledge',
      status: body.status || 'active',
      scope: body.scope || 'global',
      workspace_id: body.workspaceId || null,
      project_id: body.projectId || null,
    };

    const { data, error: dbError } = await queryClient
      .from('routing_rules')
      .insert(newRule)
      .select()
      .single();

    if (dbError) {
      return NextResponse.json({ success: false, error: dbError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data: routingRuleFromDb(data) }, { status: 201 });
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to create routing rule' }, { status: 500 });
  }
}
