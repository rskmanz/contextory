import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase-server';
import { authenticateRequest } from '@/lib/api-auth';
import { routingLogFromDb } from '@/lib/db-mappers';

// GET - List routing logs (filter by ruleId, sourceItemId)
export async function GET(request: NextRequest) {
  try {
    const ruleId = request.nextUrl.searchParams.get('ruleId');
    const sourceItemId = request.nextUrl.searchParams.get('sourceItemId');

    const auth = await authenticateRequest(request);
    const queryClient = createServiceClient();

    let query = queryClient
      .from('routing_logs')
      .select('*')
      .order('created_at', { ascending: false });

    if (auth) {
      query = query.eq('user_id', auth.userId);
    }

    if (ruleId) {
      query = query.eq('routing_rule_id', ruleId);
    }
    if (sourceItemId) {
      query = query.eq('source_item_id', sourceItemId);
    }

    const { data, error: dbError } = await query;

    if (dbError) {
      return NextResponse.json({ success: false, error: dbError.message }, { status: 500 });
    }

    const logs = (data || []).map(routingLogFromDb);
    return NextResponse.json({ success: true, data: logs, total: logs.length });
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to list routing logs' }, { status: 500 });
  }
}
