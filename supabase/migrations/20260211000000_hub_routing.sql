-- Hub Routing Tables
CREATE TABLE routing_rules (
  id text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  tag text NOT NULL,
  description text DEFAULT '',
  pipeline jsonb DEFAULT '[]',
  output_target text NOT NULL DEFAULT 'knowledge' CHECK (output_target IN ('knowledge', 'tasks', 'both')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'standby')),
  scope text NOT NULL DEFAULT 'global',
  workspace_id text REFERENCES workspaces(id) ON DELETE CASCADE,
  project_id text REFERENCES projects(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE routing_logs (
  id text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  routing_rule_id text NOT NULL REFERENCES routing_rules(id) ON DELETE CASCADE,
  source_item_id text NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  output_item_ids text[] DEFAULT '{}',
  target text NOT NULL,
  status text NOT NULL DEFAULT 'processing' CHECK (status IN ('processing', 'completed', 'failed')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE routing_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE routing_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users_own_data" ON routing_rules FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "users_own_data" ON routing_logs FOR ALL USING (auth.uid() = user_id);
CREATE INDEX idx_routing_rules_user ON routing_rules(user_id);
CREATE INDEX idx_routing_logs_user ON routing_logs(user_id);
CREATE INDEX idx_routing_logs_rule ON routing_logs(routing_rule_id);
